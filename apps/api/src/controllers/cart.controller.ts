import { Request, Response, NextFunction } from "express";
import * as cartService from "../services/cart.service";

export async function getCart(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await cartService.getCart(req.user!.userId);
    res.json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}

export async function addItem(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await cartService.addItem(req.user!.userId, req.body);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}

export async function updateItem(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await cartService.updateItem(
      req.user!.userId,
      req.params.itemId,
      req.body
    );
    res.json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}

export async function removeItem(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await cartService.removeItem(req.user!.userId, req.params.itemId);
    res.json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}
