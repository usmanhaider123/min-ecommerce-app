// ──────────────────────────────────────────────────────────────
// src/middleware/validate.ts
// Generic Zod validation middleware factory.
//
// Usage:
//   router.post("/register", validate(registerSchema), controller)
//
// On invalid input, returns 400 with field-level error messages
// matching the ApiError shape from @commerce/shared.
// ──────────────────────────────────────────────────────────────

import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

/**
 * Creates an Express middleware that validates req.body against
 * the given Zod schema. If validation passes, the parsed
 * (and coerced) data replaces req.body so downstream handlers
 * always receive clean, typed data.
 */
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // .parse() throws ZodError on failure, returns parsed data on success
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        // Transform Zod's error format into our consistent ApiError shape
        const fieldErrors: Record<string, string[]> = {};
        for (const issue of err.issues) {
          const field = issue.path.join(".");
          if (!fieldErrors[field]) fieldErrors[field] = [];
          fieldErrors[field].push(issue.message);
        }

        res.status(400).json({
          message: "Validation failed",
          errors: fieldErrors,
        });
        return;
      }
      next(err);
    }
  };
}

/**
 * Validates query parameters instead of the request body.
 * Useful for GET endpoints with filters/pagination.
 */
export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.query = schema.parse(req.query) as any;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const fieldErrors: Record<string, string[]> = {};
        for (const issue of err.issues) {
          const field = issue.path.join(".");
          if (!fieldErrors[field]) fieldErrors[field] = [];
          fieldErrors[field].push(issue.message);
        }
        res.status(400).json({ message: "Invalid query parameters", errors: fieldErrors });
        return;
      }
      next(err);
    }
  };
}
