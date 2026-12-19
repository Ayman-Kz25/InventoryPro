export type SaleItem = {
  id: number;
  productId: number;
  variantId: number;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  originalUnitPrice?: number;
  subtotal: number;
  bargaining?: {
    requestId: string;
    requestedBy: string;
    approvedBy: string;
    reason: string;
  };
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
  bargainingRequestId?: string;
};

export type RecordSaleResult =
  | { success: true; sale: Sale }
  | { success: false; error: string };
