
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useInventory } from "./InventoryContext";
import { apiRequest } from "../services/api";

import type {
  Sale,
  SaleItem,
  SaleCartItem,
  RecordSaleResult,
} from "../types/sale";

type SalesContextType = {
  sales: Sale[];
  todaySalesTotal: number;
  isLoaded: boolean;
  recordSale: (items: SaleCartItem[]) => Promise<RecordSaleResult>;
};

type ApiSale = {
  _id?: string;
  id: number;
  invoiceNumber: string;
  items: SaleItem[];
  total: number;
  createdAt: string;
};

type SalesResponse = {
  success: boolean;
  data: ApiSale[];
};

type SingleSaleResponse = {
  success: boolean;
  data: ApiSale;
  message?: string;
};

const SalesContext = createContext<SalesContextType | undefined>(undefined);

export function SalesProvider({ children }: { children: ReactNode }) {
  const {
    products,
    isLoaded: inventoryLoaded,
    refreshInventory,
  } = useInventory();

  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!inventoryLoaded) return;

    let active = true;

    async function loadSales() {
      try {
        const response = await apiRequest<SalesResponse>("/sales");

        if (active) {
          setSales(response.data);
        }
      } catch (error) {
        console.error("Failed to load sales:", error);
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    }

    loadSales();

    return () => {
      active = false;
    };
  }, [inventoryLoaded]);

  const todaySalesTotal = useMemo(() => {
    const today = new Date().toDateString();

    return sales
      .filter(
        (sale) => new Date(sale.createdAt).toDateString() === today,
      )
      .reduce((total, sale) => total + sale.total, 0);
  }, [sales]);

  async function recordSale(
    items: SaleCartItem[],
  ): Promise<RecordSaleResult> {
    if (!isLoaded || !inventoryLoaded) {
      return {
        success: false,
        error: "Sales and inventory are still loading. Please try again.",
      };
    }

    if (items.length === 0) {
      return {
        success: false,
        error: "Your cart is empty.",
      };
    }

    const quantities = new Map<string, SaleCartItem>();

    for (const item of items) {
      if (
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return {
          success: false,
          error: "Enter a valid quantity.",
        };
      }

      const key = `${item.productId}-${item.variantId}`;
      const existing = quantities.get(key);

      if (existing) {
        existing.quantity += item.quantity;
      } else {
        quantities.set(key, { ...item });
      }
    }

    // Validate against the latest inventory currently loaded.
    for (const item of quantities.values()) {
      const product = products.find(
        (product) => product.id === item.productId,
      );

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
    }

    try {
      // The backend creates the sale and deducts stock.
      const response = await apiRequest<SingleSaleResponse>(
        "/sales",
        {
          method: "POST",
          body: JSON.stringify({
            items: Array.from(quantities.values()),
          }),
        },
      );

      const sale = response.data;

      setSales((previous) => [sale, ...previous]);

      // Reload inventory to reflect the backend stock deduction.
      await refreshInventory();

      return {
        success: true,
        sale,
      };
    } catch (error) {
      console.error("Failed to record sale:", error);

      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to record sale. Please try again.",
      };
    }
  }

  return (
    <SalesContext.Provider
      value={{
        sales,
        todaySalesTotal,
        isLoaded,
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
