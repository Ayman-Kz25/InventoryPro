export type BargainingStatus = "pending" | "approved" | "rejected";

export type BargainingRequest = {
  _id: string;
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
  requestedBy: {
    _id?: string;
    name?: string;
    username?: string;
  };
  reviewedBy?: {
    _id?: string;
    name?: string;
    username?: string;
  } | null;
  reviewedAt?: string | null;
  rejectionReason?: string;
  saleId?: number | null;
  usedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateBargainingRequestInput = {
  productId: number;
  variantId: number;
  quantity: number;
  requestedUnitPrice: number;
  reason: string;
};
