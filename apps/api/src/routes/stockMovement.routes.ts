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

router.use(authenticate, requireApproved);

// All approved employees can view stock movement history.
router.get("/", getStockMovements);

// Only admins and managers can record manual stock movements.
router.post("/", authorizeRoles("admin", "manager"), createStockMovement);

export default router;
