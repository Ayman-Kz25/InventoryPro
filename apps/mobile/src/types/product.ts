import type { ProductCategory } from "../components/AddProductModal";

export type ProductVariant = {
  id: number;
  size: string;
  color: string;
  quantity: number;
};

export type Product = {
  id: number;
  name: string;
  category: ProductCategory;
  price: number;
  variants: ProductVariant[];
};
