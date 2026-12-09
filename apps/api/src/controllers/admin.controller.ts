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
