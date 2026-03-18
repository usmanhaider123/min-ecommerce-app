import { Request, Response, NextFunction } from "express";
import * as productService from "../services/product.service";

export async function listProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await productService.listProducts(req.query as any);
    res.json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}

export async function getProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await productService.getProduct(req.params.id);
    res.json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await productService.createProduct(req.body);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await productService.updateProduct(req.params.id, req.body);
    res.json(result);
  } catch (err: any) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
}
