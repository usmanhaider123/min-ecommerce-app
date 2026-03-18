// ──────────────────────────────────────────────────────────────
// src/config/env.ts
// Centralises all environment variable access behind typed
// constants. Fails fast at startup if anything is missing.
// ──────────────────────────────────────────────────────────────

import { z } from "zod";
import path from "path";

// Load .env from the package root (works regardless of cwd)
try {
  process.loadEnvFile(path.resolve(__dirname, "../../.env"));
} catch {
  // .env may not exist in production — that's fine
}

// Define the shape of our environment variables with Zod.
// .default() provides sensible dev defaults; production
// deployments should always set these explicitly.
const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be >= 16 chars"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

// Parse process.env — throws a descriptive error if validation
// fails, preventing the server from starting with bad config.
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
