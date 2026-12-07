import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useInventory } from "./InventoryContext";
import type { Sale, SaleCartItem, RecordSaleResult } from "../types/sale";

type SalesContextType = {
  sales: Sale[];
  todaySalesTotal: number;
  recordSale: (items: SaleCartItem[]) => RecordSaleResult;
};

const SalesContext = createContext<SalesContextType | undefined>(undefined);

export function SalesProvider({ children }: { children: ReactNode }) {
  const { products, adjustVariantStock } = useInventory();
  const [sales, setSales] = useState<Sale[]>([]);

  const todaySalesTotal = useMemo(() => {
    const today = new Date().toDateString();

    return sales
      .filter((sale) => new Date(sale.createdAt).toDateString() === today)
      .reduce((total, sale) => total + sale.total, 0);
  }, [sales]);

  function recordSale(items: SaleCartItem[]): RecordSaleResult {
    if (items.length === 0) {
      return { success: false, error: "Your cart is empty." };
    }

    // Combine duplicate cart lines before checking stock.
    const quantities = new Map<number, number>();

    for (const item of items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        return { success: false, error: "Enter a valid quantity." };
      }

      quantities.set(
        item.variantId,
        (quantities.get(item.variantId) ?? 0) + item.quantity,
      );
    }

    const saleItems = [];

    for (const [variantId, quantity] of quantities) {
      const product = products.find((item) =>
        item.variants.some((variant) => variant.id === variantId),
      );

      const variant = product?.variants.find((item) => item.id === variantId);

      if (!product || !variant) {
        return {
          success: false,
          error: "A product in your cart no longer exists.",
        };
      }

      if (variant.quantity < quantity) {
        return {
          success: false,
          error: `Only ${variant.quantity} units of ${product.name} (${variant.size}, ${variant.color}) are available.`,
        };
      }

      saleItems.push({
        id: variantId,
        productId: product.id,
        variantId: variant.id,
        productName: product.name,
        size: variant.size,
        color: variant.color,
        quantity,
        unitPrice: product.price,
        subtotal: product.price * quantity,
      });
    }

    const now = new Date();
    const saleId = Date.now();
    const invoiceNumber = `INV-${String(sales.length + 1).padStart(4, "0")}`;

    const sale: Sale = {
      id: saleId,
      invoiceNumber,
      items: saleItems,
      total: saleItems.reduce((total, item) => total + item.subtotal, 0),
      createdAt: now.toISOString(),
    };

    // Stock is deducted only after every cart line passes validation.
    for (const item of saleItems) {
      adjustVariantStock(item.productId, item.variantId, -item.quantity);
    }

    setSales((previous) => [sale, ...previous]);

    return { success: true, sale };
  }

  return (
    <SalesContext.Provider
      value={{
        sales,
        todaySalesTotal,
        recordSale,
      }}
    >
      {children}
    </SalesContext.Provider>
  );
}

export function useSales() {
  const context = useContext(SalesContext);

  if (!context) {
    throw new Error("useSales must be used inside SalesProvider");
  }

  return context;
}
