import { Request, Response } from "express";
import Product from "../models/Product";
import StockMovement, { StockMovementType } from "../models/StockMovement";

const movementTypes: StockMovementType[] = [
  "addition",
  "sale",
  "adjustment",
  "return",
];

export async function getStockMovements(req: Request, res: Response) {
  try {
    const filter: Record<string, unknown> = {};

    if (req.query.productId !== undefined) {
      const productId = Number(req.query.productId);

      if (!Number.isInteger(productId)) {
        res.status(400).json({
          success: false,
          message: "Invalid product ID.",
        });
        return;
      }

      filter.productId = productId;
    }

    if (req.query.variantId !== undefined) {
      const variantId = Number(req.query.variantId);

      if (!Number.isInteger(variantId)) {
        res.status(400).json({
          success: false,
          message: "Invalid variant ID.",
        });
        return;
      }

      filter.variantId = variantId;
    }

    if (req.query.type !== undefined) {
      const type = String(req.query.type);

      if (!movementTypes.includes(type as StockMovementType)) {
        res.status(400).json({
          success: false,
          message: "Invalid movement type.",
        });
        return;
      }

      filter.type = type;
    }

    const movements = await StockMovement.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: movements.length,
      data: movements,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to fetch stock movements.",
    });
  }
}

export async function createStockMovement(req: Request, res: Response) {
  try {
    const {
      productId,
      variantId,
      type,
      quantityChange,
      reason = "",
    } = req.body;

    if (
      !Number.isInteger(productId) ||
      !Number.isInteger(variantId) ||
      !movementTypes.includes(type) ||
      !Number.isInteger(quantityChange) ||
      quantityChange === 0 ||
      typeof reason !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid stock movement details.",
      });
      return;
    }

    if ((type === "addition" || type === "return") && quantityChange < 0) {
      res.status(400).json({
        success: false,
        message: `${type} movements must increase stock.`,
      });
      return;
    }

    if (type === "sale" && quantityChange > 0) {
      res.status(400).json({
        success: false,
        message: "Sale movements must decrease stock.",
      });
      return;
    }

    const product = await Product.findOneAndUpdate(
      {
        id: productId,
        variants: {
          $elemMatch: {
            id: variantId,
            ...(quantityChange < 0
              ? { quantity: { $gte: Math.abs(quantityChange) } }
              : {}),
          },
        },
      },
      {
        $inc: {
          "variants.$.quantity": quantityChange,
        },
      },
      {
        new: false,
        runValidators: true,
      },
    );

    if (!product) {
      const existingProduct = await Product.findOne({ id: productId });

      if (!existingProduct) {
        res.status(404).json({
          success: false,
          message: "Product not found.",
        });
        return;
      }

      const existingVariant = existingProduct.variants.find(
        (variant) => variant.id === variantId,
      );

      if (!existingVariant) {
        res.status(404).json({
          success: false,
          message: "Product variant not found.",
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: "Insufficient stock for this movement.",
        availableQuantity: existingVariant.quantity,
      });
      return;
    }

    const variant = product.variants.find((item) => item.id === variantId);

    if (!variant) {
      res.status(500).json({
        success: false,
        message: "Could not retrieve the updated variant.",
      });
      return;
    }

    const previousQuantity = variant.quantity;
    const newQuantity = previousQuantity + quantityChange;

    let movement;

    try {
      movement = await StockMovement.create({
        productId,
        variantId,
        productName: product.name,
        size: variant.size,
        color: variant.color,
        type,
        quantityChange,
        previousQuantity,
        newQuantity,
        reason: reason.trim(),
      });
    } catch (error) {
      // Restore stock if saving the movement record fails.
      await Product.updateOne(
        { id: productId, "variants.id": variantId },
        { $inc: { "variants.$.quantity": -quantityChange } },
      );

      throw error;
    }

    res.status(201).json({
      success: true,
      message: "Stock movement recorded successfully.",
      data: movement,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to record stock movement.",
    });
  }
}
