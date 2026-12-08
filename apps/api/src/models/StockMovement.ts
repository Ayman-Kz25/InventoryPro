import mongoose, { Document, Schema } from "mongoose";

export type StockMovementType = "addition" | "sale" | "adjustment" | "return";

export interface IStockMovement extends Document {
  productId: number;
  variantId: number;
  productName: string;
  size: string;
  color: string;
  type: StockMovementType;
  quantityChange: number;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  createdAt: Date;
  updatedAt: Date;
}

const StockMovementSchema = new Schema<IStockMovement>(
  {
    productId: { type: Number, required: true, index: true },
    variantId: { type: Number, required: true },
    productName: { type: String, required: true, trim: true },
    size: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    type: {
      type: String,
      required: true,
      enum: ["addition", "sale", "adjustment", "return"],
    },
    quantityChange: { type: Number, required: true },
    previousQuantity: { type: Number, required: true, min: 0 },
    newQuantity: { type: Number, required: true, min: 0 },
    reason: { type: String, default: "", trim: true },
  },
  { timestamps: true },
);

StockMovementSchema.index({ createdAt: -1 });

export default mongoose.model<IStockMovement>(
  "StockMovement",
  StockMovementSchema,
);
