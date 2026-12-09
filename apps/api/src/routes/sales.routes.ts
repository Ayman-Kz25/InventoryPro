import { Router } from "express";
import {
  getSales,
  getSaleById,
  createSale,
} from "../controllers/sales.controller";
import { authenticate, requireApproved } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate, requireApproved);

router.get("/", getSales);
router.get("/:id", getSaleById);
router.post("/", createSale);

export default router;
