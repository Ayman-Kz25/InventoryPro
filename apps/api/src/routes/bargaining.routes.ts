import { Router } from "express";

import {
  createBargainingRequest,
  getMyBargainingRequests,
} from "../controllers/bargaining.controller";

import { authenticate, requireApproved } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate, requireApproved);

router.get("/my", getMyBargainingRequests);
router.post("/", createBargainingRequest);

export default router;
