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
  getPendingBargainingRequests,
  approveBargainingRequest,
  rejectBargainingRequest,
} from "../controllers/bargaining.controller";

import {
  authenticate,
  requireApproved,
  authorizeRoles,
} from "../middleware/auth.middleware";

const router = Router();

// Every admin endpoint requires an authenticated, approved admin.
router.use(authenticate, requireApproved, authorizeRoles("admin"));

// Registration management
router.get("/registrations/pending", getPendingRegistrations);
router.get("/registrations/history", getRegistrationHistory);
router.patch("/registrations/:id/approve", approveRegistration);
router.patch("/registrations/:id/reject", rejectRegistration);

// Approved employee management
router.get("/employees", getApprovedEmployees);
router.patch("/employees/:id/role", updateEmployeeRole);
router.patch("/employees/:id/status", updateEmployeeStatus);

// Bargaining price approvals
router.get("/bargaining/pending", getPendingBargainingRequests);
router.patch("/bargaining/:id/approve", approveBargainingRequest);
router.patch("/bargaining/:id/reject", rejectBargainingRequest);

export default router;
