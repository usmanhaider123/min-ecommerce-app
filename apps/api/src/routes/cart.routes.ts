import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { addCartItemSchema, updateCartItemSchema } from "@commerce/shared";
import * as cartController from "../controllers/cart.controller";

const router = Router();

router.use(authenticate);

router.get("/", cartController.getCart);
router.post("/items", validate(addCartItemSchema), cartController.addItem);
router.patch("/items/:itemId", validate(updateCartItemSchema), cartController.updateItem);
router.delete("/items/:itemId", cartController.removeItem);

export default router;
