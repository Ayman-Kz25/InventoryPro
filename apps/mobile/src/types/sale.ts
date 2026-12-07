export type SaleItem = {
  id: number;
  productId: number;
  variantId: number;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
};

export type Sale = {
  id: number;
  invoiceNumber: string;
  items: SaleItem[];
  total: number;
  createdAt: string;
};

export type SaleCartItem = {
  productId: number;
  variantId: number;
  quantity: number;
};

export type RecordSaleResult =
  | { success: true; sale: Sale }
  | { success: false; error: string };
