import { Router } from "express";
import {
  getSales,
  getSaleById,
  createSale,
} from "../controllers/sales.controller";

const router = Router();

router.get("/", getSales);
router.get("/:id", getSaleById);
router.post("/", createSale);

export default router;
