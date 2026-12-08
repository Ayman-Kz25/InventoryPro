const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000/api";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result as T;
}

export type ApiProduct = {
  _id?: string;
  id: number;
  name: string;
  category: "Newborn" | "Boys" | "Girls";
  price: number;
  variants: {
    id: number;
    size: string;
    color: string;
    quantity: number;
  }[];
};

export type ApiStockMovement = {
  _id: string;
  productId: number;
  variantId: number;
  productName: string;
  size: string;
  color: string;
  type: "addition" | "sale" | "adjustment" | "return";
  quantityChange: number;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  createdAt: string;
};
