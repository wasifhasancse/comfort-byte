import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  CartItemInput,
  ContactInquiry,
  NewsletterSubscriber,
  OrderRecord,
  PublicUser,
  Review,
  UserAccount,
  ValidatedCart,
} from "@/types";
import {
  EXPRESS_SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  getProductById,
  INITIAL_REVIEWS,
  PROMO_CODES,
  STANDARD_SHIPPING_COST,
  TAX_RATE,
} from "@/lib/catalog";

interface StoreData {
  reviews: Review[];
  orders: OrderRecord[];
  users: UserAccount[];
  contacts: ContactInquiry[];
  subscribers: NewsletterSubscriber[];
}

const DATA_FILE = path.join(process.cwd(), "data", "store.json");

function createDefaultStore(): StoreData {
  return {
    reviews: [...INITIAL_REVIEWS],
    orders: [
      {
        id: "ord-seed-1001",
        orderNumber: "AI-2026-1001",
        customerEmail: "demo@aiautomotive.example",
        status: "Shipped",
        paymentStatus: "Paid",
        paymentReference: "CARD-SEED1001",
        createdAt: "2026-12-10T09:20:00.000Z",
        estimatedDelivery: "2026-12-21",
        shippingMethod: "standard",
        paymentMethod: "card",
        address: {
          fullName: "Demo Driver",
          email: "demo@aiautomotive.example",
          phone: "+44 161 555 0198",
          street: "22 Deansgate",
          city: "Manchester",
          postalCode: "M3 1AZ",
          country: "United Kingdom",
        },
        items: [
          {
            productId: "prod-brake-disc",
            slug: "performance-brake-disc",
            name: "Performance Brake Disc",
            price: 49.99,
            quantity: 2,
            variantLabel: "Rotor Only (Silver)",
            variantHex: "#9ca3af",
            image: "/images/part-brakes.png",
            sku: "BRM-DSC-908",
          },
          {
            productId: "prod-oil-filter",
            slug: "high-flow-oil-filter",
            name: "High-Flow Oil Filter",
            price: 19.99,
            quantity: 1,
            variantLabel: "Single Kit",
            variantHex: "#d97706",
            image: "/images/part-filters.png",
            sku: "MNF-OIL-211",
          },
        ],
        subtotal: 119.97,
        discount: 0,
        shipping: 0,
        tax: 0,
        total: 119.97,
      },
    ],
    users: [],
    contacts: [],
    subscribers: [],
  };
}

let memoryStore: StoreData | null = null;

function readStore(): StoreData {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      memoryStore = {
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [...INITIAL_REVIEWS],
        orders: Array.isArray(parsed.orders) ? parsed.orders : createDefaultStore().orders,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
        subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
      };
      return memoryStore;
    }
  } catch {
    // Fall back to in-memory seed data on read-only environments
  }
  memoryStore = createDefaultStore();
  return memoryStore;
}

function writeStore(data: StoreData): void {
  memoryStore = data;
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Keep memoryStore updated even if filesystem is read-only
  }
}

export function getReviewsByProduct(slug: string): Review[] {
  const store = readStore();
  return store.reviews
    .filter((rev) => rev.productSlug === slug)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function addReview(input: {
  productSlug: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
}): Review {
  const store = readStore();
  const review: Review = {
    id: `rev-${crypto.randomUUID()}`,
    productSlug: input.productSlug,
    author: input.author.trim().slice(0, 80),
    rating: Math.max(1, Math.min(5, Math.round(input.rating))),
    title: input.title.trim().slice(0, 120),
    comment: input.comment.trim().slice(0, 1200),
    verified: false,
    createdAt: new Date().toISOString(),
  };
  store.reviews.unshift(review);
  writeStore(store);
  return review;
}

export function validateCartServerSide(
  rawItems: Array<{ productId: string; quantity: number; variantLabel?: string; variantHex?: string }>,
  promoCodeRaw?: string,
  shippingMethod: "standard" | "express" = "standard"
): ValidatedCart {
  const items: CartItemInput[] = [];
  let subtotal = 0;

  for (const raw of rawItems) {
    const product = getProductById(raw.productId);
    if (!product) continue;
    const qty = Math.max(1, Math.min(Math.floor(Number(raw.quantity) || 1), Math.max(product.stock, 1)));
    const variant = product.variants.find((v) => v.label === raw.variantLabel);
    const unitPrice = Math.max(0, Number((product.price + (variant?.priceDelta ?? 0)).toFixed(2)));
    const lineTotal = unitPrice * qty;
    subtotal += lineTotal;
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
    const promo = PROMO_CODES.find((p) => p.code === code);
    if (!promo) {
      promoError = `Code "${code}" is not recognized.`;
    } else {
      const eligibleSubtotal = promo.categorySlug
        ? items.reduce((acc, item) => {
            const product = getProductById(item.productId);
            return product?.categorySlug === promo.categorySlug
              ? acc + item.price * item.quantity
              : acc;
          }, 0)
        : subtotal;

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
        ? EXPRESS_SHIPPING_COST
        : afterDiscount >= FREE_SHIPPING_THRESHOLD
          ? 0
          : STANDARD_SHIPPING_COST;

  const amountToFreeShipping = Math.max(0, Number((FREE_SHIPPING_THRESHOLD - afterDiscount).toFixed(2)));
  const tax = Number((afterDiscount * TAX_RATE).toFixed(2));
  const total = Number((afterDiscount + shipping + tax).toFixed(2));

  return {
    items,
    subtotal,
    discount,
    appliedPromo,
    shipping,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountToFreeShipping,
    tax,
    total,
    promoError,
  };
}

export function createOrder(input: Omit<OrderRecord, "id" | "orderNumber" | "createdAt" | "estimatedDelivery" | "status">): OrderRecord {
  const store = readStore();
  const nextNumber = 1001 + store.orders.length;
  const now = new Date();
  const deliveryDate = new Date(now);
  deliveryDate.setDate(deliveryDate.getDate() + (input.shippingMethod === "express" ? 2 : 4));

  const order: OrderRecord = {
    ...input,
    id: `ord-${crypto.randomUUID()}`,
    orderNumber: `AI-${now.getFullYear()}-${nextNumber}`,
    status: "Confirmed",
    createdAt: now.toISOString(),
    estimatedDelivery: deliveryDate.toISOString().slice(0, 10),
  };
  store.orders.unshift(order);
  writeStore(store);
  return order;
}

export function getOrderByIdOrNumber(identifier: string): OrderRecord | undefined {
  const store = readStore();
  const needle = identifier.trim().toLowerCase();
  return store.orders.find(
    (o) => o.id.toLowerCase() === needle || o.orderNumber.toLowerCase() === needle
  );
}

export function getOrdersForUser(userId?: string, email?: string): OrderRecord[] {
  const store = readStore();
  if (!userId && !email) return [];
  return store.orders.filter((o) => {
    if (userId && o.userId === userId) return true;
    if (email && o.customerEmail.toLowerCase() === email.toLowerCase()) return true;
    return false;
  });
}

export function toPublicUser(user: UserAccount): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    defaultCity: user.defaultCity,
    savedVehicles: user.savedVehicles,
    createdAt: user.createdAt,
  };
}

export function findUserByEmail(email: string): UserAccount | undefined {
  const store = readStore();
  return store.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
}

export function findUserById(id: string): UserAccount | undefined {
  const store = readStore();
  return store.users.find((u) => u.id === id);
}

export function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
}): UserAccount {
  const store = readStore();
  const user: UserAccount = {
    id: `usr-${crypto.randomUUID()}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    passwordHash: input.passwordHash,
    role: "customer",
    phone: input.phone?.trim(),
    savedVehicles: [],
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  writeStore(store);
  return user;
}

export function addContactInquiry(input: Omit<ContactInquiry, "id" | "createdAt">): ContactInquiry {
  const store = readStore();
  const inquiry: ContactInquiry = {
    ...input,
    id: `inq-${crypto.randomUUID()}`,
    createdAt: new Date().toISOString(),
  };
  store.contacts.unshift(inquiry);
  writeStore(store);
  return inquiry;
}

export function addNewsletterSubscriber(email: string): { alreadySubscribed: boolean } {
  const store = readStore();
  const normalized = email.trim().toLowerCase();
  if (store.subscribers.some((s) => s.email === normalized)) {
    return { alreadySubscribed: true };
  }
  store.subscribers.push({ email: normalized, subscribedAt: new Date().toISOString() });
  writeStore(store);
  return { alreadySubscribed: false };
}
