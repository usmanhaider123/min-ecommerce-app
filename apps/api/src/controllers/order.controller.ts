import { Request, Response, NextFunction } from "express";
import * as orderService from "../services/order.service";

export async function checkout(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await orderService.checkout(req.user!.userId, req.body);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}

export async function listOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await orderService.listOrders(req.user!.userId);
    res.json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}

export async function getOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const isAdmin = req.user!.role === "ADMIN";
    const result = await orderService.getOrder(req.params.id, req.user!.userId, isAdmin);
    res.json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await orderService.updateOrderStatus(req.params.id, req.body.status);
    res.json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}
