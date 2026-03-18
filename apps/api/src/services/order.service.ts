// ──────────────────────────────────────────────────────────────
// src/services/order.service.ts
// Order lifecycle: checkout (cart → order), listing, and
// status transitions.
//
// CONCURRENCY APPROACH for stock reduction:
// We use a Prisma interactive transaction with a WHERE clause
// that checks `stock >= quantity`. If the update affects 0 rows,
// we know someone else grabbed the stock first and we abort.
// This is a simple "optimistic check" that works well for
// moderate traffic. For high-traffic scenarios, you'd use
// SELECT FOR UPDATE or an advisory lock.
// ──────────────────────────────────────────────────────────────

import { prisma } from "../config/db";
import { ORDER_STATUS_FLOW, STATUS_TRANSITION_DELAY_MS } from "@commerce/shared";
import type { CheckoutInput, OrderStatus } from "@commerce/shared";
import { getSocketIO } from "../socket/io";
import { SOCKET_EVENTS } from "@commerce/shared";

/** Convert DB order to API shape */
function toApiOrder(order: any) {
  return {
    id: order.id,
    userId: order.userId,
    status: order.status,
    items: order.items.map((item: any) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      productPrice: item.productPrice / 100,
      quantity: item.quantity,
    })),
    total: order.total / 100,
    shippingAddress: order.shippingAddress,
    contactPhone: order.contactPhone,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

/**
 * CHECKOUT — the most complex operation in the system.
 *
 * Steps (all inside a single DB transaction):
 *  1. Load the user's cart with product details
 *  2. Verify cart is not empty
 *  3. For each item, decrement stock with a WHERE guard
 *  4. Create the Order + OrderItems
 *  5. Clear the cart
 *  6. Emit socket event + start status simulation
 */
export async function checkout(userId: string, input: CheckoutInput) {
  const order = await prisma.$transaction(async (tx) => {
    // 1. Load cart with all item details
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: {
        items: { include: { product: true } },
      },
    });

    // 2. Validate cart exists and has items
    if (!cart || cart.items.length === 0) {
      throw Object.assign(new Error("Cart is empty"), { status: 400 });
    }

    // 3. Reduce stock for each item — the WHERE clause ensures
    //    we only decrement if enough stock exists (atomic check)
    let totalCents = 0;

    for (const item of cart.items) {
      const updated = await tx.product.updateMany({
        where: {
          id: item.productId,
          stock: { gte: item.quantity }, // ← concurrency guard
        },
        data: {
          stock: { decrement: item.quantity },
        },
      });

      // If updateMany matched 0 rows, stock was insufficient
      if (updated.count === 0) {
        throw Object.assign(
          new Error(`Insufficient stock for "${item.product.name}"`),
          { status: 409 }
        );
      }

      totalCents += item.product.price * item.quantity;
    }

    // 4. Create the order with snapshot data
    const newOrder = await tx.order.create({
      data: {
        userId,
        total: totalCents,
        shippingAddress: input.shippingAddress,
        contactPhone: input.contactPhone,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            productPrice: item.product.price,
            quantity: item.quantity,
          })),
        },
      },
      include: { items: true },
    });

    // 5. Clear the cart (delete items, keep the cart shell)
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return newOrder;
  });

  // 6. Emit realtime event OUTSIDE the transaction
  //    (we don't want socket failures to roll back the DB)
  const io = getSocketIO();
  if (io) {
    // Emit to the user's personal room
    io.to(`user:${userId}`).emit(SOCKET_EVENTS.ORDER_CREATED, {
      orderId: order.id,
      status: order.status,
    });
  }

  // 7. Start the order lifecycle simulation
  simulateOrderLifecycle(order.id, userId);

  return toApiOrder(order);
}

/**
 * Simulates the order progressing through statuses over time.
 * Each transition waits STATUS_TRANSITION_DELAY_MS (8 seconds).
 *
 * In production this would be a job queue (BullMQ, etc.), but
 * in-process timeouts demonstrate the architecture cleanly.
 */
async function simulateOrderLifecycle(orderId: string, userId: string) {
  // Start from index 1 (skip PLACED — that's the initial state)
  for (let i = 1; i < ORDER_STATUS_FLOW.length; i++) {
    await new Promise((resolve) =>
      setTimeout(resolve, STATUS_TRANSITION_DELAY_MS)
    );

    try {
      const previousStatus = ORDER_STATUS_FLOW[i - 1];
      const newStatus = ORDER_STATUS_FLOW[i];

      const updated = await prisma.order.update({
        where: { id: orderId },
        data: { status: newStatus },
      });

      // Emit status update to all clients watching this order
      const io = getSocketIO();
      if (io) {
        io.to(`order:${orderId}`).emit(SOCKET_EVENTS.ORDER_STATUS_UPDATED, {
          orderId,
          previousStatus,
          newStatus,
          updatedAt: updated.updatedAt.toISOString(),
        });

        // Also emit to the user's personal room
        io.to(`user:${userId}`).emit(SOCKET_EVENTS.ORDER_STATUS_UPDATED, {
          orderId,
          previousStatus,
          newStatus,
          updatedAt: updated.updatedAt.toISOString(),
        });
      }
    } catch (err) {
      console.error(`Failed to advance order ${orderId}:`, err);
      break; // stop simulation if something goes wrong
    }
  }
}

/**
 * List all orders for a user, newest first.
 */
export async function listOrders(userId: string) {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return orders.map(toApiOrder);
}

/**
 * Get a single order by ID. Verifies ownership (unless admin).
 */
export async function getOrder(orderId: string, userId: string, isAdmin: boolean) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) {
    throw Object.assign(new Error("Order not found"), { status: 404 });
  }

  // Non-admin users can only view their own orders
  if (!isAdmin && order.userId !== userId) {
    throw Object.assign(new Error("Order not found"), { status: 404 });
  }

  return toApiOrder(order);
}

/**
 * Admin: force an order to a specific status.
 * Emits a realtime event so clients update immediately.
 */
export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus
) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });

  if (!order) {
    throw Object.assign(new Error("Order not found"), { status: 404 });
  }

  const previousStatus = order.status;

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { status: newStatus },
    include: { items: true },
  });

  // Emit realtime update
  const io = getSocketIO();
  if (io) {
    io.to(`order:${orderId}`).emit(SOCKET_EVENTS.ORDER_STATUS_UPDATED, {
      orderId,
      previousStatus,
      newStatus,
      updatedAt: updated.updatedAt.toISOString(),
    });

    io.to(`user:${order.userId}`).emit(SOCKET_EVENTS.ORDER_STATUS_UPDATED, {
      orderId,
      previousStatus,
      newStatus,
      updatedAt: updated.updatedAt.toISOString(),
    });
  }

  return toApiOrder(updated);
}
