import React, {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useInventory } from "./InventoryContext";
import type {
  Sale,
  SaleItem,
  SaleCartItem,
  RecordSaleResult,
} from "../types/sale";

type SalesContextType = {
  sales: Sale[];
  todaySalesTotal: number;
  recordSale: (items: SaleCartItem[]) => RecordSaleResult;
};

const SalesContext = createContext<SalesContextType | undefined>(undefined);

export function SalesProvider({ children }: { children: ReactNode }) {
  const { products, adjustVariantStock } = useInventory();
  const [sales, setSales] = useState<Sale[]>([]);

  const invoiceCounter = useRef(1);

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

    // Group cart quantities by product and variant.
    const quantities = new Map<string, SaleCartItem>();

    for (const item of items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        return { success: false, error: "Enter a valid quantity." };
      }

      const key = `${item.productId}-${item.variantId}`;
      const existing = quantities.get(key);

      if (existing) {
        existing.quantity += item.quantity;
      } else {
        quantities.set(key, { ...item });
      }
    }

    const saleItems: SaleItem[] = [];

    for (const item of quantities.values()) {
      const product = products.find((product) => product.id === item.productId);

      const variant = product?.variants.find(
        (variant) => variant.id === item.variantId,
      );

      if (!product || !variant) {
        return {
          success: false,
          error: "A product in your cart no longer exists.",
        };
      }

      if (variant.quantity < item.quantity) {
        return {
          success: false,
          error: `Only ${variant.quantity} units of ${product.name} (${variant.size}, ${variant.color}) are available.`,
        };
      }

      saleItems.push({
        id: 0,
        productId: product.id,
        variantId: variant.id,
        productName: product.name,
        size: variant.size,
        color: variant.color,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal: product.price * item.quantity,
      });
    }

    const now = new Date();
    const saleId = Date.now();

    const sale: Sale = {
      id: saleId,
      invoiceNumber: `INV-${String(invoiceCounter.current).padStart(4, "0")}`,
      items: saleItems.map((item, index) => ({
        ...item,
        id: saleId + index,
      })),
      total: saleItems.reduce((total, item) => total + item.subtotal, 0),
      createdAt: now.toISOString(),
    };

    // Deduct stock only after all items pass validation.
    for (const item of sale.items) {
      adjustVariantStock(item.productId, item.variantId, -item.quantity);
    }

    invoiceCounter.current += 1;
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
