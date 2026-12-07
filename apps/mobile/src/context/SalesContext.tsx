import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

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
  isLoaded: boolean;
  recordSale: (items: SaleCartItem[]) => RecordSaleResult;
};

const STORAGE_KEY = "@inventorypro/sales-v1";

const SalesContext = createContext<SalesContextType | undefined>(undefined);

export function SalesProvider({ children }: { children: ReactNode }) {
  const { products, deductStock, isLoaded: inventoryLoaded } = useInventory();

  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const invoiceCounter = useRef(1);
  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  // Load saved sales.
  useEffect(() => {
    let isActive = true;

    async function loadSales() {
      try {
        const storedSales = await AsyncStorage.getItem(STORAGE_KEY);

        if (storedSales) {
          const parsedSales: Sale[] = JSON.parse(storedSales);

          if (Array.isArray(parsedSales)) {
            if (isActive) {
              setSales(parsedSales);

              const highestInvoiceNumber = parsedSales.reduce(
                (highest, sale) => {
                  const number = Number(
                    sale.invoiceNumber?.replace("INV-", ""),
                  );

                  return Number.isFinite(number)
                    ? Math.max(highest, number)
                    : highest;
                },
                0,
              );

              invoiceCounter.current = highestInvoiceNumber + 1;
            }
          }
        }
      } catch (error) {
        console.error("Failed to load sales:", error);
      } finally {
        if (isActive) {
          setIsLoaded(true);
        }
      }
    }

    loadSales();

    return () => {
      isActive = false;
    };
  }, []);

  // Save sales only after both inventory and sales have loaded.
  useEffect(() => {
    if (!isLoaded || !inventoryLoaded) return;

    writeQueue.current = writeQueue.current
      .then(() => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(sales)))
      .catch((error) => {
        console.error("Failed to save sales:", error);
      });
  }, [sales, isLoaded, inventoryLoaded]);

  const todaySalesTotal = useMemo(() => {
    const today = new Date().toDateString();

    return sales
      .filter((sale) => new Date(sale.createdAt).toDateString() === today)
      .reduce((total, sale) => total + sale.total, 0);
  }, [sales]);

  function recordSale(items: SaleCartItem[]): RecordSaleResult {
    if (!isLoaded || !inventoryLoaded) {
      return {
        success: false,
        error: "Sales and inventory are still loading. Please try again.",
      };
    }

    if (items.length === 0) {
      return { success: false, error: "Your cart is empty." };
    }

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

    // Deduct all stock together and record proper sale movements.
    const stockDeducted = deductStock(
      saleItems.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      })),
    );

    if (!stockDeducted) {
      return {
        success: false,
        error: "Unable to update stock. Please try again.",
      };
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

    invoiceCounter.current += 1;
    setSales((previous) => [sale, ...previous]);

    return { success: true, sale };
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
