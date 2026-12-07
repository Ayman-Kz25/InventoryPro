import React, {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import type { ProductDraft } from "../components/AddProductModal";
import type { Product } from "../types/product";

type InventoryContextType = {
  products: Product[];
  addProduct: (draft: ProductDraft) => void;
};

const initialProducts: Product[] = [
  {
    id: 1,
    name: "Cotton Baby Suit",
    category: "Newborn",
    price: 1800,
    variants: [
      {
        id: 101,
        size: "0-3 Months",
        color: "White",
        quantity: 24,
      },
      {
        id: 102,
        size: "0-3 Months",
        color: "Pink",
        quantity: 8,
      },
    ],
  },
  {
    id: 2,
    name: "Boys Denim Jeans",
    category: "Boys",
    price: 3200,
    variants: [
      {
        id: 201,
        size: "12 Years",
        color: "Blue",
        quantity: 12,
      },
    ],
  },
  {
    id: 3,
    name: "Girls Casual Top",
    category: "Girls",
    price: 2200,
    variants: [
      {
        id: 301,
        size: "10 Years",
        color: "Pink",
        quantity: 8,
      },
    ],
  },
  {
    id: 4,
    name: "Kids Cotton T-Shirt",
    category: "Girls",
    price: 1200,
    variants: [
      {
        id: 401,
        size: "6 Years",
        color: "Yellow",
        quantity: 3,
      },
    ],
  },
];

const InventoryContext = createContext<InventoryContextType | undefined>(
  undefined,
);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  function addProduct(draft: ProductDraft) {
    const timestamp = Date.now();

    const newProduct: Product = {
      id: timestamp,
      name: draft.name,
      category: draft.category,
      price: draft.price,
      variants: draft.variants.map((variant, index) => ({
        id: timestamp + index + 1,
        size: variant.size,
        color: variant.color,
        quantity: variant.quantity,
      })),
    };

    setProducts((previous) => [...previous, newProduct]);
  }

  return (
    <InventoryContext.Provider
      value={{
        products,
        addProduct,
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
