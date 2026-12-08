import { Request, Response } from "express";
import Product from "../models/Product";

export async function getProducts(_req: Request, res: Response) {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: products });
  } catch {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch products." });
  }
}

export async function getProductById(req: Request, res: Response) {
  try {
    const product = await Product.findOne({ id: Number(req.params.id) });

    if (!product) {
      res.status(404).json({ success: false, message: "Product not found." });
      return;
    }

    res.status(200).json({ success: true, data: product });
  } catch {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch product." });
  }
}

export async function createProduct(req: Request, res: Response) {
  try {
    const { name, category, price, variants } = req.body;

    if (
      !name?.trim() ||
      !category ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Array.isArray(variants) ||
      variants.length === 0
    ) {
      res
        .status(400)
        .json({ success: false, message: "Invalid product details." });
      return;
    }

    const product = await Product.create({
      id: Date.now(),
      name: name.trim(),
      category,
      price,
      variants: variants.map((variant: any) => ({
        ...variant,
        id: Number.isInteger(variant.id)
          ? variant.id
          : Date.now() + Math.floor(Math.random() * 100000),
      })),
    });

    res.status(201).json({ success: true, data: product });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to create product.",
    });
  }
}

export async function updateProduct(req: Request, res: Response) {
  try {
    const { name, category, price, variants } = req.body;

    const product = await Product.findOneAndUpdate(
      { id: Number(req.params.id) },
      { name, category, price, variants },
      { new: true, runValidators: true },
    );

    if (!product) {
      res.status(404).json({ success: false, message: "Product not found." });
      return;
    }

    res.status(200).json({ success: true, data: product });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update product.",
    });
  }
}

export async function deleteProduct(req: Request, res: Response) {
  try {
    const product = await Product.findOneAndDelete({
      id: Number(req.params.id),
    });

    if (!product) {
      res.status(404).json({ success: false, message: "Product not found." });
      return;
    }

    res
      .status(200)
      .json({ success: true, message: "Product deleted successfully." });
  } catch {
    res
      .status(500)
      .json({ success: false, message: "Failed to delete product." });
  }
}
