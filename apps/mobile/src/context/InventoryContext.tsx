import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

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
  addProduct: (draft: ProductDraft) => void;
  updateProduct: (productId: number, draft: ProductUpdateDraft) => void;
  deleteProduct: (productId: number) => void;
  adjustVariantStock: (
    productId: number,
    variantId: number,
    adjustment: number,
    note?: string,
  ) => void;
  deductStock: (items: StockDeduction[]) => boolean;
  clearMovementHistory: () => void;
};

type StoredInventory = {
  products: Product[];
  movements: StockMovement[];
};

const STORAGE_KEY = "@inventorypro/inventory-v1";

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
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Keep storage writes in order so an older update cannot overwrite a newer one.
  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  // Load saved inventory once when the provider starts.
  useEffect(() => {
    let isActive = true;

    async function loadInventory() {
      try {
        const storedData = await AsyncStorage.getItem(STORAGE_KEY);

        if (storedData) {
          const parsedData: StoredInventory = JSON.parse(storedData);

          if (
            Array.isArray(parsedData.products) &&
            Array.isArray(parsedData.movements)
          ) {
            if (isActive) {
              setProducts(parsedData.products);
              setMovements(parsedData.movements);
            }
          }
        }
      } catch (error) {
        console.error("Failed to load inventory:", error);
      } finally {
        if (isActive) {
          setIsLoaded(true);
        }
      }
    }

    loadInventory();

    return () => {
      isActive = false;
    };
  }, []);

  // Save inventory whenever products or movements change.
  // Waiting for loading prevents default data from overwriting saved data.
  useEffect(() => {
    if (!isLoaded) return;

    const inventoryToSave: StoredInventory = {
      products,
      movements,
    };

    writeQueue.current = writeQueue.current
      .then(() =>
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(inventoryToSave)),
      )
      .catch((error) => {
        console.error("Failed to save inventory:", error);
      });
  }, [products, movements, isLoaded]);

  function getNextId(currentProducts: Product[]) {
    const allIds = currentProducts.flatMap((product) => [
      product.id,
      ...product.variants.map((variant) => variant.id),
    ]);

    return Math.max(Date.now(), ...allIds) + 1;
  }

  function createMovement(
    product: Product,
    variant: Product["variants"][number],
    type: StockMovementType,
    previousQuantity: number,
    newQuantity: number,
    note: string,
  ): StockMovement {
    return {
      id: `${Date.now()}-${product.id}-${variant.id}-${Math.random()
        .toString(36)
        .slice(2, 7)}`,
      productId: product.id,
      productName: product.name,
      variantId: variant.id,
      size: variant.size,
      color: variant.color,
      type,
      quantityDelta: newQuantity - previousQuantity,
      previousQuantity,
      newQuantity,
      note,
      createdAt: new Date().toISOString(),
    };
  }

  function addProduct(draft: ProductDraft) {
    const baseId = getNextId(products);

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

    setProducts((previous) => [...previous, newProduct]);

    const newMovements = newProduct.variants
      .filter((variant) => variant.quantity > 0)
      .map((variant) =>
        createMovement(
          newProduct,
          variant,
          "product-created",
          0,
          variant.quantity,
          "Initial stock when product was created",
        ),
      );

    setMovements((previous) => [...newMovements, ...previous]);
  }

  function updateProduct(productId: number, draft: ProductUpdateDraft) {
    const existingProduct = products.find(
      (product) => product.id === productId,
    );

    if (!existingProduct) return;

    const baseId = getNextId(products);

    const updatedProduct: Product = {
      ...existingProduct,
      name: draft.name,
      category: draft.category,
      price: draft.price,
      variants: draft.variants.map((variant, index) => {
        const existingVariant = existingProduct.variants.find(
          (item) => item.id === variant.id,
        );

        return {
          id: existingVariant?.id ?? baseId + index,
          size: variant.size,
          color: variant.color,
          quantity: variant.quantity,
        };
      }),
    };

    setProducts((previous) =>
      previous.map((product) =>
        product.id === productId ? updatedProduct : product,
      ),
    );

    const newMovements: StockMovement[] = [];

    updatedProduct.variants.forEach((variant) => {
      const oldVariant = existingProduct.variants.find(
        (item) => item.id === variant.id,
      );

      if (!oldVariant && variant.quantity > 0) {
        newMovements.push(
          createMovement(
            updatedProduct,
            variant,
            "stock-in",
            0,
            variant.quantity,
            "New variant added while editing product",
          ),
        );
      } else if (oldVariant && oldVariant.quantity !== variant.quantity) {
        newMovements.push(
          createMovement(
            updatedProduct,
            variant,
            "adjustment",
            oldVariant.quantity,
            variant.quantity,
            "Stock quantity changed while editing product",
          ),
        );
      }
    });

    existingProduct.variants.forEach((oldVariant) => {
      const stillExists = updatedProduct.variants.some(
        (variant) => variant.id === oldVariant.id,
      );

      if (!stillExists && oldVariant.quantity > 0) {
        newMovements.push(
          createMovement(
            existingProduct,
            oldVariant,
            "stock-out",
            oldVariant.quantity,
            0,
            "Variant removed while editing product",
          ),
        );
      }
    });

    if (newMovements.length > 0) {
      setMovements((previous) => [...newMovements, ...previous]);
    }
  }

  function deleteProduct(productId: number) {
    const product = products.find((item) => item.id === productId);

    if (!product) return;

    setProducts((previous) => previous.filter((item) => item.id !== productId));

    const newMovements = product.variants
      .filter((variant) => variant.quantity > 0)
      .map((variant) =>
        createMovement(
          product,
          variant,
          "product-deleted",
          variant.quantity,
          0,
          "Product deleted from inventory",
        ),
      );

    setMovements((previous) => [...newMovements, ...previous]);
  }

  function adjustVariantStock(
    productId: number,
    variantId: number,
    adjustment: number,
    note = "Manual stock adjustment",
  ) {
    if (!Number.isInteger(adjustment) || adjustment === 0) {
      return;
    }

    const product = products.find((item) => item.id === productId);
    const variant = product?.variants.find((item) => item.id === variantId);

    if (!product || !variant) return;

    const newQuantity = Math.max(0, variant.quantity + adjustment);

    if (newQuantity === variant.quantity) return;

    setProducts((previous) =>
      previous.map((item) => {
        if (item.id !== productId) return item;

        return {
          ...item,
          variants: item.variants.map((currentVariant) =>
            currentVariant.id === variantId
              ? { ...currentVariant, quantity: newQuantity }
              : currentVariant,
          ),
        };
      }),
    );

    const movement = createMovement(
      product,
      variant,
      "adjustment",
      variant.quantity,
      newQuantity,
      note,
    );

    setMovements((previous) => [movement, ...previous]);
  }

  function deductStock(items: StockDeduction[]) {
    if (items.length === 0) return false;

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

    const newMovements: StockMovement[] = [];

    for (const [key, quantity] of quantities) {
      const [productId, variantId] = key.split(":").map(Number);

      const product = products.find((item) => item.id === productId);
      const variant = product?.variants.find((item) => item.id === variantId);

      if (!product || !variant) continue;

      newMovements.push(
        createMovement(
          product,
          variant,
          "sale",
          variant.quantity,
          variant.quantity - quantity,
          "Stock deducted after sale",
        ),
      );
    }

    setMovements((previous) => [...newMovements, ...previous]);

    return true;
  }

  function clearMovementHistory() {
    setMovements([]);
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
