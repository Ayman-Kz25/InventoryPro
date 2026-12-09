import mongoose, { Document, Schema } from "mongoose";

export interface ISaleItem {
  id: number;
  productId: number;
  variantId: number;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface ISale extends Document {
  id: number;
  invoiceNumber: string;
  items: ISaleItem[];
  total: number;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const SaleItemSchema = new Schema<ISaleItem>(
  {
    id: { type: Number, required: true },
    productId: { type: Number, required: true },
    variantId: { type: Number, required: true },
    productName: { type: String, required: true },
    size: { type: String, required: true },
    color: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const SaleSchema = new Schema<ISale>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    invoiceNumber: { type: String, required: true, unique: true },
    items: {
      type: [SaleItemSchema],
      required: true,
      validate: {
        validator: (items: ISaleItem[]) => items.length > 0,
        message: "A sale must contain at least one item.",
      },
    },
    total: { type: Number, required: true, min: 0 },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model<ISale>("Sale", SaleSchema);
