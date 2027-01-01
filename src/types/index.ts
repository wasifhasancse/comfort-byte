export interface ProductVariant {
  id: string;
  label: string;
  hex: string;
  priceDelta?: number;
  image?: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductFitment {
  make: string;
  model: string;
  years: number[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  categorySlug: string;
  categoryName: string;
  brandSlug: string;
  brandName: string;
  oemNumber: string;
  sku: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  badge?: "Bestseller" | "Popular" | "Sale" | "New";
  collection?: "performance" | "maintenance" | "electrical" | "lighting";
  isFeatured: boolean;
  isBestseller: boolean;
  images: string[];
  featureImage: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  warranty: string;
  weightKg: number;
  fitment: ProductFitment[];
}

export interface Category {
  slug: string;
  name: string;
  description: string;
  image: string;
  featured: boolean;
  sortOrder?: number;
  productCount?: number;
}

export interface Brand {
  slug: string;
  name: string;
  country: string;
  founded: number;
  specialty: string;
  description: string;
  productCount?: number;
}

export interface PromoCode {
  code: string;
  label: string;
  description: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  categorySlug?: string;
  active?: boolean;
}

export interface ReviewReply {
  id: string;
  userId: string;
  author: string;
  role: UserRole;
  message: string;
  createdAt: string;
}

export interface Review {
  id: string;
  productSlug: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  createdAt: string;
  updatedAt?: string;
  replies?: ReviewReply[];
}

export interface CartItemInput {
  productId: string;
  slug: string;
  name: string;
  price: number;
  quantity: number;
  variantLabel?: string;
  variantHex?: string;
  image: string;
  sku: string;
}

export interface ValidatedCart {
  items: CartItemInput[];
  subtotal: number;
  discount: number;
  appliedPromo?: {
    code: string;
    label: string;
    discount: number;
  } | null;
  shipping: number;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
  tax: number;
  total: number;
  promoError?: string | null;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export type OrderStatus =
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded";

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId?: string;
  customerEmail: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  paymentNotes?: string;
  createdAt: string;
  estimatedDelivery: string;
  shippingMethod: "standard" | "express";
  paymentMethod: "card" | "bank_transfer" | "cod";
  address: ShippingAddress;
  items: CartItemInput[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  shipping: number;
  tax: number;
  total: number;
}

export type UserRole = "customer" | "admin";

export interface SavedVehicleItem {
  make: string;
  model: string;
  year: number;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  street?: string;
  defaultCity?: string;
  postalCode?: string;
  country?: string;
  savedVehicles: SavedVehicleItem[];
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  street?: string;
  defaultCity?: string;
  postalCode?: string;
  country?: string;
  savedVehicles: SavedVehicleItem[];
  createdAt: string;
}

export interface AdminUserSummary extends PublicUser {
  orderCount: number;
  totalSpent: number;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  orderNumber?: string;
  message: string;
  status?: "Open" | "Resolved";
  createdAt: string;
}

export interface NewsletterSubscriber {
  email: string;
  subscribedAt: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface StoreSettings {
  name: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  hours: string;
  freeShippingThreshold: number;
  standardShippingCost: number;
  expressShippingCost: number;
  taxRate: number;
}

export interface RevenuePoint {
  date: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface CategoryStatPoint {
  name: string;
  products: number;
  stock: number;
  value: number;
}

export interface AdminDashboardStats {
  totalRevenue: number;
  paidRevenue: number;
  avgOrderValue: number;
  pendingPaymentsCount: number;
  pendingPaymentsAmount: number;
  totalOrders: number;
  activeOrders: number;
  totalProducts: number;
  lowStockCount: number;
  totalCategories: number;
  totalBrands: number;
  totalCustomers: number;
  openInquiries: number;
  subscriberCount: number;
  recentOrders: OrderRecord[];
  ordersByStatus: Array<{ status: OrderStatus; count: number }>;
  paymentsByStatus: Array<{ status: PaymentStatus; count: number; amount: number }>;
  revenueSeries: RevenuePoint[];
  productsByCategory: CategoryStatPoint[];
  lowStockProducts: Array<{
    id: string;
    slug: string;
    name: string;
    sku: string;
    stock: number;
    categoryName: string;
  }>;
}
