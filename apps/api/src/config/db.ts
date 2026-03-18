// ──────────────────────────────────────────────────────────────
// src/config/db.ts
// Singleton Prisma client. Using a global prevents creating
// multiple connections during hot-reload in development.
// ──────────────────────────────────────────────────────────────

import { PrismaClient } from "@prisma/client";

// Extend the global type so TypeScript knows about our cached client
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Reuse existing client in development (survives hot-reloads)
// or create a fresh one. In production there's no hot-reload
// so this just creates one client.
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
