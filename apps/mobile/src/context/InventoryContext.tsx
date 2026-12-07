import React, {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import type { ProductDraft } from "../components/AddProductModal";
import type { Product } from "../types/product";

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

type InventoryContextType = {
  products: Product[];
  addProduct: (draft: ProductDraft) => void;
  updateProduct: (productId: number, draft: ProductUpdateDraft) => void;
  deleteProduct: (productId: number) => void;
  adjustVariantStock: (
    productId: number,
    variantId: number,
    adjustment: number,
  ) => void;
  deductStock: (items: StockDeduction[]) => boolean;
};

const initialProducts: Product[] = [
  {
    id: 1,
    name: "Cotton Baby Suit",
    category: "Newborn",
    price: 1800,
    variants: [
      { id: 101, size: "0-3 Months", color: "White", quantity: 24 },
      { id: 102, size: "0-3 Months", color: "Pink", quantity: 8 },
    ],
  },
  {
    id: 2,
    name: "Boys Denim Jeans",
    category: "Boys",
    price: 3200,
    variants: [{ id: 201, size: "12 Years", color: "Blue", quantity: 12 }],
  },
  {
    id: 3,
    name: "Girls Casual Top",
    category: "Girls",
    price: 2200,
    variants: [{ id: 301, size: "10 Years", color: "Pink", quantity: 8 }],
  },
  {
    id: 4,
    name: "Kids Cotton T-Shirt",
    category: "Girls",
    price: 1200,
    variants: [{ id: 401, size: "6 Years", color: "Yellow", quantity: 3 }],
  },
];

const InventoryContext = createContext<InventoryContextType | undefined>(
  undefined,
);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  function getNextId(currentProducts: Product[]) {
    const allIds = currentProducts.flatMap((product) => [
      product.id,
      ...product.variants.map((variant) => variant.id),
    ]);

    return Math.max(Date.now(), ...allIds) + 1;
  }

  function addProduct(draft: ProductDraft) {
    setProducts((previous) => {
      const baseId = getNextId(previous);

      const newProduct: Product = {
        id: baseId,
        name: draft.name,
        category: draft.category,
        price: draft.price,
        variants: draft.variants.map((variant, index) => ({
          id: baseId + index + 1,
          size: variant.size,
          color: variant.color,
          quantity: variant.quantity,
        })),
      };

      return [...previous, newProduct];
    });
  }

  function updateProduct(productId: number, draft: ProductUpdateDraft) {
    setProducts((previous) => {
      const baseId = getNextId(previous);

      return previous.map((product) => {
        if (product.id !== productId) {
          return product;
        }

        const updatedVariants = draft.variants.map((variant, index) => {
          const existingVariant = product.variants.find(
            (item) => item.id === variant.id,
          );

          return {
            id: existingVariant?.id ?? baseId + index,
            size: variant.size,
            color: variant.color,
            quantity: variant.quantity,
          };
        });

        return {
          ...product,
          name: draft.name,
          category: draft.category,
          price: draft.price,
          variants: updatedVariants,
        };
      });
    });
  }

  function deleteProduct(productId: number) {
    setProducts((previous) =>
      previous.filter((product) => product.id !== productId),
    );
  }

  function adjustVariantStock(
    productId: number,
    variantId: number,
    adjustment: number,
  ) {
    if (!Number.isInteger(adjustment) || adjustment === 0) {
      return;
    }

    setProducts((previous) =>
      previous.map((product) => {
        if (product.id !== productId) {
          return product;
        }

        return {
          ...product,
          variants: product.variants.map((variant) => {
            if (variant.id !== variantId) {
              return variant;
            }

            return {
              ...variant,
              quantity: Math.max(0, variant.quantity + adjustment),
            };
          }),
        };
      }),
    );
  }

  function deductStock(items: StockDeduction[]) {
    if (items.length === 0) {
      return false;
    }

    const quantities = new Map<string, number>();

    for (const item of items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        return false;
      }

      const key = `${item.productId}:${item.variantId}`;
      quantities.set(key, (quantities.get(key) ?? 0) + item.quantity);
    }

    for (const [key, quantity] of quantities) {
      const [productId, variantId] = key.split(":").map(Number);
      const product = products.find((item) => item.id === productId);
      const variant = product?.variants.find((item) => item.id === variantId);

      if (!variant || variant.quantity < quantity) {
        return false;
      }
    }

    setProducts((previous) =>
      previous.map((product) => ({
        ...product,
        variants: product.variants.map((variant) => {
          const key = `${product.id}:${variant.id}`;
          const quantity = quantities.get(key) ?? 0;

          return quantity > 0
            ? { ...variant, quantity: variant.quantity - quantity }
            : variant;
        }),
      })),
    );

    return true;
  }

  return (
    <InventoryContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustVariantStock,
        deductStock,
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
