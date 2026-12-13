import mongoose, { Document, Schema } from "mongoose";

export type BargainingStatus = "pending" | "approved" | "rejected";

export interface IBargainingRequest extends Document {
  productId: number;
  variantId: number;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  originalUnitPrice: number;
  requestedUnitPrice: number;
  reason: string;
  status: BargainingStatus;
  requestedBy: mongoose.Types.ObjectId;
  reviewedBy?: mongoose.Types.ObjectId | null;
  reviewedAt?: Date | null;
  rejectionReason?: string;
  saleId?: number | null;
  usedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const BargainingRequestSchema = new Schema<IBargainingRequest>(
  {
    productId: {
      type: Number,
      required: true,
      index: true,
    },
    variantId: {
      type: Number,
      required: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: String,
      required: true,
    },
    color: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    originalUnitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    requestedUnitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      required: true,
      index: true,
    },
    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    saleId: {
      type: Number,
      default: null,
    },
    usedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

BargainingRequestSchema.index({ status: 1, createdAt: -1 });
BargainingRequestSchema.index({ requestedBy: 1, createdAt: -1 });

export default mongoose.model<IBargainingRequest>(
  "BargainingRequest",
  BargainingRequestSchema,
);
