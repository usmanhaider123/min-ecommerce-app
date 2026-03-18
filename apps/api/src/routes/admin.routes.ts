import { Router } from "express";
import { authenticate, requireAdmin } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createProductSchema,
  updateProductSchema,
  updateOrderStatusSchema,
} from "@commerce/shared";
import * as productController from "../controllers/product.controller";
import * as orderController from "../controllers/order.controller";

const router = Router();

router.use(authenticate, requireAdmin);

router.post("/products", validate(createProductSchema), productController.createProduct);
router.patch("/products/:id", validate(updateProductSchema), productController.updateProduct);
router.patch(
  "/orders/:id/status",
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

export default router;
