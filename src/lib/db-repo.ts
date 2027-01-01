import crypto from "node:crypto";
import { isDatabaseConfigured, query, withTransaction } from "@/lib/db";
import {
  BRANDS as SEED_BRANDS,
  CATEGORIES as SEED_CATEGORIES,
  EXPRESS_SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  INITIAL_REVIEWS,
  PRODUCTS as SEED_PRODUCTS,
  PROMO_CODES as SEED_PROMOS,
  STANDARD_SHIPPING_COST,
  STORE_INFO,
  TAX_RATE,
} from "@/lib/catalog";
import type {
  AdminDashboardStats,
  AdminUserSummary,
  Brand,
  CartItemInput,
  Category,
  ContactInquiry,
  NewsletterSubscriber,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductFitment,
  ProductSpec,
  ProductVariant,
  PromoCode,
  PublicUser,
  Review,
  ReviewReply,
  ShippingAddress,
  StoreSettings,
  UserAccount,
  UserRole,
  ValidatedCart,
} from "@/types";

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  name: STORE_INFO.name,
  tagline: STORE_INFO.tagline,
  phone: STORE_INFO.phone,
  email: STORE_INFO.email,
  address: STORE_INFO.address,
  city: STORE_INFO.city,
  hours: STORE_INFO.hours,
  freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  standardShippingCost: STANDARD_SHIPPING_COST,
  expressShippingCost: EXPRESS_SHIPPING_COST,
  taxRate: TAX_RATE,
};

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  category_slug: string;
  category_name: string | null;
  brand_slug: string;
  brand_name: string | null;
  oem_number: string;
  sku: string;
  price: string | number;
  original_price: string | number | null;
  rating: string | number;
  review_count: number;
  stock: number;
  badge: string | null;
  collection: string | null;
  is_featured: boolean;
  is_bestseller: boolean;
  images: string[];
  feature_image: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  warranty: string;
  weight_kg: string | number;
  fitment: ProductFitment[];
}

interface OrderRow {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_email: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  payment_notes: string | null;
  shipping_method: "standard" | "express";
  payment_method: "card" | "bank_transfer" | "cod";
  address: ShippingAddress;
  items: CartItemInput[];
  subtotal: string | number;
  discount: string | number;
  promo_code: string | null;
  shipping: string | number;
  tax: string | number;
  total: string | number;
  estimated_delivery: string;
  created_at: Date | string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  phone: string | null;
  street: string | null;
  default_city: string | null;
  postal_code: string | null;
  country: string | null;
  saved_vehicles: Array<{ make: string; model: string; year: number }>;
  created_at: Date | string;
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    categorySlug: row.category_slug,
    categoryName: row.category_name ?? row.category_slug,
    brandSlug: row.brand_slug,
    brandName: row.brand_name ?? row.brand_slug,
    oemNumber: row.oem_number,
    sku: row.sku,
    price: Number(row.price),
    originalPrice: row.original_price !== null ? Number(row.original_price) : undefined,
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    stock: Number(row.stock),
    badge: (row.badge ?? undefined) as Product["badge"],
    collection: (row.collection ?? undefined) as Product["collection"],
    isFeatured: Boolean(row.is_featured),
    isBestseller: Boolean(row.is_bestseller),
    images: Array.isArray(row.images) ? row.images : [],
    featureImage: row.feature_image || (Array.isArray(row.images) ? row.images[0] ?? "" : ""),
    variants: Array.isArray(row.variants) ? row.variants : [],
    specs: Array.isArray(row.specs) ? row.specs : [],
    warranty: row.warranty,
    weightKg: Number(row.weight_kg),
    fitment: Array.isArray(row.fitment) ? row.fitment : [],
  };
}

function mapOrder(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id ?? undefined,
    customerEmail: row.customer_email,
    status: row.status,
    paymentStatus: row.payment_status,
    paymentReference: row.payment_reference ?? undefined,
    paymentNotes: row.payment_notes ?? undefined,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    estimatedDelivery: row.estimated_delivery,
    shippingMethod: row.shipping_method,
    paymentMethod: row.payment_method,
    address: row.address,
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    promoCode: row.promo_code ?? undefined,
    shipping: Number(row.shipping),
    tax: Number(row.tax),
    total: Number(row.total),
  };
}

function mapUser(row: UserRow): UserAccount {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role === "admin" ? "admin" : "customer",
    phone: row.phone ?? undefined,
    street: row.street ?? undefined,
    defaultCity: row.default_city ?? undefined,
    postalCode: row.postal_code ?? undefined,
    country: row.country ?? "United Kingdom",
    savedVehicles: Array.isArray(row.saved_vehicles) ? row.saved_vehicles : [],
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export function toPublicUser(user: UserAccount): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    street: user.street,
    defaultCity: user.defaultCity,
    postalCode: user.postalCode,
    country: user.country,
    savedVehicles: user.savedVehicles,
    createdAt: user.createdAt,
  };
}

const PRODUCT_SELECT = `
  SELECT
    p.id, p.slug, p.name, p.tagline, p.description, p.highlights,
    p.category_slug, c.name AS category_name,
    p.brand_slug, b.name AS brand_name,
    p.oem_number, p.sku, p.price, p.original_price, p.rating, p.review_count,
    p.stock, p.badge, p.collection, p.is_featured, p.is_bestseller,
    p.images, p.feature_image, p.variants, p.specs, p.warranty, p.weight_kg, p.fitment
  FROM products p
  LEFT JOIN categories c ON c.slug = p.category_slug
  LEFT JOIN brands b ON b.slug = p.brand_slug
`;

const ORDER_COLUMNS = `
  id, order_number, user_id, customer_email, status, payment_status,
  payment_reference, payment_notes, shipping_method, payment_method,
  address, items, subtotal, discount, promo_code, shipping, tax, total,
  estimated_delivery, created_at
`;

// ============================================================================
// Categories
// ============================================================================

export async function listCategories(): Promise<Category[]> {
  if (!isDatabaseConfigured()) {
    return SEED_CATEGORIES.map((c, idx) => ({
      ...c,
      sortOrder: idx,
      productCount: SEED_PRODUCTS.filter((p) => p.categorySlug === c.slug).length,
    }));
  }

  const res = await query<{
    slug: string;
    name: string;
    description: string;
    image: string;
    featured: boolean;
    sort_order: number;
    product_count: string;
  }>(`
    SELECT c.slug, c.name, c.description, c.image, c.featured, c.sort_order,
           COUNT(p.id)::text AS product_count
    FROM categories c
    LEFT JOIN products p ON p.category_slug = c.slug
    GROUP BY c.slug
    ORDER BY c.sort_order ASC, c.name ASC
  `);

  return res.rows.map((r) => ({
    slug: r.slug,
    name: r.name,
    description: r.description,
    image: r.image,
    featured: r.featured,
    sortOrder: r.sort_order,
    productCount: Number(r.product_count),
  }));
}

export async function getCategory(slug: string): Promise<Category | null> {
  if (!isDatabaseConfigured()) {
    const found = SEED_CATEGORIES.find((c) => c.slug === slug);
    return found
      ? {
          ...found,
          productCount: SEED_PRODUCTS.filter((p) => p.categorySlug === slug).length,
        }
      : null;
  }

  const res = await query<{
    slug: string;
    name: string;
    description: string;
    image: string;
    featured: boolean;
    sort_order: number;
    product_count: string;
  }>(
    `
    SELECT c.slug, c.name, c.description, c.image, c.featured, c.sort_order,
           COUNT(p.id)::text AS product_count
    FROM categories c
    LEFT JOIN products p ON p.category_slug = c.slug
    WHERE c.slug = $1
    GROUP BY c.slug
    `,
    [slug]
  );

  const r = res.rows[0];
  if (!r) return null;
  return {
    slug: r.slug,
    name: r.name,
    description: r.description,
    image: r.image,
    featured: r.featured,
    sortOrder: r.sort_order,
    productCount: Number(r.product_count),
  };
}

export async function upsertCategory(input: {
  slug: string;
  name: string;
  description: string;
  image: string;
  featured: boolean;
  sortOrder?: number;
  existingSlug?: string;
}): Promise<Category> {
  if (input.existingSlug && input.existingSlug !== input.slug) {
    const res = await query<{
      slug: string;
      name: string;
      description: string;
      image: string;
      featured: boolean;
      sort_order: number;
    }>(
      `
      UPDATE categories
      SET slug = $1, name = $2, description = $3, image = $4, featured = $5,
          sort_order = $6, updated_at = NOW()
      WHERE slug = $7
      RETURNING slug, name, description, image, featured, sort_order
      `,
      [
        input.slug,
        input.name,
        input.description,
        input.image,
        input.featured,
        input.sortOrder ?? 0,
        input.existingSlug,
      ]
    );
    const r = res.rows[0];
    return {
      slug: r.slug,
      name: r.name,
      description: r.description,
      image: r.image,
      featured: r.featured,
      sortOrder: r.sort_order,
    };
  }

  const res = await query<{
    slug: string;
    name: string;
    description: string;
    image: string;
    featured: boolean;
    sort_order: number;
  }>(
    `
    INSERT INTO categories (slug, name, description, image, featured, sort_order)
    VALUES ($1, $2, $3, $4, $5, $6)
    ON CONFLICT (slug) DO UPDATE SET
      name = EXCLUDED.name,
      description = EXCLUDED.description,
      image = EXCLUDED.image,
      featured = EXCLUDED.featured,
      sort_order = EXCLUDED.sort_order,
      updated_at = NOW()
    RETURNING slug, name, description, image, featured, sort_order
    `,
    [
      input.slug,
      input.name,
      input.description,
      input.image,
      input.featured,
      input.sortOrder ?? 0,
    ]
  );

  const r = res.rows[0];
  return {
    slug: r.slug,
    name: r.name,
    description: r.description,
    image: r.image,
    featured: r.featured,
    sortOrder: r.sort_order,
  };
}

export async function deleteCategory(slug: string): Promise<void> {
  await query(`DELETE FROM categories WHERE slug = $1`, [slug]);
}

// ============================================================================
// Brands
// ============================================================================

export async function listBrands(): Promise<Brand[]> {
  if (!isDatabaseConfigured()) {
    return SEED_BRANDS.map((b) => ({
      ...b,
      productCount: SEED_PRODUCTS.filter((p) => p.brandSlug === b.slug).length,
    }));
  }

  const res = await query<{
    slug: string;
    name: string;
    country: string;
    founded: number;
    specialty: string;
    description: string;
    product_count: string;
  }>(`
    SELECT b.slug, b.name, b.country, b.founded, b.specialty, b.description,
           COUNT(p.id)::text AS product_count
    FROM brands b
    LEFT JOIN products p ON p.brand_slug = b.slug
    GROUP BY b.slug
    ORDER BY b.name ASC
  `);

  return res.rows.map((r) => ({
    slug: r.slug,
    name: r.name,
    country: r.country,
    founded: r.founded,
    specialty: r.specialty,
    description: r.description,
    productCount: Number(r.product_count),
  }));
}

export async function getBrand(slug: string): Promise<Brand | null> {
  if (!isDatabaseConfigured()) {
    const found = SEED_BRANDS.find((b) => b.slug === slug);
    return found
      ? {
          ...found,
          productCount: SEED_PRODUCTS.filter((p) => p.brandSlug === slug).length,
        }
      : null;
  }

  const res = await query<{
    slug: string;
    name: string;
    country: string;
    founded: number;
    specialty: string;
    description: string;
    product_count: string;
  }>(
    `
    SELECT b.slug, b.name, b.country, b.founded, b.specialty, b.description,
           COUNT(p.id)::text AS product_count
    FROM brands b
    LEFT JOIN products p ON p.brand_slug = b.slug
    WHERE b.slug = $1
    GROUP BY b.slug
    `,
    [slug]
  );

  const r = res.rows[0];
  if (!r) return null;
  return {
    slug: r.slug,
    name: r.name,
    country: r.country,
    founded: r.founded,
    specialty: r.specialty,
    description: r.description,
    productCount: Number(r.product_count),
  };
}

export async function upsertBrand(input: {
  slug: string;
  name: string;
  country: string;
  founded: number;
  specialty: string;
  description: string;
  existingSlug?: string;
}): Promise<Brand> {
  if (input.existingSlug && input.existingSlug !== input.slug) {
    const res = await query<Brand>(
      `
      UPDATE brands
      SET slug = $1, name = $2, country = $3, founded = $4, specialty = $5,
          description = $6, updated_at = NOW()
      WHERE slug = $7
      RETURNING slug, name, country, founded, specialty, description
      `,
      [
        input.slug,
        input.name,
        input.country,
        input.founded,
        input.specialty,
        input.description,
        input.existingSlug,
      ]
    );
    return res.rows[0];
  }

  const res = await query<Brand>(
    `
    INSERT INTO brands (slug, name, country, founded, specialty, description)
    VALUES ($1, $2, $3, $4, $5, $6)
    ON CONFLICT (slug) DO UPDATE SET
      name = EXCLUDED.name,
      country = EXCLUDED.country,
      founded = EXCLUDED.founded,
      specialty = EXCLUDED.specialty,
      description = EXCLUDED.description,
      updated_at = NOW()
    RETURNING slug, name, country, founded, specialty, description
    `,
    [
      input.slug,
      input.name,
      input.country,
      input.founded,
      input.specialty,
      input.description,
    ]
  );
  return res.rows[0];
}

export async function deleteBrand(slug: string): Promise<void> {
  await query(`DELETE FROM brands WHERE slug = $1`, [slug]);
}

// ============================================================================
// Products
// ============================================================================

export interface DbProductQuery {
  q?: string;
  category?: string;
  brand?: string;
  collection?: string;
  make?: string;
  model?: string;
  year?: number;
  deal?: boolean;
  featured?: boolean;
  bestseller?: boolean;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: string;
}

export async function listProducts(options: DbProductQuery = {}): Promise<Product[]> {
  if (!isDatabaseConfigured()) {
    return SEED_PRODUCTS;
  }

  const clauses: string[] = [];
  const params: unknown[] = [];

  if (options.q) {
    params.push(`%${options.q.trim().toLowerCase()}%`);
    const idx = params.length;
    clauses.push(
      `(LOWER(p.name) LIKE $${idx} OR LOWER(p.tagline) LIKE $${idx} OR LOWER(p.description) LIKE $${idx} OR LOWER(p.oem_number) LIKE $${idx} OR LOWER(p.sku) LIKE $${idx} OR LOWER(COALESCE(c.name,'')) LIKE $${idx} OR LOWER(COALESCE(b.name,'')) LIKE $${idx})`
    );
  }
  if (options.category) {
    params.push(options.category);
    clauses.push(`p.category_slug = $${params.length}`);
  }
  if (options.brand) {
    params.push(options.brand);
    clauses.push(`p.brand_slug = $${params.length}`);
  }
  if (options.collection) {
    params.push(options.collection);
    clauses.push(`p.collection = $${params.length}`);
  }
  if (options.deal) {
    clauses.push(`p.original_price IS NOT NULL AND p.original_price > p.price`);
  }
  if (options.featured) {
    clauses.push(`p.is_featured = TRUE`);
  }
  if (options.bestseller) {
    clauses.push(`p.is_bestseller = TRUE`);
  }
  if (typeof options.minPrice === "number" && Number.isFinite(options.minPrice)) {
    params.push(options.minPrice);
    clauses.push(`p.price >= $${params.length}`);
  }
  if (typeof options.maxPrice === "number" && Number.isFinite(options.maxPrice)) {
    params.push(options.maxPrice);
    clauses.push(`p.price <= $${params.length}`);
  }
  if (options.inStock) {
    clauses.push(`p.stock > 0`);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";

  let orderSql = "ORDER BY p.is_bestseller DESC, p.review_count DESC, p.created_at DESC";
  switch (options.sort) {
    case "price-asc":
      orderSql = "ORDER BY p.price ASC";
      break;
    case "price-desc":
      orderSql = "ORDER BY p.price DESC";
      break;
    case "rating":
      orderSql = "ORDER BY p.rating DESC, p.review_count DESC";
      break;
    case "newest":
      orderSql = "ORDER BY p.created_at DESC";
      break;
    case "stock-asc":
      orderSql = "ORDER BY p.stock ASC, p.name ASC";
      break;
  }

  const res = await query<ProductRow>(`${PRODUCT_SELECT} ${whereSql} ${orderSql}`, params);
  let products = res.rows.map(mapProduct);

  if (options.make) {
    const makeLower = options.make.toLowerCase();
    products = products.filter((p) =>
      p.fitment.some((fit) => {
        if (fit.make.toLowerCase() !== makeLower) return false;
        if (options.model && fit.model.toLowerCase() !== options.model.toLowerCase()) {
          return false;
        }
        if (options.year && !fit.years.includes(options.year)) {
          return false;
        }
        return true;
      })
    );
  }

  return products;
}

export async function getProductBySlugDb(slug: string): Promise<Product | null> {
  if (!isDatabaseConfigured()) {
    return SEED_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }
  const res = await query<ProductRow>(`${PRODUCT_SELECT} WHERE p.slug = $1 LIMIT 1`, [slug]);
  return res.rows[0] ? mapProduct(res.rows[0]) : null;
}

export async function getProductByIdDb(id: string): Promise<Product | null> {
  if (!isDatabaseConfigured()) {
    return SEED_PRODUCTS.find((p) => p.id === id) ?? null;
  }
  const res = await query<ProductRow>(`${PRODUCT_SELECT} WHERE p.id = $1 LIMIT 1`, [id]);
  return res.rows[0] ? mapProduct(res.rows[0]) : null;
}

export async function getRelatedProductsDb(product: Product, limit = 3): Promise<Product[]> {
  if (!isDatabaseConfigured()) {
    return SEED_PRODUCTS.filter((p) => p.id !== product.id).slice(0, limit);
  }
  const res = await query<ProductRow>(
    `
    ${PRODUCT_SELECT}
    WHERE p.id <> $1
    ORDER BY (CASE WHEN p.category_slug = $2 THEN 0 ELSE 1 END), p.is_bestseller DESC, p.review_count DESC
    LIMIT $3
    `,
    [product.id, product.categorySlug, limit]
  );
  return res.rows.map(mapProduct);
}

export interface ProductWriteInput {
  id?: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  categorySlug: string;
  brandSlug: string;
  oemNumber: string;
  sku: string;
  price: number;
  originalPrice?: number | null;
  stock: number;
  badge?: string | null;
  collection?: string | null;
  isFeatured: boolean;
  isBestseller: boolean;
  images: string[];
  featureImage?: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  warranty: string;
  weightKg: number;
  fitment: ProductFitment[];
}

export async function listProductCodesDb(excludeId?: string): Promise<{
  slugs: string[];
  skus: string[];
}> {
  if (!isDatabaseConfigured()) {
    const rows = SEED_PRODUCTS.filter((p) => p.id !== excludeId);
    return {
      slugs: rows.map((p) => p.slug),
      skus: rows.map((p) => p.sku),
    };
  }
  const res = excludeId
    ? await query<{ slug: string; sku: string }>(
        `SELECT slug, sku FROM products WHERE id <> $1`,
        [excludeId]
      )
    : await query<{ slug: string; sku: string }>(`SELECT slug, sku FROM products`);
  return {
    slugs: res.rows.map((r) => r.slug),
    skus: res.rows.map((r) => r.sku),
  };
}

export async function findProductConflictDb(params: {
  slug: string;
  sku: string;
  excludeId?: string;
}): Promise<{ field: "slug" | "sku"; existingName: string } | null> {
  if (!isDatabaseConfigured()) return null;
  const values: unknown[] = [params.slug.toLowerCase(), params.sku.toUpperCase()];
  const excludeClause = params.excludeId ? `AND id <> $3` : "";
  if (params.excludeId) values.push(params.excludeId);

  const res = await query<{ slug: string; sku: string; name: string }>(
    `
    SELECT slug, sku, name FROM products
    WHERE (LOWER(slug) = $1 OR UPPER(sku) = $2) ${excludeClause}
    LIMIT 1
    `,
    values
  );
  const row = res.rows[0];
  if (!row) return null;
  if (row.sku.toUpperCase() === params.sku.toUpperCase()) {
    return { field: "sku", existingName: row.name };
  }
  return { field: "slug", existingName: row.name };
}

export async function createProduct(input: ProductWriteInput): Promise<Product> {
  const id = input.id?.trim() || `prod-${crypto.randomUUID().slice(0, 8)}`;
  const images = input.images.length > 0 ? input.images : ["/images/part-brakes.jpg"];
  const featureImage = input.featureImage?.trim() || images[0];

  await query(
    `
    INSERT INTO products (
      id, slug, name, tagline, description, highlights,
      category_slug, brand_slug, oem_number, sku, price, original_price,
      rating, review_count, stock, badge, collection, is_featured, is_bestseller,
      images, feature_image, variants, specs, warranty, weight_kg, fitment
    ) VALUES (
      $1,$2,$3,$4,$5,$6::jsonb,
      $7,$8,$9,$10,$11,$12,
      5.0,0,$13,$14,$15,$16,$17,
      $18::jsonb,$19,$20::jsonb,$21::jsonb,$22,$23,$24::jsonb
    )
    `,
    [
      id,
      input.slug,
      input.name,
      input.tagline,
      input.description,
      JSON.stringify(input.highlights),
      input.categorySlug,
      input.brandSlug,
      input.oemNumber,
      input.sku,
      input.price,
      input.originalPrice ?? null,
      input.stock,
      input.badge || null,
      input.collection || null,
      input.isFeatured,
      input.isBestseller,
      JSON.stringify(images),
      featureImage,
      JSON.stringify(input.variants),
      JSON.stringify(input.specs),
      input.warranty || "2 Years Warranty",
      input.weightKg || 1,
      JSON.stringify(input.fitment),
    ]
  );

  const created = await getProductByIdDb(id);
  if (!created) throw new Error("Failed to read created product.");
  return created;
}

export async function updateProduct(id: string, input: ProductWriteInput): Promise<Product | null> {
  const images = input.images.length > 0 ? input.images : ["/images/part-brakes.jpg"];
  const featureImage = input.featureImage?.trim() || images[0];

  const res = await query(
    `
    UPDATE products SET
      slug = $1, name = $2, tagline = $3, description = $4, highlights = $5::jsonb,
      category_slug = $6, brand_slug = $7, oem_number = $8, sku = $9,
      price = $10, original_price = $11, stock = $12, badge = $13, collection = $14,
      is_featured = $15, is_bestseller = $16, images = $17::jsonb, feature_image = $18,
      variants = $19::jsonb, specs = $20::jsonb, warranty = $21, weight_kg = $22,
      fitment = $23::jsonb, updated_at = NOW()
    WHERE id = $24
    `,
    [
      input.slug,
      input.name,
      input.tagline,
      input.description,
      JSON.stringify(input.highlights),
      input.categorySlug,
      input.brandSlug,
      input.oemNumber,
      input.sku,
      input.price,
      input.originalPrice ?? null,
      input.stock,
      input.badge || null,
      input.collection || null,
      input.isFeatured,
      input.isBestseller,
      JSON.stringify(images),
      featureImage,
      JSON.stringify(input.variants),
      JSON.stringify(input.specs),
      input.warranty || "2 Years Warranty",
      input.weightKg || 1,
      JSON.stringify(input.fitment),
      id,
    ]
  );

  if ((res.rowCount ?? 0) === 0) return null;
  return getProductByIdDb(id);
}

export async function deleteProduct(id: string): Promise<boolean> {
  const res = await query(`DELETE FROM products WHERE id = $1`, [id]);
  return (res.rowCount ?? 0) > 0;
}

// ============================================================================
// Promo Codes
// ============================================================================

export async function listPromoCodes(onlyActive = false): Promise<PromoCode[]> {
  if (!isDatabaseConfigured()) {
    return SEED_PROMOS.map((p) => ({ ...p, active: true }));
  }

  const res = await query<{
    code: string;
    label: string;
    description: string;
    type: "percent" | "fixed";
    value: string | number;
    min_order: string | number;
    category_slug: string | null;
    active: boolean;
  }>(
    `
    SELECT code, label, description, type, value, min_order, category_slug, active
    FROM promo_codes
    ${onlyActive ? "WHERE active = TRUE" : ""}
    ORDER BY created_at DESC
    `
  );

  return res.rows.map((r) => ({
    code: r.code,
    label: r.label,
    description: r.description,
    type: r.type,
    value: Number(r.value),
    minOrder: Number(r.min_order),
    categorySlug: r.category_slug ?? undefined,
    active: r.active,
  }));
}

export async function upsertPromoCode(input: {
  code: string;
  label: string;
  description: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  categorySlug?: string | null;
  active: boolean;
}): Promise<PromoCode> {
  const code = input.code.trim().toUpperCase();
  const res = await query<{
    code: string;
    label: string;
    description: string;
    type: "percent" | "fixed";
    value: string | number;
    min_order: string | number;
    category_slug: string | null;
    active: boolean;
  }>(
    `
    INSERT INTO promo_codes (code, label, description, type, value, min_order, category_slug, active)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    ON CONFLICT (code) DO UPDATE SET
      label = EXCLUDED.label,
      description = EXCLUDED.description,
      type = EXCLUDED.type,
      value = EXCLUDED.value,
      min_order = EXCLUDED.min_order,
      category_slug = EXCLUDED.category_slug,
      active = EXCLUDED.active,
      updated_at = NOW()
    RETURNING code, label, description, type, value, min_order, category_slug, active
    `,
    [
      code,
      input.label,
      input.description,
      input.type,
      input.value,
      input.minOrder,
      input.categorySlug || null,
      input.active,
    ]
  );

  const r = res.rows[0];
  return {
    code: r.code,
    label: r.label,
    description: r.description,
    type: r.type,
    value: Number(r.value),
    minOrder: Number(r.min_order),
    categorySlug: r.category_slug ?? undefined,
    active: r.active,
  };
}

export async function deletePromoCode(code: string): Promise<void> {
  await query(`DELETE FROM promo_codes WHERE code = $1`, [code.trim().toUpperCase()]);
}

// ============================================================================
// Reviews
// ============================================================================

export async function listReviewsByProduct(slug: string): Promise<Review[]> {
  if (!isDatabaseConfigured()) {
    return INITIAL_REVIEWS.filter((r) => r.productSlug === slug);
  }

  const res = await query<{
    id: string;
    product_slug: string;
    author: string;
    rating: number;
    title: string;
    comment: string;
    verified: boolean;
    created_at: Date | string;
    updated_at: Date | string | null;
    replies: ReviewReply[] | null;
  }>(
    `
    SELECT id, product_slug, author, rating, title, comment, verified, created_at, updated_at, replies
    FROM reviews
    WHERE product_slug = $1
    ORDER BY created_at DESC
    `,
    [slug]
  );

  return res.rows.map((r) => ({
    id: r.id,
    productSlug: r.product_slug,
    author: r.author,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    verified: r.verified,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    updatedAt: r.updated_at
      ? r.updated_at instanceof Date
        ? r.updated_at.toISOString()
        : String(r.updated_at)
      : undefined,
    replies: Array.isArray(r.replies) ? r.replies : [],
  }));
}

export async function listAllReviews(): Promise<Review[]> {
  if (!isDatabaseConfigured()) {
    return INITIAL_REVIEWS;
  }
  const res = await query<{
    id: string;
    product_slug: string;
    author: string;
    rating: number;
    title: string;
    comment: string;
    verified: boolean;
    created_at: Date | string;
  }>(
    `
    SELECT id, product_slug, author, rating, title, comment, verified, created_at
    FROM reviews
    ORDER BY created_at DESC
    LIMIT 100
    `
  );
  return res.rows.map((r) => ({
    id: r.id,
    productSlug: r.product_slug,
    author: r.author,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    verified: r.verified,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
  }));
}

export async function addReviewDb(input: {
  productSlug: string;
  userId?: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  verified?: boolean;
}): Promise<Review> {
  const id = `rev-${crypto.randomUUID()}`;
  const res = await query<{
    id: string;
    product_slug: string;
    author: string;
    rating: number;
    title: string;
    comment: string;
    verified: boolean;
    created_at: Date | string;
  }>(
    `
    INSERT INTO reviews (id, product_slug, user_id, author, rating, title, comment, verified)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING id, product_slug, author, rating, title, comment, verified, created_at
    `,
    [
      id,
      input.productSlug,
      input.userId ?? null,
      input.author.trim().slice(0, 80),
      Math.max(1, Math.min(5, Math.round(input.rating))),
      input.title.trim().slice(0, 120),
      input.comment.trim().slice(0, 1200),
      Boolean(input.verified),
    ]
  );

  // Recalculate product rating and review_count from reviews table
  await query(
    `
    UPDATE products
    SET
      rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews WHERE product_slug = $1), rating),
      review_count = GREATEST(review_count + 1, (SELECT COUNT(*)::int FROM reviews WHERE product_slug = $1)),
      updated_at = NOW()
    WHERE slug = $1
    `,
    [input.productSlug]
  );

  const r = res.rows[0];
  return {
    id: r.id,
    productSlug: r.product_slug,
    author: r.author,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    verified: r.verified,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
  };
}

export interface UserSubmittedReview extends Review {
  productName: string;
  productImage: string;
  canDelete: boolean;
}

export interface PendingReviewItem {
  productId: string;
  productSlug: string;
  productName: string;
  productImage: string;
  variantLabel?: string;
  price: number;
  orderNumber: string;
  orderDate: string;
  orderStatus: OrderStatus;
}

export async function getUserReviewsOverviewDb(user: PublicUser): Promise<{
  submitted: UserSubmittedReview[];
  pending: PendingReviewItem[];
}> {
  const [reviewsRes, orders] = await Promise.all([
    query<{
      id: string;
      product_slug: string;
      user_id: string | null;
      author: string;
      rating: number;
      title: string;
      comment: string;
      verified: boolean;
      created_at: Date | string;
      updated_at: Date | string | null;
      replies: ReviewReply[] | null;
      product_name: string | null;
      product_images: string[] | null;
    }>(
      `
      SELECT r.id, r.product_slug, r.user_id, r.author, r.rating, r.title,
             r.comment, r.verified, r.created_at, r.updated_at, r.replies,
             p.name AS product_name, p.images AS product_images
      FROM reviews r
      LEFT JOIN products p ON p.slug = r.product_slug
      WHERE r.user_id = $1 OR (r.user_id IS NULL AND LOWER(r.author) = LOWER($2))
      ORDER BY r.created_at DESC
      `,
      [user.id, user.name]
    ),
    getOrdersForUserDb(user.id, user.email),
  ]);

  const submitted: UserSubmittedReview[] = reviewsRes.rows.map((r) => ({
    id: r.id,
    productSlug: r.product_slug,
    author: r.author,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    verified: r.verified,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    updatedAt: r.updated_at
      ? r.updated_at instanceof Date
        ? r.updated_at.toISOString()
        : String(r.updated_at)
      : undefined,
    replies: Array.isArray(r.replies) ? r.replies : [],
    productName: r.product_name ?? r.product_slug,
    productImage:
      Array.isArray(r.product_images) && r.product_images.length > 0
        ? r.product_images[0]
        : "/images/part-brakes.jpg",
    canDelete: r.user_id === user.id,
  }));

  const reviewedSlugs = new Set(submitted.map((r) => r.productSlug));
  const pendingMap = new Map<string, PendingReviewItem>();

  for (const order of orders) {
    if (order.status === "Cancelled") continue;
    for (const item of order.items) {
      if (reviewedSlugs.has(item.slug) || pendingMap.has(item.slug)) continue;
      pendingMap.set(item.slug, {
        productId: item.productId,
        productSlug: item.slug,
        productName: item.name,
        productImage: item.image || "/images/part-brakes.jpg",
        variantLabel: item.variantLabel,
        price: item.price,
        orderNumber: order.orderNumber,
        orderDate: order.createdAt,
        orderStatus: order.status,
      });
    }
  }

  return {
    submitted,
    pending: Array.from(pendingMap.values()),
  };
}

export async function updateUserOwnReviewDb(
  reviewId: string,
  userId: string,
  input: { rating: number; title: string; comment: string }
): Promise<Review | null> {
  const res = await query<{
    id: string;
    product_slug: string;
    author: string;
    rating: number;
    title: string;
    comment: string;
    verified: boolean;
    created_at: Date | string;
    updated_at: Date | string | null;
    replies: ReviewReply[] | null;
  }>(
    `
    UPDATE reviews
    SET
      rating = $1,
      title = $2,
      comment = $3,
      updated_at = NOW()
    WHERE id = $4 AND user_id = $5
    RETURNING id, product_slug, author, rating, title, comment, verified, created_at, updated_at, replies
    `,
    [
      Math.max(1, Math.min(5, Math.round(input.rating))),
      input.title.trim().slice(0, 120),
      input.comment.trim().slice(0, 1200),
      reviewId,
      userId,
    ]
  );
  const r = res.rows[0];
  if (!r) return null;

  await query(
    `
    UPDATE products
    SET
      rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews WHERE product_slug = $1), 5.0),
      updated_at = NOW()
    WHERE slug = $1
    `,
    [r.product_slug]
  );

  return {
    id: r.id,
    productSlug: r.product_slug,
    author: r.author,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    verified: r.verified,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    updatedAt: r.updated_at
      ? r.updated_at instanceof Date
        ? r.updated_at.toISOString()
        : String(r.updated_at)
      : undefined,
    replies: Array.isArray(r.replies) ? r.replies : [],
  };
}

export async function addReviewReplyDb(
  reviewId: string,
  user: PublicUser,
  message: string
): Promise<{ reply: ReviewReply; replies: ReviewReply[] } | "not_found" | "forbidden"> {
  const existing = await query<{ user_id: string | null; replies: ReviewReply[] | null }>(
    `SELECT user_id, replies FROM reviews WHERE id = $1 LIMIT 1`,
    [reviewId]
  );
  const row = existing.rows[0];
  if (!row) return "not_found";

  const isOwner = row.user_id === user.id;
  const isAdmin = user.role === "admin";
  if (!isOwner && !isAdmin) return "forbidden";

  const reply: ReviewReply = {
    id: `rpl-${crypto.randomUUID()}`,
    userId: user.id,
    author: user.name,
    role: user.role,
    message: message.trim().slice(0, 600),
    createdAt: new Date().toISOString(),
  };

  const currentReplies = Array.isArray(row.replies) ? row.replies : [];
  const nextReplies = [...currentReplies.slice(-29), reply];

  await query(
    `UPDATE reviews SET replies = $1::jsonb WHERE id = $2`,
    [JSON.stringify(nextReplies), reviewId]
  );
  return { reply, replies: nextReplies };
}

export async function deleteReviewReplyDb(
  reviewId: string,
  replyId: string,
  user: PublicUser
): Promise<boolean> {
  const existing = await query<{ replies: ReviewReply[] | null }>(
    `SELECT replies FROM reviews WHERE id = $1 LIMIT 1`,
    [reviewId]
  );
  const row = existing.rows[0];
  if (!row || !Array.isArray(row.replies)) return false;

  const target = row.replies.find((r) => r.id === replyId);
  if (!target) return false;
  if (target.userId !== user.id && user.role !== "admin") return false;

  const nextReplies = row.replies.filter((r) => r.id !== replyId);
  await query(
    `UPDATE reviews SET replies = $1::jsonb WHERE id = $2`,
    [JSON.stringify(nextReplies), reviewId]
  );
  return true;
}

export async function deleteUserOwnReviewDb(reviewId: string, userId: string): Promise<boolean> {
  const res = await query<{ product_slug: string }>(
    `DELETE FROM reviews WHERE id = $1 AND user_id = $2 RETURNING product_slug`,
    [reviewId, userId]
  );
  const deletedSlug = res.rows[0]?.product_slug;
  if (!deletedSlug) return false;
  await query(
    `
    UPDATE products
    SET
      rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews WHERE product_slug = $1), 5.0),
      review_count = GREATEST(0, review_count - 1),
      updated_at = NOW()
    WHERE slug = $1
    `,
    [deletedSlug]
  );
  return true;
}

export async function userHasReviewedProductDb(
  productSlug: string,
  userId: string
): Promise<boolean> {
  const res = await query(
    `SELECT 1 FROM reviews WHERE product_slug = $1 AND user_id = $2 LIMIT 1`,
    [productSlug, userId]
  );
  return (res.rowCount ?? 0) > 0;
}

export async function userPurchasedProductDb(
  productSlug: string,
  userId?: string,
  email?: string
): Promise<boolean> {
  if (!userId && !email) return false;
  const orders = await getOrdersForUserDb(userId, email);
  return orders.some(
    (o) => o.status !== "Cancelled" && o.items.some((i) => i.slug === productSlug)
  );
}

export async function deleteReviewDb(id: string): Promise<void> {
  await query(`DELETE FROM reviews WHERE id = $1`, [id]);
}

// ============================================================================
// Cart Validation & Store Settings
// ============================================================================

export async function getStoreSettings(): Promise<StoreSettings> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_STORE_SETTINGS;
  }
  const res = await query<{ value: Partial<StoreSettings> }>(
    `SELECT value FROM store_settings WHERE key = 'general' LIMIT 1`
  );
  if (!res.rows[0]) return DEFAULT_STORE_SETTINGS;
  return { ...DEFAULT_STORE_SETTINGS, ...res.rows[0].value };
}

export async function saveStoreSettings(settings: StoreSettings): Promise<StoreSettings> {
  await query(
    `
    INSERT INTO store_settings (key, value, updated_at)
    VALUES ('general', $1::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE SET
      value = EXCLUDED.value,
      updated_at = NOW()
    `,
    [JSON.stringify(settings)]
  );
  return settings;
}

export async function validateCartServerSideDb(
  rawItems: Array<{ productId: string; quantity: number; variantLabel?: string; variantHex?: string }>,
  promoCodeRaw?: string,
  shippingMethod: "standard" | "express" = "standard"
): Promise<ValidatedCart> {
  const settings = await getStoreSettings();
  const items: CartItemInput[] = [];
  let subtotal = 0;

  for (const raw of rawItems) {
    const product = await getProductByIdDb(raw.productId);
    if (!product) continue;
    const qty = Math.max(1, Math.min(Math.floor(Number(raw.quantity) || 1), Math.max(product.stock, 1)));
    const variant = product.variants.find((v) => v.label === raw.variantLabel);
    const unitPrice = Math.max(0, Number((product.price + (variant?.priceDelta ?? 0)).toFixed(2)));
    subtotal += unitPrice * qty;
    items.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: unitPrice,
      quantity: qty,
      variantLabel: variant?.label ?? raw.variantLabel ?? product.variants[0]?.label,
      variantHex: variant?.hex ?? raw.variantHex ?? product.variants[0]?.hex,
      image: variant?.image ?? product.images[0],
      sku: product.sku,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  let discount = 0;
  let appliedPromo: ValidatedCart["appliedPromo"] = null;
  let promoError: string | null = null;

  const code = (promoCodeRaw ?? "").trim().toUpperCase();
  if (code) {
    const promos = await listPromoCodes(true);
    const promo = promos.find((p) => p.code === code);
    if (!promo) {
      promoError = `Code "${code}" is not active or recognized.`;
    } else {
      let eligibleSubtotal = subtotal;
      if (promo.categorySlug) {
        eligibleSubtotal = 0;
        for (const item of items) {
          const p = await getProductByIdDb(item.productId);
          if (p?.categorySlug === promo.categorySlug) {
            eligibleSubtotal += item.price * item.quantity;
          }
        }
      }
      if (eligibleSubtotal <= 0 && promo.categorySlug) {
        promoError = `Code "${code}" applies only to ${promo.categorySlug} parts.`;
      } else if (subtotal < promo.minOrder) {
        promoError = `Minimum order of £${promo.minOrder.toFixed(2)} required for "${code}".`;
      } else {
        discount =
          promo.type === "percent"
            ? Number(((eligibleSubtotal * promo.value) / 100).toFixed(2))
            : Math.min(promo.value, eligibleSubtotal);
        appliedPromo = { code: promo.code, label: promo.label, discount };
      }
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping =
    items.length === 0
      ? 0
      : shippingMethod === "express"
        ? settings.expressShippingCost
        : afterDiscount >= settings.freeShippingThreshold
          ? 0
          : settings.standardShippingCost;

  const amountToFreeShipping = Math.max(
    0,
    Number((settings.freeShippingThreshold - afterDiscount).toFixed(2))
  );
  const tax = Number((afterDiscount * settings.taxRate).toFixed(2));
  const total = Number((afterDiscount + shipping + tax).toFixed(2));

  return {
    items,
    subtotal,
    discount,
    appliedPromo,
    shipping,
    freeShippingThreshold: settings.freeShippingThreshold,
    amountToFreeShipping,
    tax,
    total,
    promoError,
  };
}

// ============================================================================
// Orders & Payments
// ============================================================================

export async function createOrderDb(input: {
  userId?: string;
  customerEmail: string;
  shippingMethod: "standard" | "express";
  paymentMethod: "card" | "bank_transfer" | "cod";
  paymentReferenceHint?: string;
  address: ShippingAddress;
  items: CartItemInput[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  shipping: number;
  tax: number;
  total: number;
}): Promise<OrderRecord> {
  return withTransaction(async (client) => {
    const countRes = await client.query<{ cnt: string }>(`SELECT COUNT(*)::text AS cnt FROM orders`);
    const nextNum = 1001 + Number(countRes.rows[0]?.cnt ?? 0);
    const now = new Date();
    const deliveryDate = new Date(now);
    deliveryDate.setDate(deliveryDate.getDate() + (input.shippingMethod === "express" ? 2 : 4));

    const id = `ord-${crypto.randomUUID()}`;
    const orderNumber = `AI-${now.getFullYear()}-${nextNum}-${Math.floor(Math.random() * 90 + 10)}`;
    const paymentStatus: PaymentStatus = input.paymentMethod === "card" ? "Paid" : "Pending";
    const paymentReference =
      input.paymentMethod === "card"
        ? `CARD-${input.paymentReferenceHint ? `${input.paymentReferenceHint}-` : ""}${crypto.randomBytes(3).toString("hex").toUpperCase()}`
        : input.paymentMethod === "bank_transfer"
          ? input.paymentReferenceHint
            ? `BANK-${input.paymentReferenceHint}`
            : `BANK-${orderNumber}`
          : null;

    // Decrement stock safely
    for (const item of input.items) {
      await client.query(
        `UPDATE products SET stock = GREATEST(0, stock - $1), updated_at = NOW() WHERE id = $2`,
        [item.quantity, item.productId]
      );
    }

    const res = await client.query<OrderRow>(
      `
      INSERT INTO orders (
        id, order_number, user_id, customer_email, status, payment_status,
        payment_reference, shipping_method, payment_method, address, items,
        subtotal, discount, promo_code, shipping, tax, total, estimated_delivery
      ) VALUES (
        $1,$2,$3,$4,'Confirmed',$5,
        $6,$7,$8,$9::jsonb,$10::jsonb,
        $11,$12,$13,$14,$15,$16,$17
      )
      RETURNING ${ORDER_COLUMNS}
      `,
      [
        id,
        orderNumber,
        input.userId ?? null,
        input.customerEmail.toLowerCase(),
        paymentStatus,
        paymentReference,
        input.shippingMethod,
        input.paymentMethod,
        JSON.stringify(input.address),
        JSON.stringify(input.items),
        input.subtotal,
        input.discount,
        input.promoCode ?? null,
        input.shipping,
        input.tax,
        input.total,
        deliveryDate.toISOString().slice(0, 10),
      ]
    );

    return mapOrder(res.rows[0]);
  });
}

export async function getOrderByIdOrNumberDb(identifier: string): Promise<OrderRecord | null> {
  const res = await query<OrderRow>(
    `
    SELECT ${ORDER_COLUMNS}
    FROM orders
    WHERE LOWER(id) = LOWER($1) OR LOWER(order_number) = LOWER($1)
    LIMIT 1
    `,
    [identifier.trim()]
  );
  return res.rows[0] ? mapOrder(res.rows[0]) : null;
}

export async function getOrdersForUserDb(userId?: string, email?: string): Promise<OrderRecord[]> {
  if (!userId && !email) return [];
  const res = await query<OrderRow>(
    `
    SELECT ${ORDER_COLUMNS}
    FROM orders
    WHERE ($1::text IS NOT NULL AND user_id = $1)
       OR ($2::text IS NOT NULL AND LOWER(customer_email) = LOWER($2))
    ORDER BY created_at DESC
    `,
    [userId ?? null, email ?? null]
  );
  return res.rows.map(mapOrder);
}

export async function listAllOrdersAdmin(filters?: {
  status?: string;
  paymentStatus?: string;
  q?: string;
}): Promise<OrderRecord[]> {
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (filters?.status) {
    params.push(filters.status);
    clauses.push(`status = $${params.length}`);
  }
  if (filters?.paymentStatus) {
    params.push(filters.paymentStatus);
    clauses.push(`payment_status = $${params.length}`);
  }
  if (filters?.q) {
    params.push(`%${filters.q.trim().toLowerCase()}%`);
    const idx = params.length;
    clauses.push(
      `(LOWER(order_number) LIKE $${idx} OR LOWER(customer_email) LIKE $${idx} OR LOWER(COALESCE(payment_reference,'')) LIKE $${idx})`
    );
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const res = await query<OrderRow>(
    `SELECT ${ORDER_COLUMNS} FROM orders ${whereSql} ORDER BY created_at DESC`,
    params
  );
  return res.rows.map(mapOrder);
}

export async function updateOrderAdmin(
  id: string,
  updates: {
    status?: OrderStatus;
    paymentStatus?: PaymentStatus;
    paymentReference?: string;
    paymentNotes?: string;
    estimatedDelivery?: string;
  }
): Promise<OrderRecord | null> {
  const res = await query<OrderRow>(
    `
    UPDATE orders SET
      status = COALESCE($1, status),
      payment_status = COALESCE($2, payment_status),
      payment_reference = COALESCE($3, payment_reference),
      payment_notes = COALESCE($4, payment_notes),
      estimated_delivery = COALESCE($5, estimated_delivery),
      updated_at = NOW()
    WHERE id = $6 OR order_number = $6
    RETURNING ${ORDER_COLUMNS}
    `,
    [
      updates.status ?? null,
      updates.paymentStatus ?? null,
      updates.paymentReference ?? null,
      updates.paymentNotes ?? null,
      updates.estimatedDelivery ?? null,
      id,
    ]
  );
  return res.rows[0] ? mapOrder(res.rows[0]) : null;
}

// ============================================================================
// Users & Customers
// ============================================================================

const USER_COLUMNS = `
  id, name, email, password_hash, role, phone, street, default_city, postal_code, country, saved_vehicles, created_at
`;

export async function findUserByEmailDb(email: string): Promise<UserAccount | null> {
  const res = await query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
    [email.trim()]
  );
  return res.rows[0] ? mapUser(res.rows[0]) : null;
}

export async function findUserByIdDb(id: string): Promise<UserAccount | null> {
  const res = await query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users WHERE id = $1 LIMIT 1`,
    [id]
  );
  return res.rows[0] ? mapUser(res.rows[0]) : null;
}

export async function createUserDb(input: {
  name: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
  phone?: string;
}): Promise<UserAccount> {
  const id = `usr-${crypto.randomUUID()}`;
  const res = await query<UserRow>(
    `
    INSERT INTO users (id, name, email, password_hash, role, phone)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING ${USER_COLUMNS}
    `,
    [
      id,
      input.name.trim(),
      input.email.trim().toLowerCase(),
      input.passwordHash,
      input.role ?? "customer",
      input.phone?.trim() || null,
    ]
  );
  return mapUser(res.rows[0]);
}

export async function updateUserProfileDb(
  id: string,
  input: {
    name?: string;
    phone?: string;
    street?: string;
    defaultCity?: string;
    postalCode?: string;
    country?: string;
    savedVehicles?: Array<{ make: string; model: string; year: number }>;
  }
): Promise<PublicUser | null> {
  const res = await query<UserRow>(
    `
    UPDATE users SET
      name = COALESCE(NULLIF($1, ''), name),
      phone = CASE WHEN $2::boolean THEN $3 ELSE phone END,
      street = CASE WHEN $4::boolean THEN $5 ELSE street END,
      default_city = CASE WHEN $6::boolean THEN $7 ELSE default_city END,
      postal_code = CASE WHEN $8::boolean THEN $9 ELSE postal_code END,
      country = COALESCE(NULLIF($10, ''), country),
      saved_vehicles = COALESCE($11::jsonb, saved_vehicles),
      updated_at = NOW()
    WHERE id = $12
    RETURNING ${USER_COLUMNS}
    `,
    [
      input.name?.trim() ?? null,
      input.phone !== undefined,
      input.phone?.trim() || null,
      input.street !== undefined,
      input.street?.trim() || null,
      input.defaultCity !== undefined,
      input.defaultCity?.trim() || null,
      input.postalCode !== undefined,
      input.postalCode?.trim() || null,
      input.country?.trim() ?? null,
      input.savedVehicles ? JSON.stringify(input.savedVehicles) : null,
      id,
    ]
  );
  return res.rows[0] ? toPublicUser(mapUser(res.rows[0])) : null;
}

export async function getUserShoppingStateDb(userId: string): Promise<{
  cart: CartItemInput[];
  wishlist: string[];
}> {
  if (!userId || !isDatabaseConfigured()) {
    return { cart: [], wishlist: [] };
  }
  const res = await query<{ cart: unknown; wishlist: unknown }>(
    `SELECT cart, wishlist FROM users WHERE id = $1 LIMIT 1`,
    [userId]
  );
  const row = res.rows[0];
  if (!row) return { cart: [], wishlist: [] };
  return {
    cart: Array.isArray(row.cart) ? (row.cart as CartItemInput[]) : [],
    wishlist: Array.isArray(row.wishlist)
      ? row.wishlist.filter((id): id is string => typeof id === "string")
      : [],
  };
}

export async function saveUserCartDb(
  userId: string,
  cart: CartItemInput[]
): Promise<CartItemInput[]> {
  const safeCart = cart
    .filter(
      (item) =>
        item &&
        typeof item.productId === "string" &&
        item.productId.trim().length > 0 &&
        Number.isFinite(Number(item.quantity)) &&
        Number(item.quantity) > 0
    )
    .slice(0, 100)
    .map((item) => ({
      productId: item.productId.trim(),
      slug: typeof item.slug === "string" ? item.slug.trim() : "",
      name: typeof item.name === "string" ? item.name.trim() : "",
      price: Number.isFinite(Number(item.price)) ? Math.max(0, Number(item.price)) : 0,
      quantity: Math.min(99, Math.max(1, Math.floor(Number(item.quantity)))),
      variantLabel:
        typeof item.variantLabel === "string" && item.variantLabel.trim()
          ? item.variantLabel.trim()
          : undefined,
      variantHex:
        typeof item.variantHex === "string" && item.variantHex.trim()
          ? item.variantHex.trim()
          : undefined,
      image: typeof item.image === "string" ? item.image.trim() : "",
      sku: typeof item.sku === "string" ? item.sku.trim() : "",
    }));

  const res = await query<{ cart: unknown }>(
    `
    UPDATE users
    SET cart = $1::jsonb, updated_at = NOW()
    WHERE id = $2
    RETURNING cart
    `,
    [JSON.stringify(safeCart), userId]
  );
  return Array.isArray(res.rows[0]?.cart) ? (res.rows[0].cart as CartItemInput[]) : [];
}

export async function saveUserWishlistDb(
  userId: string,
  wishlist: string[]
): Promise<string[]> {
  const safeWishlist = Array.from(
    new Set(
      wishlist
        .filter((id): id is string => typeof id === "string")
        .map((id) => id.trim())
        .filter(Boolean)
    )
  ).slice(0, 200);

  const res = await query<{ wishlist: unknown }>(
    `
    UPDATE users
    SET wishlist = $1::jsonb, updated_at = NOW()
    WHERE id = $2
    RETURNING wishlist
    `,
    [JSON.stringify(safeWishlist), userId]
  );
  return Array.isArray(res.rows[0]?.wishlist)
    ? res.rows[0].wishlist.filter((id): id is string => typeof id === "string")
    : [];
}

export async function updateUserPasswordDb(
  userId: string,
  newPasswordHash: string
): Promise<boolean> {
  const res = await query(
    `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
    [newPasswordHash, userId]
  );
  return (res.rowCount ?? 0) > 0;
}

export async function listUsersAdmin(): Promise<AdminUserSummary[]> {
  const res = await query<
    UserRow & { order_count: string; total_spent: string | number }
  >(`
    SELECT u.id, u.name, u.email, u.password_hash, u.role, u.phone, u.street,
           u.default_city, u.postal_code, u.country, u.saved_vehicles, u.created_at,
           COUNT(o.id)::text AS order_count,
           COALESCE(SUM(CASE WHEN o.status <> 'Cancelled' THEN o.total ELSE 0 END), 0) AS total_spent
    FROM users u
    LEFT JOIN orders o ON o.user_id = u.id OR LOWER(o.customer_email) = LOWER(u.email)
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `);

  return res.rows.map((r) => ({
    ...toPublicUser(mapUser(r)),
    orderCount: Number(r.order_count),
    totalSpent: Number(r.total_spent),
  }));
}

export async function updateUserRoleAdmin(id: string, role: UserRole): Promise<PublicUser | null> {
  const res = await query<UserRow>(
    `
    UPDATE users SET role = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING ${USER_COLUMNS}
    `,
    [role, id]
  );
  return res.rows[0] ? toPublicUser(mapUser(res.rows[0])) : null;
}

// ============================================================================
// Inquiries & Newsletter
// ============================================================================

export async function addContactInquiryDb(
  input: Omit<ContactInquiry, "id" | "createdAt" | "status">
): Promise<ContactInquiry> {
  const id = `inq-${crypto.randomUUID()}`;
  const res = await query<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    order_number: string | null;
    message: string;
    status: "Open" | "Resolved";
    created_at: Date | string;
  }>(
    `
    INSERT INTO contact_inquiries (id, name, email, phone, subject, order_number, message, status)
    VALUES ($1, $2, $3, $4, $5, $6, $7, 'Open')
    RETURNING id, name, email, phone, subject, order_number, message, status, created_at
    `,
    [
      id,
      input.name,
      input.email,
      input.phone ?? null,
      input.subject,
      input.orderNumber ?? null,
      input.message,
    ]
  );
  const r = res.rows[0];
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone ?? undefined,
    subject: r.subject,
    orderNumber: r.order_number ?? undefined,
    message: r.message,
    status: r.status,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
  };
}

export async function listInquiriesAdmin(): Promise<ContactInquiry[]> {
  const res = await query<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    order_number: string | null;
    message: string;
    status: "Open" | "Resolved";
    created_at: Date | string;
  }>(`
    SELECT id, name, email, phone, subject, order_number, message, status, created_at
    FROM contact_inquiries
    ORDER BY created_at DESC
  `);
  return res.rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone ?? undefined,
    subject: r.subject,
    orderNumber: r.order_number ?? undefined,
    message: r.message,
    status: r.status,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
  }));
}

export async function updateInquiryStatusAdmin(id: string, status: "Open" | "Resolved"): Promise<void> {
  await query(`UPDATE contact_inquiries SET status = $1 WHERE id = $2`, [status, id]);
}

export async function deleteInquiryAdmin(id: string): Promise<void> {
  await query(`DELETE FROM contact_inquiries WHERE id = $1`, [id]);
}

export async function addNewsletterSubscriberDb(
  email: string
): Promise<{ alreadySubscribed: boolean }> {
  const normalized = email.trim().toLowerCase();
  const res = await query(
    `
    INSERT INTO newsletter_subscribers (email)
    VALUES ($1)
    ON CONFLICT (email) DO NOTHING
    `,
    [normalized]
  );
  return { alreadySubscribed: (res.rowCount ?? 0) === 0 };
}

export async function listNewsletterSubscribersAdmin(): Promise<NewsletterSubscriber[]> {
  const res = await query<{ email: string; subscribed_at: Date | string }>(`
    SELECT email, subscribed_at FROM newsletter_subscribers ORDER BY subscribed_at DESC
  `);
  return res.rows.map((r) => ({
    email: r.email,
    subscribedAt:
      r.subscribed_at instanceof Date ? r.subscribed_at.toISOString() : String(r.subscribed_at),
  }));
}

// ============================================================================
// Admin Dashboard Aggregates
// ============================================================================

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const [
    orderSummaryRes,
    orderStatusRes,
    paymentStatusRes,
    revenueSeriesRes,
    categoryStatsRes,
    recentOrdersRes,
    countsRes,
    lowStockRes,
  ] = await Promise.all([
    query<{
      total_orders: string;
      active_orders: string;
      total_revenue: string;
      paid_revenue: string;
      pending_pay_count: string;
      pending_pay_amount: string;
      avg_order_value: string;
    }>(`
      SELECT
        COUNT(*)::text AS total_orders,
        COUNT(*) FILTER (WHERE status IN ('Confirmed','Processing','Shipped'))::text AS active_orders,
        COALESCE(SUM(CASE WHEN status <> 'Cancelled' THEN total ELSE 0 END), 0)::text AS total_revenue,
        COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN total ELSE 0 END), 0)::text AS paid_revenue,
        COUNT(*) FILTER (WHERE payment_status = 'Pending' AND status <> 'Cancelled')::text AS pending_pay_count,
        COALESCE(SUM(CASE WHEN payment_status = 'Pending' AND status <> 'Cancelled' THEN total ELSE 0 END), 0)::text AS pending_pay_amount,
        COALESCE(AVG(CASE WHEN status <> 'Cancelled' THEN total END), 0)::text AS avg_order_value
      FROM orders
    `),
    query<{ status: OrderStatus; count: string }>(`
      SELECT status, COUNT(*)::text AS count FROM orders GROUP BY status
    `),
    query<{ payment_status: PaymentStatus; count: string; amount: string }>(`
      SELECT payment_status, COUNT(*)::text AS count, COALESCE(SUM(total), 0)::text AS amount
      FROM orders GROUP BY payment_status
    `),
    query<{ day: string; revenue: string; orders: string }>(`
      SELECT
        TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS day,
        COALESCE(SUM(CASE WHEN status <> 'Cancelled' THEN total ELSE 0 END), 0)::text AS revenue,
        COUNT(*)::text AS orders
      FROM orders
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE_TRUNC('day', created_at)
      ORDER BY DATE_TRUNC('day', created_at) ASC
    `),
    query<{ name: string; products: string; stock: string; value: string }>(`
      SELECT
        c.name,
        COUNT(p.id)::text AS products,
        COALESCE(SUM(p.stock), 0)::text AS stock,
        COALESCE(SUM(p.stock * p.price), 0)::text AS value
      FROM categories c
      LEFT JOIN products p ON p.category_slug = c.slug
      GROUP BY c.slug, c.name
      ORDER BY COUNT(p.id) DESC, c.name ASC
      LIMIT 8
    `),
    query<OrderRow>(`SELECT ${ORDER_COLUMNS} FROM orders ORDER BY created_at DESC LIMIT 8`),
    query<{
      products: string;
      low_stock: string;
      categories: string;
      brands: string;
      customers: string;
      open_inquiries: string;
      subscribers: string;
    }>(`
      SELECT
        (SELECT COUNT(*) FROM products)::text AS products,
        (SELECT COUNT(*) FROM products WHERE stock <= 10)::text AS low_stock,
        (SELECT COUNT(*) FROM categories)::text AS categories,
        (SELECT COUNT(*) FROM brands)::text AS brands,
        (SELECT COUNT(*) FROM users WHERE role = 'customer')::text AS customers,
        (SELECT COUNT(*) FROM contact_inquiries WHERE status = 'Open')::text AS open_inquiries,
        (SELECT COUNT(*) FROM newsletter_subscribers)::text AS subscribers
    `),
    query<{
      id: string;
      slug: string;
      name: string;
      sku: string;
      stock: number;
      category_name: string | null;
    }>(`
      SELECT p.id, p.slug, p.name, p.sku, p.stock, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON c.slug = p.category_slug
      WHERE p.stock <= 10
      ORDER BY p.stock ASC, p.name ASC
      LIMIT 8
    `),
  ]);

  const s = orderSummaryRes.rows[0];
  const c = countsRes.rows[0];

  const revenueSeries = revenueSeriesRes.rows.map((r) => {
    const dt = new Date(`${r.day}T00:00:00Z`);
    const label = new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
    }).format(dt);
    return {
      date: r.day,
      label,
      revenue: Number(r.revenue),
      orders: Number(r.orders),
    };
  });

  const productsByCategory = categoryStatsRes.rows.map((r) => ({
    name: r.name,
    products: Number(r.products),
    stock: Number(r.stock),
    value: Number(r.value),
  }));

  return {
    totalRevenue: Number(s?.total_revenue ?? 0),
    paidRevenue: Number(s?.paid_revenue ?? 0),
    avgOrderValue: Number(s?.avg_order_value ?? 0),
    pendingPaymentsCount: Number(s?.pending_pay_count ?? 0),
    pendingPaymentsAmount: Number(s?.pending_pay_amount ?? 0),
    totalOrders: Number(s?.total_orders ?? 0),
    activeOrders: Number(s?.active_orders ?? 0),
    totalProducts: Number(c?.products ?? 0),
    lowStockCount: Number(c?.low_stock ?? 0),
    totalCategories: Number(c?.categories ?? 0),
    totalBrands: Number(c?.brands ?? 0),
    totalCustomers: Number(c?.customers ?? 0),
    openInquiries: Number(c?.open_inquiries ?? 0),
    subscriberCount: Number(c?.subscribers ?? 0),
    recentOrders: recentOrdersRes.rows.map(mapOrder),
    ordersByStatus: orderStatusRes.rows.map((r) => ({
      status: r.status,
      count: Number(r.count),
    })),
    paymentsByStatus: paymentStatusRes.rows.map((r) => ({
      status: r.payment_status,
      count: Number(r.count),
      amount: Number(r.amount),
    })),
    revenueSeries,
    productsByCategory,
    lowStockProducts: lowStockRes.rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      sku: r.sku,
      stock: r.stock,
      categoryName: r.category_name ?? "",
    })),
  };
}
