import { Request, Response } from "express";
import mongoose from "mongoose";

import Product from "../models/Product";
import Sale from "../models/Sale";
import StockMovement from "../models/StockMovement";
import BargainingRequest from "../models/BargainingRequest";

type CartItem = {
  productId: number;
  variantId: number;
  quantity: number;
  bargainingRequestId?: string;
};

type StockChange = {
  productId: number;
  variantId: number;
  quantity: number;
};

export async function getSales(req: Request, res: Response) {
  try {
    const filter =
      req.authUser?.role === "salesman" ? { createdBy: req.authUser.id } : {};

    const sales = await Sale.find(filter).sort({ createdAt: -1 }).limit(200);

    res.status(200).json({
      success: true,
      count: sales.length,
      data: sales,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to fetch sales.",
    });
  }
}

export async function getSaleById(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid sale ID.",
      });
      return;
    }

    const filter =
      req.authUser?.role === "salesman"
        ? { id, createdBy: req.authUser.id }
        : { id };

    const sale = await Sale.findOne(filter);

    if (!sale) {
      res.status(404).json({
        success: false,
        message: "Sale not found.",
      });
      return;
    }

    res.status(200).json({ success: true, data: sale });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to fetch sale.",
    });
  }
}

export async function createSale(req: Request, res: Response) {
  const stockChanges: StockChange[] = [];
  const reservedRequestIds: string[] = [];

  let createdSaleId: number | null = null;
  let reservationSaleId: number | null = null;
  let movementIds: unknown[] = [];

  try {
    if (!req.authUser) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const rawItems = req.body.items;

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      res.status(400).json({
        success: false,
        message: "A sale must contain at least one item.",
      });
      return;
    }

    // Validate and combine duplicate cart entries.
    const quantities = new Map<string, CartItem>();

    for (const item of rawItems) {
      if (
        !item ||
        !Number.isInteger(item.productId) ||
        !Number.isInteger(item.variantId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        (item.bargainingRequestId !== undefined &&
          (typeof item.bargainingRequestId !== "string" ||
            !mongoose.isValidObjectId(item.bargainingRequestId)))
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid sale item details.",
        });
        return;
      }

      const key = `${item.productId}:${item.variantId}`;
      const existing = quantities.get(key);

      if (existing) {
        if (existing.bargainingRequestId !== item.bargainingRequestId) {
          res.status(400).json({
            success: false,
            message:
              "A product variant cannot use multiple bargaining requests in one sale.",
          });
          return;
        }

        existing.quantity += item.quantity;
      } else {
        quantities.set(key, {
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          bargainingRequestId: item.bargainingRequestId,
        });
      }
    }

    const cartItems = Array.from(quantities.values());

    // One bargaining approval cannot be attached to multiple cart lines.
    const requestIds = cartItems
      .map((item) => item.bargainingRequestId)
      .filter((id): id is string => Boolean(id));

    if (new Set(requestIds).size !== requestIds.length) {
      res.status(400).json({
        success: false,
        message: "Each bargaining approval can only be used once per sale.",
      });
      return;
    }

    const saleItems = [];
    let total = 0;

    // Verify products, stock, and approved bargaining requests.
    for (const item of cartItems) {
      const product = await Product.findOne({ id: item.productId });

      if (!product) {
        res.status(404).json({
          success: false,
          message: `Product ${item.productId} not found.`,
        });
        return;
      }

      const variant = product.variants.find(
        (entry) => entry.id === item.variantId,
      );

      if (!variant) {
        res.status(404).json({
          success: false,
          message: `Variant ${item.variantId} not found.`,
        });
        return;
      }

      if (variant.quantity < item.quantity) {
        res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name} (${variant.size}, ${variant.color}).`,
          availableQuantity: variant.quantity,
          requestedQuantity: item.quantity,
        });
        return;
      }

      let unitPrice = product.price;
      let bargaining:
        | {
            requestId: mongoose.Types.ObjectId;
            requestedBy: mongoose.Types.ObjectId;
            approvedBy: mongoose.Types.ObjectId;
            reason: string;
          }
        | undefined;

      if (item.bargainingRequestId) {
        const request = await BargainingRequest.findOne({
          _id: item.bargainingRequestId,
          productId: product.id,
          variantId: variant.id,
          quantity: item.quantity,
          requestedBy: req.authUser.id,
          status: "approved",
          usedAt: null,
        });

        if (!request) {
          res.status(400).json({
            success: false,
            message:
              "Bargaining approval is invalid, already used, or does not match this sale.",
          });
          return;
        }

        if (
          request.originalUnitPrice !== product.price ||
          request.requestedUnitPrice >= product.price ||
          !request.reviewedBy
        ) {
          res.status(400).json({
            success: false,
            message:
              "The approved bargaining price is no longer valid. Please request approval again.",
          });
          return;
        }

        unitPrice = request.requestedUnitPrice;

        bargaining = {
          requestId: request._id,
          requestedBy: request.requestedBy,
          approvedBy: request.reviewedBy,
          reason: request.reason,
        };
      }

      const subtotal = unitPrice * item.quantity;
      total += subtotal;

      saleItems.push({
        id: Date.now() + saleItems.length,
        productId: product.id,
        variantId: variant.id,
        productName: product.name,
        size: variant.size,
        color: variant.color,
        quantity: item.quantity,
        unitPrice,
        ...(bargaining
          ? {
              originalUnitPrice: product.price,
              bargaining,
            }
          : {}),
        subtotal,
      });
    }

    const saleId = Date.now();
    reservationSaleId = saleId;

    const invoiceNumber = `INV-${saleId}`;

    // Atomically reserve every approved request for this sale.
    for (const requestId of requestIds) {
      const reserved = await BargainingRequest.findOneAndUpdate(
        {
          _id: requestId,
          status: "approved",
          usedAt: null,
          requestedBy: req.authUser.id,
        },
        {
          $set: {
            usedAt: new Date(),
            saleId,
          },
        },
        { new: true },
      );

      if (!reserved) {
        throw new Error(
          "A bargaining approval was used or changed before checkout. Please refresh and try again.",
        );
      }

      reservedRequestIds.push(requestId);
    }

    // Deduct stock with a quantity condition to prevent negative stock.
    for (const item of cartItems) {
      const product = await Product.findOneAndUpdate(
        {
          id: item.productId,
          variants: {
            $elemMatch: {
              id: item.variantId,
              quantity: { $gte: item.quantity },
            },
          },
        },
        {
          $inc: {
            "variants.$.quantity": -item.quantity,
          },
        },
        { new: false },
      );

      if (!product) {
        throw new Error(
          "Stock changed before the sale could be completed. Please refresh and try again.",
        );
      }

      stockChanges.push(item);
    }

    const sale = await Sale.create({
      id: saleId,
      invoiceNumber,
      items: saleItems,
      total,
      createdBy: req.authUser.id,
    });

    createdSaleId = saleId;

    const movements = saleItems.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      productName: item.productName,
      size: item.size,
      color: item.color,
      type: "sale",
      quantityChange: -item.quantity,
      previousQuantity: 0,
      newQuantity: 0,
      reason: `Sale ${invoiceNumber}`,
    }));

    // Record actual before and after stock quantities.
    for (let i = 0; i < movements.length; i++) {
      const item = saleItems[i];
      const product = await Product.findOne({ id: item.productId });
      const variant = product?.variants.find(
        (entry) => entry.id === item.variantId,
      );

      if (!variant) {
        throw new Error("Could not verify stock movement quantities.");
      }

      movements[i].previousQuantity = variant.quantity + item.quantity;
      movements[i].newQuantity = variant.quantity;
    }

    const savedMovements = await StockMovement.insertMany(movements);
    movementIds = savedMovements.map((movement) => movement._id);

    res.status(201).json({
      success: true,
      message: "Sale recorded successfully.",
      data: sale,
    });
  } catch (error: unknown) {
    // Remove any partial sale records and stock movements.
    if (movementIds.length > 0) {
      await StockMovement.deleteMany({ _id: { $in: movementIds } });
    }

    if (createdSaleId !== null) {
      await Sale.deleteOne({ id: createdSaleId });
    }

    // Restore stock if checkout failed.
    for (const change of stockChanges.reverse()) {
      await Product.updateOne(
        {
          id: change.productId,
          "variants.id": change.variantId,
        },
        {
          $inc: {
            "variants.$.quantity": change.quantity,
          },
        },
      );
    }

    // Release reserved bargaining approvals if the sale failed.
    if (reservedRequestIds.length > 0) {
      await BargainingRequest.updateMany(
        {
          _id: { $in: reservedRequestIds },
          saleId: reservationSaleId ?? -1,
        },
        {
          $set: {
            usedAt: null,
            saleId: null,
          },
        },
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to record sale.";

    res.status(400).json({
      success: false,
      message,
    });
  }
}
