import { Router } from "express";
import {
  getStockMovements,
  createStockMovement,
} from "../controllers/stockMovement.controller";
import {
  authenticate,
  requireApproved,
  authorizeRoles,
} from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate, requireApproved, authorizeRoles("admin", "manager"));

router.get("/", getStockMovements);
router.post("/", createStockMovement);

export default router;
