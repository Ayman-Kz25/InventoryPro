import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { ProductDraft } from "../components/AddProductModal";
import type { Product } from "../types/product";

import {
  apiRequest,
  type ApiProduct,
  type ApiStockMovement,
} from "../services/api";

type ProductUpdateDraft = Omit<ProductDraft, "variants"> & {
  variants: (ProductDraft["variants"][number] & {
    id?: number;
  })[];
};

type StockDeduction = {
  productId: number;
  variantId: number;
  quantity: number;
};

export type StockMovementType =
  | "product-created"
  | "stock-in"
  | "stock-out"
  | "sale"
  | "adjustment"
  | "product-deleted";

export type StockMovement = {
  id: string;
  productId: number;
  productName: string;
  variantId: number;
  size: string;
  color: string;
  type: StockMovementType;
  quantityDelta: number;
  previousQuantity: number;
  newQuantity: number;
  note: string;
  createdAt: string;
};

type InventoryContextType = {
  products: Product[];
  movements: StockMovement[];
  isLoaded: boolean;
  addProduct: (draft: ProductDraft) => Promise<void>;
  updateProduct: (
    productId: number,
    draft: ProductUpdateDraft,
  ) => Promise<void>;
  deleteProduct: (productId: number) => Promise<void>;
  adjustVariantStock: (
    productId: number,
    variantId: number,
    adjustment: number,
    note?: string,
  ) => Promise<void>;
  deductStock: (items: StockDeduction[]) => Promise<boolean>;
  clearMovementHistory: () => void;
  refreshInventory: () => Promise<void>;
};

const InventoryContext = createContext<InventoryContextType | undefined>(
  undefined,
);

function mapProduct(product: ApiProduct): Product {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    price: product.price,
    variants: product.variants.map((variant) => ({
      id: variant.id,
      size: variant.size,
      color: variant.color,
      quantity: variant.quantity,
    })),
  };
}

function mapMovement(movement: ApiStockMovement): StockMovement {
  const typeMap: Record<ApiStockMovement["type"], StockMovementType> = {
    addition: "stock-in",
    sale: "sale",
    adjustment: "adjustment",
    return: "stock-in",
  };

  return {
    id: movement._id,
    productId: movement.productId,
    productName: movement.productName,
    variantId: movement.variantId,
    size: movement.size,
    color: movement.color,
    type: typeMap[movement.type],
    quantityDelta: movement.quantityChange,
    previousQuantity: movement.previousQuantity,
    newQuantity: movement.newQuantity,
    note: movement.reason,
    createdAt: movement.createdAt,
  };
}

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  async function refreshInventory() {
    const [productResponse, movementResponse] = await Promise.all([
      apiRequest<{ success: boolean; data: ApiProduct[] }>("/products"),
      apiRequest<{
        success: boolean;
        data: ApiStockMovement[];
      }>("/stock-movements"),
    ]);

    setProducts(productResponse.data.map(mapProduct));
    setMovements(movementResponse.data.map(mapMovement));
  }

  useEffect(() => {
    let active = true;

    async function loadInventory() {
      try {
        const [productResponse, movementResponse] = await Promise.all([
          apiRequest<{ success: boolean; data: ApiProduct[] }>("/products"),
          apiRequest<{
            success: boolean;
            data: ApiStockMovement[];
          }>("/stock-movements"),
        ]);

        if (!active) return;

        setProducts(productResponse.data.map(mapProduct));
        setMovements(movementResponse.data.map(mapMovement));
      } catch (error) {
        console.error("Failed to load inventory:", error);
      } finally {
        if (active) setIsLoaded(true);
      }
    }

    loadInventory();

    return () => {
      active = false;
    };
  }, []);

  async function addProduct(draft: ProductDraft) {
    const response = await apiRequest<{ success: boolean; data: ApiProduct }>(
      "/products",
      {
        method: "POST",
        body: JSON.stringify({
          name: draft.name,
          category: draft.category,
          price: draft.price,
          variants: draft.variants,
        }),
      },
    );

    const product = response.data;

    for (const variant of product.variants) {
      if (variant.quantity > 0) {
        await apiRequest("/stock-movements", {
          method: "POST",
          body: JSON.stringify({
            productId: product.id,
            variantId: variant.id,
            type: "addition",
            quantityChange: variant.quantity,
            reason: "Initial stock when product was created",
          }),
        });
      }
    }

    await refreshInventory();
  }

  async function updateProduct(productId: number, draft: ProductUpdateDraft) {
    const existingProduct = products.find(
      (product) => product.id === productId,
    );

    if (!existingProduct) {
      throw new Error("Product not found.");
    }

    const variants = draft.variants.map((variant) => {
      const existingVariant = existingProduct.variants.find(
        (item) => item.id === variant.id,
      );

      return {
        id: existingVariant?.id,
        size: variant.size,
        color: variant.color,
        quantity: variant.quantity,
      };
    });

    const response = await apiRequest<{
      success: boolean;
      data: ApiProduct;
    }>(`/products/${productId}`, {
      method: "PUT",
      body: JSON.stringify({
        name: draft.name,
        category: draft.category,
        price: draft.price,
        variants,
      }),
    });

    // Record stock changes for variants that already existed.
    for (const variant of response.data.variants) {
      const oldVariant = existingProduct.variants.find(
        (item) => item.id === variant.id,
      );

      if (!oldVariant) {
        if (variant.quantity > 0) {
          await apiRequest("/stock-movements", {
            method: "POST",
            body: JSON.stringify({
              productId,
              variantId: variant.id,
              type: "addition",
              quantityChange: variant.quantity,
              reason: "New variant added while editing product",
            }),
          });
        }

        continue;
      }

      const difference = variant.quantity - oldVariant.quantity;

      if (difference !== 0) {
        await apiRequest("/stock-movements", {
          method: "POST",
          body: JSON.stringify({
            productId,
            variantId: variant.id,
            type: "adjustment",
            quantityChange: difference,
            reason: "Stock quantity changed while editing product",
          }),
        });
      }
    }

    await refreshInventory();
  }

  async function deleteProduct(productId: number) {
    await apiRequest(`/products/${productId}`, {
      method: "DELETE",
    });

    await refreshInventory();
  }

  async function adjustVariantStock(
    productId: number,
    variantId: number,
    adjustment: number,
    note = "Manual stock adjustment",
  ) {
    if (!Number.isInteger(adjustment) || adjustment === 0) return;

    await apiRequest("/stock-movements", {
      method: "POST",
      body: JSON.stringify({
        productId,
        variantId,
        type: "adjustment",
        quantityChange: adjustment,
        reason: note,
      }),
    });

    await refreshInventory();
  }

  async function deductStock(items: StockDeduction[]): Promise<boolean> {
    if (items.length === 0) return false;

    try {
      await apiRequest("/sales", {
        method: "POST",
        body: JSON.stringify({ items }),
      });

      await refreshInventory();
      return true;
    } catch (error) {
      console.error("Failed to deduct stock:", error);
      return false;
    }
  }

  function clearMovementHistory() {
    console.warn(
      "Movement history is stored on the server. A backend delete endpoint is required to clear it.",
    );
  }

  return (
    <InventoryContext.Provider
      value={{
        products,
        movements,
        isLoaded,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustVariantStock,
        deductStock,
        clearMovementHistory,
        refreshInventory,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);

  if (!context) {
    throw new Error("useInventory must be used inside InventoryProvider");
  }

  return context;
}
