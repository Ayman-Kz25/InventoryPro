import { Router } from "express";
import {
  getSales,
  getSaleById,
  createSale,
} from "../controllers/sales.controller";
import {
  createBargainingRequest,
  getMyBargainingRequests,
} from "../controllers/bargaining.controller";
import { authenticate, requireApproved } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate, requireApproved);

// Bargaining requests
router.post("/bargaining-requests", createBargainingRequest);
router.get("/bargaining-requests", getMyBargainingRequests);

// Sales
router.get("/", getSales);
router.get("/:id", getSaleById);
router.post("/", createSale);

export default router;
