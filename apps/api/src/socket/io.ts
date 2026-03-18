// ──────────────────────────────────────────────────────────────
// src/socket/io.ts
// Socket.IO server initialisation and connection handling.
//
// Room strategy:
//   user:{userId}   — personal room, joined on connect (via JWT)
//   order:{orderId} — joined when client wants to track a specific order
//
// Events emitted by the server (from order.service.ts):
//   order.created         → to user room
//   order.status_updated  → to order room + user room
//
// Events listened from clients:
//   order.join   → client wants to watch an order
//   order.leave  → client stops watching
// ──────────────────────────────────────────────────────────────

import { Server as HTTPServer } from "http";
import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { SOCKET_EVENTS } from "@commerce/shared";
import type { AuthPayload } from "../middleware/auth";

let io: Server | null = null;

/**
 * Initialise Socket.IO on the existing HTTP server.
 * Called once from index.ts after the Express app is created.
 */
export function initSocketIO(httpServer: HTTPServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN.split(","), // support multiple origins
      credentials: true,
    },
    // Ping every 25s, timeout after 60s of no response
    pingInterval: 25_000,
    pingTimeout: 60_000,
  });

  // ── Authentication middleware ─────────────────────────────
  // Verify JWT before allowing a socket connection.
  // The client sends the token via auth.token in the handshake.
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as AuthPayload;
      // Attach user data to the socket for later use
      (socket as any).user = decoded;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  // ── Connection handler ────────────────────────────────────
  io.on("connection", (socket: Socket) => {
    const user = (socket as any).user as AuthPayload;

    console.log(`🔌 Socket connected: ${user.email} (${socket.id})`);

    // Auto-join the user's personal room so they receive
    // order.created events for their own orders
    socket.join(`user:${user.userId}`);

    // ── Join an order-specific room for live tracking ──────
    socket.on(SOCKET_EVENTS.JOIN_ORDER_ROOM, (orderId: string) => {
      console.log(`  → ${user.email} watching order ${orderId}`);
      socket.join(`order:${orderId}`);
    });

    // ── Leave an order room ────────────────────────────────
    socket.on(SOCKET_EVENTS.LEAVE_ORDER_ROOM, (orderId: string) => {
      console.log(`  ← ${user.email} stopped watching order ${orderId}`);
      socket.leave(`order:${orderId}`);
    });

    socket.on("disconnect", (reason) => {
      console.log(`🔌 Socket disconnected: ${user.email} (${reason})`);
    });
  });

  return io;
}

/**
 * Get the Socket.IO server instance.
 * Returns null if initSocketIO hasn't been called yet.
 * Used by services to emit events.
 */
export function getSocketIO(): Server | null {
  return io;
}
