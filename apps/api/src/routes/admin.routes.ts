import { Router } from "express";

import {
  getPendingRegistrations,
  approveRegistration,
  rejectRegistration,
} from "../controllers/admin.controller";

import {
  authenticate,
  requireApproved,
  authorizeRoles,
} from "../middleware/auth.middleware";

const router = Router();

// Every admin endpoint requires an authenticated, approved admin.
router.use(authenticate, requireApproved, authorizeRoles("admin"));

router.get("/registrations/pending", getPendingRegistrations);

router.patch("/registrations/:id/approve", approveRegistration);

router.patch("/registrations/:id/reject", rejectRegistration);

export default router;
