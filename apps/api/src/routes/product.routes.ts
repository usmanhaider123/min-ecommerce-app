import { Router } from "express";
import { validateQuery } from "../middleware/validate";
import { productQuerySchema } from "@commerce/shared";
import * as productController from "../controllers/product.controller";

const router = Router();

router.get("/", validateQuery(productQuerySchema), productController.listProducts);
router.get("/:id", productController.getProduct);

export default router;
