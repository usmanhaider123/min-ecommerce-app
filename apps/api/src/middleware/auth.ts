// ──────────────────────────────────────────────────────────────
// src/middleware/auth.ts
// JWT authentication and role-based authorisation middleware.
//
// Usage in routes:
//   router.get("/cart", authenticate, controller)          → any logged-in user
//   router.post("/admin/products", authenticate, requireAdmin, controller) → admin only
// ──────────────────────────────────────────────────────────────

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

// ── Extend Express Request type to carry authenticated user data ──
export interface AuthPayload {
  userId: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

/**
 * authenticate — verifies the JWT from the Authorization header.
 *
 * Expected header format: "Bearer <token>"
 * On success, attaches decoded payload to req.user.
 * On failure, returns 401 Unauthorized.
 */
export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // 1. Extract the token from the Authorization header
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const token = header.slice(7); // strip "Bearer "

  try {
    // 2. Verify the token's signature and expiration
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthPayload;

    // 3. Attach the decoded payload so downstream handlers can use it
    req.user = decoded;

    next();
  } catch {
    // Token expired, malformed, or signature mismatch
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

/**
 * requireAdmin — gate that only lets ADMIN users through.
 * Must be placed AFTER authenticate in the middleware chain.
 */
export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (req.user?.role !== "ADMIN") {
    res.status(403).json({ message: "Admin access required" });
    return;
  }
  next();
}
