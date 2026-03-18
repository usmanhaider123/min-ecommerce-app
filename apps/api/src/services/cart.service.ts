// ──────────────────────────────────────────────────────────────
// src/services/cart.service.ts
// Shopping cart operations.
//
// Design: Each user has exactly one Cart (lazy-created on first
// access via getOrCreateCart). CartItems use a unique constraint
// on [cartId, productId] so adding the same product twice
// increments quantity rather than creating a duplicate row.
// ──────────────────────────────────────────────────────────────

import { prisma } from "../config/db";
import type { AddCartItemInput, UpdateCartItemInput } from "@commerce/shared";

/** Shared include clause — always populate product details on cart items */
const CART_INCLUDE = {
  items: {
    include: { product: true },
    orderBy: { product: { name: "asc" as const } },
  },
};

/**
 * Get or create the user's cart. Uses upsert to handle the
 * race condition where two requests arrive simultaneously for
 * a user who doesn't have a cart yet.
 */
async function getOrCreateCart(userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},      // no-op update — just return existing
    include: CART_INCLUDE,
  });
}

/** Convert DB cart to API response shape with computed total */
function toApiCart(cart: any) {
  const items = cart.items.map((item: any) => ({
    id: item.id,
    productId: item.productId,
    product: {
      ...item.product,
      price: item.product.price / 100, // cents → dollars
      createdAt: item.product.createdAt.toISOString(),
      updatedAt: item.product.updatedAt.toISOString(),
    },
    quantity: item.quantity,
  }));

  // Compute total server-side so the client doesn't have to
  const total = items.reduce(
    (sum: number, item: any) => sum + item.product.price * item.quantity,
    0
  );

  return {
    id: cart.id,
    userId: cart.userId,
    items,
    total: Math.round(total * 100) / 100, // avoid floating-point drift
  };
}

/**
 * Get the current user's cart (creates one if it doesn't exist).
 */
export async function getCart(userId: string) {
  const cart = await getOrCreateCart(userId);
  return toApiCart(cart);
}

/**
 * Add a product to the cart. If the product is already in the cart,
 * increment the quantity instead of creating a duplicate.
 */
export async function addItem(userId: string, input: AddCartItemInput) {
  // 1. Verify the product exists and has enough stock
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
  });

  if (!product) {
    throw Object.assign(new Error("Product not found"), { status: 404 });
  }

  if (product.stock < input.quantity) {
    throw Object.assign(
      new Error(`Only ${product.stock} items in stock`),
      { status: 400 }
    );
  }

  // 2. Get or create the user's cart
  const cart = await getOrCreateCart(userId);

  // 3. Upsert the cart item — create if new, increment if existing
  await prisma.cartItem.upsert({
    where: {
      cartId_productId: {
        cartId: cart.id,
        productId: input.productId,
      },
    },
    create: {
      cartId: cart.id,
      productId: input.productId,
      quantity: input.quantity,
    },
    update: {
      quantity: { increment: input.quantity },
    },
  });

  // 4. Return the updated cart
  const updated = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: CART_INCLUDE,
  });

  return toApiCart(updated);
}

/**
 * Update the quantity of an existing cart item.
 */
export async function updateItem(
  userId: string,
  itemId: string,
  input: UpdateCartItemInput
) {
  // Verify the item belongs to this user's cart
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true, product: true },
  });

  if (!item || item.cart.userId !== userId) {
    throw Object.assign(new Error("Cart item not found"), { status: 404 });
  }

  if (item.product.stock < input.quantity) {
    throw Object.assign(
      new Error(`Only ${item.product.stock} items in stock`),
      { status: 400 }
    );
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity: input.quantity },
  });

  const cart = await prisma.cart.findUnique({
    where: { id: item.cartId },
    include: CART_INCLUDE,
  });

  return toApiCart(cart);
}

/**
 * Remove an item from the cart entirely.
 */
export async function removeItem(userId: string, itemId: string) {
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true },
  });

  if (!item || item.cart.userId !== userId) {
    throw Object.assign(new Error("Cart item not found"), { status: 404 });
  }

  await prisma.cartItem.delete({ where: { id: itemId } });

  const cart = await prisma.cart.findUnique({
    where: { id: item.cartId },
    include: CART_INCLUDE,
  });

  return toApiCart(cart);
}
