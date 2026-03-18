// ──────────────────────────────────────────────────────────────
// src/controllers/auth.controller.ts
// Thin controller layer — handles HTTP concerns only.
// All business logic lives in the corresponding service.
// ──────────────────────────────────────────────────────────────

import { Request, Response, NextFunction } from "express";
import * as authService from "../services/auth.service";

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (err: any) {
    // If the service threw with a .status, use it; otherwise 500
    res.status(err.status ?? 500).json({ message: err.message });
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}
