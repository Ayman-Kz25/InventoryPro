import { Router } from "express";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller";
import {
  authenticate,
  requireApproved,
  authorizeRoles,
} from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate, requireApproved);

router.get("/", getProducts);
router.get("/:id", getProductById);

router.post("/", authorizeRoles("admin", "manager"), createProduct);
router.put("/:id", authorizeRoles("admin", "manager"), updateProduct);
router.delete("/:id", authorizeRoles("admin"), deleteProduct);

export default router;
