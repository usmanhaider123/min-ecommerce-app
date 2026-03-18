import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { checkoutSchema } from "@commerce/shared";
import * as orderController from "../controllers/order.controller";

const router = Router();

router.use(authenticate);

router.post("/checkout", validate(checkoutSchema), orderController.checkout);
router.get("/orders", orderController.listOrders);
router.get("/orders/:id", orderController.getOrder);

export default router;
