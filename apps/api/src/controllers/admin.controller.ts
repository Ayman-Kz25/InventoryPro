import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

import User from "../models/User";
import Notification from "../models/Notification";
import type { UserRole } from "../models/User";

export async function getPendingRegistrations(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const users = await User.find({
      approvalStatus: "pending",
      isActive: true,
      role: { $ne: "admin" },
    })
      .select("name username role requestedRole approvalStatus createdAt")
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      data: {
        registrations: users,
        count: users.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function approveRegistration(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const { id } = req.params;
  const { role } = req.body ?? {};

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      message: "Invalid employee ID.",
    });
    return;
  }

  if (role !== "manager" && role !== "salesman") {
    res.status(400).json({
      success: false,
      message: "Please assign either Manager or Salesman role.",
    });
    return;
  }

  try {
    const employee = await User.findOneAndUpdate(
      {
        _id: id,
        approvalStatus: "pending",
        isActive: true,
        role: { $ne: "admin" },
      },
      {
        $set: {
          role: role as UserRole,
          approvalStatus: "approved",
          approvedBy: req.authUser!.id,
          approvedAt: new Date(),
          reviewedBy: req.authUser!.id,
          reviewedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("name username role requestedRole approvalStatus");

    if (!employee) {
      res.status(404).json({
        success: false,
        message: "Pending employee registration not found.",
      });
      return;
    }

    await Notification.create({
      recipientUserId: employee._id,
      type: "employee_approved",
      title: "Registration approved",
      message: `Your registration has been approved. Your assigned role is ${role}. You can now access InventoryPro.`,
      relatedUserId: employee._id,
    });

    res.status(200).json({
      success: true,
      message: "Employee approved successfully.",
      data: {
        employee,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function rejectRegistration(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      message: "Invalid employee ID.",
    });
    return;
  }

  try {
    const employee = await User.findOneAndUpdate(
      {
        _id: id,
        approvalStatus: "pending",
        isActive: true,
        role: { $ne: "admin" },
      },
      {
        $set: {
          approvalStatus: "rejected",
          approvedBy: null,
          approvedAt: null,
          reviewedBy: req.authUser!.id,
          reviewedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("name username role requestedRole approvalStatus");

    if (!employee) {
      res.status(404).json({
        success: false,
        message: "Pending employee registration not found.",
      });
      return;
    }

    await Notification.create({
      recipientUserId: employee._id,
      type: "employee_rejected",
      title: "Registration rejected",
      message:
        "Your registration request was rejected. Please contact the admin for more information.",
      relatedUserId: employee._id,
    });

    res.status(200).json({
      success: true,
      message: "Employee registration rejected.",
      data: {
        employee,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getRegistrationHistory(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const status = req.query.status as string | undefined;
    const search = (req.query.search as string | undefined)?.trim();

    const allowedStatuses = ["pending", "approved", "rejected"];

    if (status && status !== "all" && !allowedStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid registration status.",
      });
      return;
    }

    const filter: Record<string, unknown> = {
      role: { $ne: "admin" },
    };

    if (status && status !== "all") {
      filter.approvalStatus = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { username: { $regex: search, $options: "i" } },
      ];
    }

    const registrations = await User.find(filter)
      .select(
        "name username role requestedRole approvalStatus createdAt approvedBy approvedAt reviewedBy reviewedAt",
      )
      .populate("reviewedBy", "name username")
      .populate("approvedBy", "name username")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        registrations,
        count: registrations.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getApprovedEmployees(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const search = (req.query.search as string | undefined)?.trim();
    const role = req.query.role as string | undefined;
    const status = req.query.status as string | undefined;

    if (role && role !== "all" && role !== "manager" && role !== "salesman") {
      res.status(400).json({
        success: false,
        message: "Invalid employee role.",
      });
      return;
    }

    if (
      status &&
      status !== "all" &&
      status !== "active" &&
      status !== "inactive"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid employee status.",
      });
      return;
    }

    const filter: Record<string, unknown> = {
      approvalStatus: "approved",
      role: { $in: ["manager", "salesman"] },
    };

    if (role && role !== "all") {
      filter.role = role;
    }

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    }

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { username: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const employees = await User.find(filter)
      .select("name username role approvalStatus isActive createdAt")
      .sort({ name: 1 })
      .limit(200)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        employees,
        count: employees.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateEmployeeRole(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const { id } = req.params;
  const { role } = req.body ?? {};

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      message: "Invalid employee ID.",
    });
    return;
  }

  if (role !== "manager" && role !== "salesman") {
    res.status(400).json({
      success: false,
      message: "Role must be either manager or salesman.",
    });
    return;
  }

  if (id === String(req.authUser!.id)) {
    res.status(400).json({
      success: false,
      message: "You cannot change your own role.",
    });
    return;
  }

  try {
    const employee = await User.findOneAndUpdate(
      {
        _id: id,
        approvalStatus: "approved",
        role: { $in: ["manager", "salesman"] },
      },
      {
        $set: { role: role as UserRole },
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("name username role approvalStatus isActive");

    if (!employee) {
      res.status(404).json({
        success: false,
        message: "Approved employee not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Employee role updated successfully.",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateEmployeeStatus(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const { id } = req.params;
  const { isActive } = req.body ?? {};

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      message: "Invalid employee ID.",
    });
    return;
  }

  if (typeof isActive !== "boolean") {
    res.status(400).json({
      success: false,
      message: "isActive must be true or false.",
    });
    return;
  }

  if (id === String(req.authUser!.id)) {
    res.status(400).json({
      success: false,
      message: "You cannot change your own account status.",
    });
    return;
  }

  try {
    const employee = await User.findOneAndUpdate(
      {
        _id: id,
        approvalStatus: "approved",
        role: { $in: ["manager", "salesman"] },
      },
      {
        $set: { isActive },
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("name username role approvalStatus isActive");

    if (!employee) {
      res.status(404).json({
        success: false,
        message: "Approved employee not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: isActive
        ? "Employee account activated successfully."
        : "Employee account deactivated successfully.",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
}
