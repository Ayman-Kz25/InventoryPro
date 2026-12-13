import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

import Product from "../models/Product";
import BargainingRequest from "../models/BargainingRequest";

export async function createBargainingRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { productId, variantId, quantity, requestedUnitPrice, reason } =
      req.body ?? {};

    if (
      !Number.isInteger(productId) ||
      !Number.isInteger(variantId) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      typeof requestedUnitPrice !== "number" ||
      !Number.isFinite(requestedUnitPrice) ||
      requestedUnitPrice <= 0 ||
      typeof reason !== "string" ||
      !reason.trim()
    ) {
      res.status(400).json({
        success: false,
        message:
          "Please provide valid product, variant, quantity, price, and reason.",
      });
      return;
    }

    if (reason.trim().length > 300) {
      res.status(400).json({
        success: false,
        message: "The bargaining reason cannot exceed 300 characters.",
      });
      return;
    }

    const product = await Product.findOne({ id: productId });

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found.",
      });
      return;
    }

    const variant = product.variants.find((item) => item.id === variantId);

    if (!variant) {
      res.status(404).json({
        success: false,
        message: "Product variant not found.",
      });
      return;
    }

    if (variant.quantity < quantity) {
      res.status(400).json({
        success: false,
        message: "There is not enough stock for this quantity.",
      });
      return;
    }

    if (requestedUnitPrice >= product.price) {
      res.status(400).json({
        success: false,
        message: "The requested price must be lower than the regular price.",
      });
      return;
    }

    const bargainingRequest = await BargainingRequest.create({
      productId,
      variantId,
      productName: product.name,
      size: variant.size,
      color: variant.color,
      quantity,
      originalUnitPrice: product.price,
      requestedUnitPrice,
      reason: reason.trim(),
      requestedBy: req.authUser!.id,
    });

    res.status(201).json({
      success: true,
      message: "Bargaining request submitted for admin approval.",
      data: {
        request: bargainingRequest,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyBargainingRequests(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const requests = await BargainingRequest.find({
      requestedBy: req.authUser!.id,
    })
      .populate("reviewedBy", "name username")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        requests,
        count: requests.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getPendingBargainingRequests(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const requests = await BargainingRequest.find({
      status: "pending",
      usedAt: null,
    })
      .populate("requestedBy", "name username role")
      .sort({ createdAt: 1 })
      .limit(200)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        requests,
        count: requests.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function approveBargainingRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      message: "Invalid bargaining request ID.",
    });
    return;
  }

  try {
    const request = await BargainingRequest.findOneAndUpdate(
      {
        _id: id,
        status: "pending",
        usedAt: null,
      },
      {
        $set: {
          status: "approved",
          reviewedBy: req.authUser!.id,
          reviewedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("requestedBy", "name username role");

    if (!request) {
      res.status(404).json({
        success: false,
        message: "Pending bargaining request not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Bargaining request approved.",
      data: {
        request,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function rejectBargainingRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const { id } = req.params;
  const { rejectionReason } = req.body ?? {};

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      message: "Invalid bargaining request ID.",
    });
    return;
  }

  if (
    rejectionReason !== undefined &&
    (typeof rejectionReason !== "string" || rejectionReason.trim().length > 300)
  ) {
    res.status(400).json({
      success: false,
      message: "Rejection reason must be 300 characters or fewer.",
    });
    return;
  }

  try {
    const request = await BargainingRequest.findOneAndUpdate(
      {
        _id: id,
        status: "pending",
        usedAt: null,
      },
      {
        $set: {
          status: "rejected",
          reviewedBy: req.authUser!.id,
          reviewedAt: new Date(),
          rejectionReason: rejectionReason?.trim() || "",
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("requestedBy", "name username role");

    if (!request) {
      res.status(404).json({
        success: false,
        message: "Pending bargaining request not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Bargaining request rejected.",
      data: {
        request,
      },
    });
  } catch (error) {
    next(error);
  }
}
