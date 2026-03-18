// ──────────────────────────────────────────────────────────────
// src/services/product.service.ts
// Product catalog operations — listing with pagination/filters,
// single product lookup, and admin CRUD.
// ──────────────────────────────────────────────────────────────

import { prisma } from "../config/db";
import type {
  CreateProductInput,
  UpdateProductInput,
  ProductQuery,
} from "@commerce/shared";

/** Helper: convert DB product (price in cents) to API shape (price in dollars) */
function toApiProduct(p: any) {
  return {
    ...p,
    price: p.price / 100, // cents → dollars for the frontend
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

/**
 * List products with pagination, category filter, search, and sort.
 *
 * Prisma's skip/take handles offset pagination. For large datasets
 * cursor-based pagination would be better, but offset is simpler
 * and fine for < 10k products.
 */
export async function listProducts(query: ProductQuery) {
  const { page, limit, category, search, sortBy } = query;

  // Build the WHERE clause dynamically
  const where: any = {};

  if (category) {
    where.category = category;
  }

  if (search) {
    // Case-insensitive search across name and description
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
    ];
  }

  // Build ORDER BY from the sortBy param
  let orderBy: any = { createdAt: "desc" };
  if (sortBy === "price_asc") orderBy = { price: "asc" };
  if (sortBy === "price_desc") orderBy = { price: "desc" };
  if (sortBy === "newest") orderBy = { createdAt: "desc" };

  // Run count and data queries in parallel for efficiency
  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit, // offset pagination
      take: limit,
    }),
  ]);

  return {
    data: products.map(toApiProduct),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Get a single product by ID. Throws 404 if not found.
 */
export async function getProduct(id: string) {
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) {
    throw Object.assign(new Error("Product not found"), { status: 404 });
  }

  return toApiProduct(product);
}

/**
 * Admin: create a new product. Price arrives in dollars, stored as cents.
 */
export async function createProduct(input: CreateProductInput) {
  const product = await prisma.product.create({
    data: {
      ...input,
      price: Math.round(input.price * 100), // dollars → cents
    },
  });

  return toApiProduct(product);
}

/**
 * Admin: update an existing product. Partial update — only provided
 * fields are changed.
 */
export async function updateProduct(id: string, input: UpdateProductInput) {
  // Verify product exists first
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw Object.assign(new Error("Product not found"), { status: 404 });
  }

  const data: any = { ...input };
  // Only convert price if it was provided in the update
  if (input.price !== undefined) {
    data.price = Math.round(input.price * 100);
  }

  const product = await prisma.product.update({
    where: { id },
    data,
  });

  return toApiProduct(product);
}
