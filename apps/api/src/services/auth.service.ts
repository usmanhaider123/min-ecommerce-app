// ──────────────────────────────────────────────────────────────
// src/services/auth.service.ts
// Handles user registration, login, and JWT generation.
// Business logic is isolated here — controllers only orchestrate
// HTTP concerns (parsing req, sending res).
// ──────────────────────────────────────────────────────────────

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/db";
import { env } from "../config/env";
import type { AuthPayload } from "../middleware/auth";
import type { RegisterInput, LoginInput } from "@commerce/shared";

/**
 * Generates a signed JWT containing user identity + role.
 * The payload is intentionally minimal to keep token size small.
 */
function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

/**
 * Register a new user account.
 * - Hashes password with bcrypt (cost factor 12)
 * - Returns the user profile + JWT
 * - Throws if email already exists
 */
export async function register(input: RegisterInput) {
  // Check for existing user first to give a clear error message
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existing) {
    throw Object.assign(new Error("Email already registered"), { status: 409 });
  }

  // Hash password — cost factor 12 balances security vs speed
  const hashedPassword = await bcrypt.hash(input.password, 12);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      password: hashedPassword,
    },
  });

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
    },
    token,
  };
}

/**
 * Authenticate an existing user by email + password.
 * Returns user profile + fresh JWT.
 * Throws a generic "Invalid credentials" for both wrong email
 * and wrong password to prevent user enumeration.
 */
export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  // Generic error prevents attackers from discovering which emails exist
  if (!user) {
    throw Object.assign(new Error("Invalid credentials"), { status: 401 });
  }

  const passwordValid = await bcrypt.compare(input.password, user.password);

  if (!passwordValid) {
    throw Object.assign(new Error("Invalid credentials"), { status: 401 });
  }

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
    },
    token,
  };
}
