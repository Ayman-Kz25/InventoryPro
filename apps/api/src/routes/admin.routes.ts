import { Router } from "express";

import {
  getPendingRegistrations,
  approveRegistration,
  rejectRegistration,
  getRegistrationHistory,
  getApprovedEmployees,
  updateEmployeeRole,
  updateEmployeeStatus,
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

router.get("/registrations/history", getRegistrationHistory);

router.patch("/registrations/:id/approve", approveRegistration);

router.patch("/registrations/:id/reject", rejectRegistration);

// Approved employee management
router.get("/employees", getApprovedEmployees);

router.patch("/employees/:id/role", updateEmployeeRole);

router.patch("/employees/:id/status", updateEmployeeStatus);

export default router;
