import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Alert,
} from "react-native";
import { Search } from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useInventory } from "../context/InventoryContext";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import AddProductModal, {
  type ProductDraft,
} from "../components/AddProductModal";

import ProductStats from "../components/products/ProductStats";
import ProductSearch from "../components/products/ProductSearch";
import ProductListItem from "../components/products/ProductListItem";
import type { Product } from "../types/product";

export default function ProductsScreen() {
  const { width } = useWindowDimensions();
  const [isWide, setIsWide] = useState(false);
  const { colors } = useAppTheme();

  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustVariantStock,
  } = useInventory();

  const [search, setSearch] = useState("");
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    setIsWide(width >= 900);
  }, [width]);

  const filteredProducts = products.filter((product) => {
    const searchText = search.trim().toLowerCase();

    return (
      product.name.toLowerCase().includes(searchText) ||
      product.category.toLowerCase().includes(searchText) ||
      product.variants.some(
        (variant) =>
          variant.size.toLowerCase().includes(searchText) ||
          variant.color.toLowerCase().includes(searchText),
      )
    );
  });

  const totalUnits = products.reduce(
    (total, product) =>
      total +
      product.variants.reduce(
        (variantTotal, variant) => variantTotal + variant.quantity,
        0,
      ),
    0,
  );

  const lowStockCount = products.reduce(
    (count, product) =>
      count +
      product.variants.filter((variant) => variant.quantity <= 5).length,
    0,
  );

  function openAddModal() {
    setEditingProduct(null);
    setShowProductModal(true);
  }

  function openEditModal(product: Product) {
    setEditingProduct(product);
    setShowProductModal(true);
  }

  function closeProductModal() {
    setShowProductModal(false);
    setEditingProduct(null);
  }

  function handleSaveProduct(draft: ProductDraft) {
    if (editingProduct) {
      updateProduct(editingProduct.id, draft);
    } else {
      addProduct(draft);
    }

    closeProductModal();
  }

  function handleDeleteProduct(product: Product) {
    Alert.alert(
      "Delete product",
      `Are you sure you want to delete "${product.name}"? This action cannot be undone.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteProduct(product.id),
        },
      ],
    );
  }

  const styles = StyleSheet.create({
    app: {
      flex: 1,
      flexDirection: "row",
      backgroundColor: colors.background,
    },
    main: {
      flex: 1,
    },
    content: {
      paddingTop: 28,
      paddingBottom: 56,
      paddingHorizontal: isWide ? 40 : 18,
      width: "100%",
      maxWidth: 1400,
      alignSelf: "center",
    },
    sectionHeader: {
      marginTop: 36,
      marginBottom: 16,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 24,
      fontWeight: "800",
      letterSpacing: -0.8,
    },
    sectionSubtitle: {
      color: colors.textSecondary,
      fontSize: 14,
      marginTop: 4,
    },
    productPanel: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 24,
      paddingHorizontal: isWide ? 24 : 16,
      paddingTop: 18,
      paddingBottom: 6,
    },
    emptyState: {
      alignItems: "center",
      paddingVertical: 44,
    },
    emptyIcon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "800",
    },
    emptyDescription: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 6,
      textAlign: "center",
    },
    footer: {
      flexDirection: "row",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 40,
      paddingTop: 18,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    footerText: {
      color: colors.textMuted,
      fontSize: 12,
    },
  });

  return (
    <>
      <View style={styles.app}>
        <Sidebar activePage="Products" isWide={isWide} />

        <ScrollView
          style={styles.main}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Header
            title="Products"
            subtitle="Manage your garments and stock quantities"
            actionLabel="Add Product"
            onAction={openAddModal}
          />

          {!isWide && <Sidebar activePage="Products" isWide={false} />}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Inventory Summary</Text>
            <Text style={styles.sectionSubtitle}>
              Current product and stock totals
            </Text>
          </View>

          <ProductStats
            totalProducts={products.length}
            totalUnits={totalUnits}
            lowStockCount={lowStockCount}
            isWide={isWide}
          />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Product List</Text>
            <Text style={styles.sectionSubtitle}>
              {filteredProducts.length} products found
            </Text>
          </View>

          <View style={styles.productPanel}>
            <ProductSearch value={search} onChangeText={setSearch} />

            {filteredProducts.length > 0 ? (
              filteredProducts.map((product, index) => (
                <ProductListItem
                  key={product.id}
                  product={product}
                  isLast={index === filteredProducts.length - 1}
                  onEdit={openEditModal}
                  onDelete={handleDeleteProduct}
                  onAdjustStock={(variantId, adjustment) =>
                    adjustVariantStock(product.id, variantId, adjustment)
                  }
                />
              ))
            ) : (
              <View style={styles.emptyState}>
                <View style={styles.emptyIcon}>
                  <Search size={24} color={colors.primary} />
                </View>

                <Text style={styles.emptyTitle}>No products found</Text>

                <Text style={styles.emptyDescription}>
                  Try another search or add a new product.
                </Text>
              </View>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>InventoryPro</Text>
            <Text style={styles.footerText}>Garment Inventory Management</Text>
          </View>
        </ScrollView>
      </View>

      <AddProductModal
        visible={showProductModal}
        onClose={closeProductModal}
        onSave={handleSaveProduct}
        initialProduct={editingProduct}
      />
    </>
  );
}
