// ──────────────────────────────────────────────────────────────
// packages/shared/src/schemas.ts
// Zod schemas used on BOTH sides:
//   - API: validate incoming request bodies in controllers
//   - Web: plugged into React Hook Form via @hookform/resolvers/zod
// This eliminates drift between client and server validation.
// ──────────────────────────────────────────────────────────────

import { z } from "zod";

// ─── Auth ────────────────────────────────────────────────────

/** Registration requires name, valid email, and a strong password */
export const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be under 100 characters"),
  email: z
    .string()
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be under 128 characters"),
});

/** Login only needs email + password */
export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

// ─── Product (admin create/edit) ─────────────────────────────

/** Full schema for creating a product (all fields required) */
export const createProductSchema = z.object({
  name: z.string().min(1, "Product name is required").max(200),
  description: z.string().min(1, "Description is required").max(2000),
  price: z
    .number()
    .positive("Price must be greater than zero")
    .max(999999, "Price cannot exceed $999,999"),
  category: z.string().min(1, "Category is required").max(50),
  imageUrl: z.string().url("Must be a valid URL"),
  stock: z
    .number()
    .int("Stock must be a whole number")
    .nonnegative("Stock cannot be negative"),
});

/** Partial schema for PATCH — every field is optional */
export const updateProductSchema = createProductSchema.partial();

// ─── Cart ────────────────────────────────────────────────────

/** Adding an item to the cart: product ID + desired quantity */
export const addCartItemSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  quantity: z
    .number()
    .int()
    .positive("Quantity must be at least 1")
    .max(99, "Cannot add more than 99 of one item"),
});

/** Updating an existing cart item's quantity */
export const updateCartItemSchema = z.object({
  quantity: z
    .number()
    .int()
    .positive("Quantity must be at least 1")
    .max(99, "Cannot add more than 99 of one item"),
});

// ─── Checkout ────────────────────────────────────────────────

/** Checkout requires a shipping address and contact phone number */
export const checkoutSchema = z.object({
  shippingAddress: z
    .string()
    .min(10, "Please provide a full shipping address")
    .max(500, "Address is too long"),
  contactPhone: z
    .string()
    .min(7, "Phone number is too short")
    .max(20, "Phone number is too long")
    .regex(/^[+\d\s()-]+$/, "Invalid phone number format"),
});

// ─── Admin: force order status ───────────────────────────────

export const updateOrderStatusSchema = z.object({
  status: z.enum(["PLACED", "PAID", "PACKED", "SHIPPED", "DELIVERED"], {
    errorMap: () => ({ message: "Invalid order status" }),
  }),
});

// ─── Query params (for product listing) ──────────────────────

export const productQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
  category: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(["price_asc", "price_desc", "newest"]).optional(),
});

// ─── Inferred TypeScript types (for convenience) ─────────────

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type ProductQuery = z.infer<typeof productQuerySchema>;
