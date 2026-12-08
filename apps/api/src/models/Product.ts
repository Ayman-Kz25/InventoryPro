import mongoose, { Schema, Document } from "mongoose";

export interface IProductVariant {
  id: number;
  size: string;
  color: string;
  quantity: number;
}

export interface IProduct extends Document {
  id: number;
  name: string;
  category: "Newborn" | "Boys" | "Girls";
  price: number;
  variants: IProductVariant[];
  createdAt: Date;
  updatedAt: Date;
}

const VariantSchema = new Schema<IProductVariant>(
  {
    id: { type: Number, required: true },
    size: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const ProductSchema = new Schema<IProduct>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["Newborn", "Boys", "Girls"],
    },
    price: { type: Number, required: true, min: 0 },
    variants: {
      type: [VariantSchema],
      validate: {
        validator: (variants: IProductVariant[]) =>
          variants.length > 0 &&
          new Set(variants.map((variant) => variant.id)).size ===
            variants.length,
        message:
          "Products must have unique variant IDs and at least one variant.",
      },
    },
  },
  { timestamps: true },
);

export default mongoose.model<IProduct>("Product", ProductSchema);
