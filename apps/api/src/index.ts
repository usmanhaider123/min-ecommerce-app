// ──────────────────────────────────────────────────────────────
// src/index.ts
// Application entry point.
//
// Boot sequence:
//  1. Validate env vars (fails fast if missing)
//  2. Create Express app with middleware
//  3. Mount route modules
//  4. Create HTTP server + attach Socket.IO
//  5. Start listening
// ──────────────────────────────────────────────────────────────

import express from "express";
import cors from "cors";
import { createServer } from "http";
import swaggerUi from "swagger-ui-express";

import { env } from "./config/env";
import { swaggerSpec } from "./swagger/config";
import { initSocketIO } from "./socket/io";

// Route modules
import authRoutes from "./routes/auth.routes";
import productRoutes from "./routes/product.routes";
import cartRoutes from "./routes/cart.routes";
import orderRoutes from "./routes/order.routes";
import adminRoutes from "./routes/admin.routes";

// ── 1. Create Express app ───────────────────────────────────
const app = express();

// ── 2. Global middleware ────────────────────────────────────
app.use(cors({
  origin: env.CORS_ORIGIN.split(","),
  credentials: true,
}));
app.use(express.json({ limit: "1mb" })); // parse JSON bodies, cap at 1MB

// ── 3. Health check + Swagger (before auth-gated routes) ────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ── 4. Mount routes ─────────────────────────────────────────
app.use("/auth", authRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/", orderRoutes);        // mounts /checkout, /orders, /orders/:id
app.use("/admin", adminRoutes);

// ── 6. Global error handler ─────────────────────────────────
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(err.status ?? 500).json({
    message: env.NODE_ENV === "production" ? "Internal server error" : err.message,
  });
});

// ── 7. Create HTTP server + Socket.IO ───────────────────────
const httpServer = createServer(app);
initSocketIO(httpServer);

// ── 8. Start ────────────────────────────────────────────────
httpServer.listen(env.PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════╗
  ║   🛒 Realtime Commerce API                  ║
  ║   http://localhost:${env.PORT}                    ║
  ║   Docs: http://localhost:${env.PORT}/api-docs     ║
  ║   Socket.IO: ws://localhost:${env.PORT}           ║
  ╚══════════════════════════════════════════════╝
  `);
});

export default app;
