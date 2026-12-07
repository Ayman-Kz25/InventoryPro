import React, { useEffect, useMemo, useState } from "react";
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
import ProductSearch, {
  type ProductStockFilter,
} from "../components/products/ProductSearch";
import ProductListItem from "../components/products/ProductListItem";
import type { Product } from "../types/product";

// Visual only: short row of stitches under each section heading
const STITCHES = 5;
const LOW_STOCK_THRESHOLD = 5;

export default function ProductsScreen() {
  const { width } = useWindowDimensions();
  const [isWide, setIsWide] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const { colors } = useAppTheme();

  useEffect(() => {
    setIsWide(width >= 900);
    setHasMounted(true);
  }, [width]);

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

  // Product filters
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSize, setSelectedSize] = useState("All");
  const [selectedColor, setSelectedColor] = useState("All");
  const [stockFilter, setStockFilter] = useState<ProductStockFilter>("all");

  // Automatically build filter options from current inventory
  const availableCategories = useMemo(
    () =>
      Array.from(
        new Set(
          products.map((product) => product.category.trim()).filter(Boolean),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [products],
  );

  const availableSizes = useMemo(
    () =>
      Array.from(
        new Set(
          products.flatMap((product) =>
            product.variants
              .map((variant) => variant.size.trim())
              .filter(Boolean),
          ),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [products],
  );

  const availableColors = useMemo(
    () =>
      Array.from(
        new Set(
          products.flatMap((product) =>
            product.variants
              .map((variant) => variant.color.trim())
              .filter(Boolean),
          ),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [products],
  );

  // Search and all selected filters are applied together
  const filteredProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !searchText ||
        product.name.toLowerCase().includes(searchText) ||
        product.category.toLowerCase().includes(searchText) ||
        product.variants.some(
          (variant) =>
            variant.size.toLowerCase().includes(searchText) ||
            variant.color.toLowerCase().includes(searchText),
        );

      const matchesCategory =
        selectedCategory === "All" ||
        product.category.toLowerCase() === selectedCategory.toLowerCase();

      // Size, color and stock status must match the same variant
      const matchesVariant = product.variants.some((variant) => {
        const matchesSize =
          selectedSize === "All" ||
          variant.size.toLowerCase() === selectedSize.toLowerCase();

        const matchesColor =
          selectedColor === "All" ||
          variant.color.toLowerCase() === selectedColor.toLowerCase();

        let matchesStock = true;

        if (stockFilter === "in-stock") {
          matchesStock = variant.quantity > LOW_STOCK_THRESHOLD;
        } else if (stockFilter === "low-stock") {
          matchesStock =
            variant.quantity > 0 && variant.quantity <= LOW_STOCK_THRESHOLD;
        } else if (stockFilter === "out-of-stock") {
          matchesStock = variant.quantity <= 0;
        }

        return matchesSize && matchesColor && matchesStock;
      });

      return matchesSearch && matchesCategory && matchesVariant;
    });
  }, [
    products,
    search,
    selectedCategory,
    selectedSize,
    selectedColor,
    stockFilter,
  ]);

  function clearFilters() {
    setSelectedCategory("All");
    setSelectedSize("All");
    setSelectedColor("All");
    setStockFilter("all");
  }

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
      product.variants.filter(
        (variant) => variant.quantity <= LOW_STOCK_THRESHOLD,
      ).length,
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

  // ───────── Display only: the "shop front" at the top of the page ─────────

  const categoryUnits = products.reduce(
    (acc, product) => {
      const units = product.variants.reduce(
        (sum, variant) => sum + variant.quantity,
        0,
      );
      const key = String(product.category).trim().toLowerCase();

      if (key === "newborn" || key === "boys" || key === "girls") {
        acc[key] += units;
      } else {
        acc.other += units;
      }

      return acc;
    },
    { newborn: 0, boys: 0, girls: 0, other: 0 },
  );

  const shelfRanges = [
    {
      key: "newborn",
      label: "Newborn",
      units: categoryUnits.newborn,
      color: colors.accentDark,
    },
    {
      key: "boys",
      label: "Boys",
      units: categoryUnits.boys,
      color: colors.primary,
    },
    {
      key: "girls",
      label: "Girls",
      units: categoryUnits.girls,
      color: colors.warning,
    },
    ...(categoryUnits.other > 0
      ? [
          {
            key: "other",
            label: "Other",
            units: categoryUnits.other,
            color: colors.textMuted,
          },
        ]
      : []),
  ];

  // Keep the initial server and browser render consistent
  const awningWidth = hasMounted ? width : 375;

  const awningStripes = Math.min(
    40,
    Math.max(
      8,
      Math.floor((isWide ? awningWidth - 320 : awningWidth - 36) / 40),
    ),
  );

  const patchPadding = isWide ? 26 : 16;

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
      paddingTop: 25,
      paddingBottom: 55,
      paddingHorizontal: isWide ? 42 : 18,
      width: "100%",
      maxWidth: 1480,
      alignSelf: "center",
    },

    // ───────── Shop front ─────────
    shop: {
      marginTop: 14,
      backgroundColor: colors.surface,
      borderRadius: 32,
      borderWidth: 1.5,
      borderColor: colors.accent,
      overflow: "hidden",
    },
    awning: {
      flexDirection: "row",
    },
    awningStripe: {
      flex: 1,
      height: 52,
      borderBottomLeftRadius: 999,
      borderBottomRightRadius: 999,
    },
    shopBody: {
      flexDirection: isWide ? "row" : "column",
      gap: isWide ? 36 : 24,
      padding: isWide ? 32 : 22,
      paddingTop: 22,
    },
    shopLeft: {
      flex: 1,
    },
    shopEyebrow: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
    },
    shopNumber: {
      color: colors.primary,
      fontSize: isWide ? 88 : 68,
      fontWeight: "800",
      letterSpacing: isWide ? -5 : -4,
      lineHeight: isWide ? 92 : 72,
      marginTop: 8,
    },
    shopUnits: {
      color: colors.text,
      fontSize: 18,
      fontWeight: "800",
      letterSpacing: -0.4,
      marginTop: 2,
    },
    shopMetaRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 10,
      marginTop: 14,
    },
    shopMeta: {
      color: colors.textSecondary,
      fontSize: 14,
    },
    statusPill: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 999,
    },
    statusPillText: {
      fontSize: 12,
      fontWeight: "800",
    },
    shopRight: {
      flex: 1,
      justifyContent: "center",
    },
    shelfTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
    },
    shelfSubtitle: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 3,
    },
    shelfBar: {
      flexDirection: "row",
      height: 22,
      gap: 3,
      marginTop: 16,
      borderRadius: 11,
      overflow: "hidden",
      backgroundColor: colors.border,
    },
    shelfSegment: {
      height: 22,
    },
    legend: {
      marginTop: 16,
      gap: 10,
    },
    legendRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    legendDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    legendLabel: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
      fontWeight: "700",
    },
    legendValue: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: "700",
    },

    // ───────── Section headings ─────────
    sectionHeader: {
      marginTop: 40,
      marginBottom: 18,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 26,
      fontWeight: "800",
      letterSpacing: -1,
    },
    sectionSubtitle: {
      color: colors.textSecondary,
      fontSize: 14,
      marginTop: 4,
    },
    stitchRow: {
      flexDirection: "row",
      gap: 4,
      marginTop: 12,
    },
    stitch: {
      width: 9,
      height: 3,
      borderRadius: 2,
      backgroundColor: colors.accentDark,
    },

    // ───────── Product list: a sewn-on patch ─────────
    patchOuter: {
      backgroundColor: colors.accentBackground,
      borderRadius: 38,
      borderWidth: 1,
      borderColor: colors.accent,
      padding: 8,
    },
    patchInner: {
      backgroundColor: colors.surface,
      borderRadius: 30,
      borderWidth: 2,
      borderStyle: "dashed",
      borderColor: colors.accentDark,
      paddingHorizontal: patchPadding,
      paddingTop: 22,
      paddingBottom: 8,
    },
    panelHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
      marginBottom: 18,
    },
    panelTitle: {
      color: colors.text,
      fontSize: 19,
      fontWeight: "800",
      letterSpacing: -0.5,
    },
    panelSubtitle: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 3,
    },
    countPill: {
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 999,
      backgroundColor: colors.accentBackground,
    },
    countPillText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: "800",
    },

    // Empty state
    emptyState: {
      alignItems: "center",
      paddingVertical: 48,
    },
    emptyIcon: {
      width: 68,
      height: 68,
      borderRadius: 34,
      borderWidth: 2,
      borderStyle: "dashed",
      borderColor: colors.accent,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 18,
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "800",
    },
    emptyDescription: {
      color: colors.textSecondary,
      fontSize: 14,
      marginTop: 6,
      textAlign: "center",
    },

    footer: {
      flexDirection: "row",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 44,
      paddingTop: 18,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    footerText: {
      color: colors.textMuted,
      fontSize: 12,
    },
  });

  if (!hasMounted) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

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

          {/* Shop front */}
          <View style={styles.shop}>
            <View style={styles.awning}>
              {Array.from({ length: awningStripes }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.awningStripe,
                    {
                      backgroundColor:
                        i % 2 === 0 ? colors.primary : colors.accent,
                    },
                  ]}
                />
              ))}
            </View>

            <View style={styles.shopBody}>
              <View style={styles.shopLeft}>
                <Text style={styles.shopEyebrow}>Your stockroom</Text>
                <Text style={styles.shopNumber}>{totalUnits}</Text>
                <Text style={styles.shopUnits}>units on the shelves</Text>

                <View style={styles.shopMetaRow}>
                  <Text style={styles.shopMeta}>
                    {products.length} products
                  </Text>

                  <View
                    style={[
                      styles.statusPill,
                      {
                        backgroundColor:
                          lowStockCount > 0
                            ? colors.dangerBackground
                            : colors.successBackground,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        {
                          color:
                            lowStockCount > 0 ? colors.danger : colors.success,
                        },
                      ]}
                    >
                      {lowStockCount > 0
                        ? `${lowStockCount} running low`
                        : "All well stocked"}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.shopRight}>
                <Text style={styles.shelfTitle}>Stock by age range</Text>
                <Text style={styles.shelfSubtitle}>
                  Where your units sit, newborn to teens
                </Text>

                <View style={styles.shelfBar}>
                  {shelfRanges
                    .filter((range) => range.units > 0)
                    .map((range) => (
                      <View
                        key={range.key}
                        style={[
                          styles.shelfSegment,
                          { flex: range.units, backgroundColor: range.color },
                        ]}
                      />
                    ))}
                </View>

                <View style={styles.legend}>
                  {shelfRanges.map((range) => (
                    <View key={range.key} style={styles.legendRow}>
                      <View
                        style={[
                          styles.legendDot,
                          { backgroundColor: range.color },
                        ]}
                      />
                      <Text style={styles.legendLabel}>{range.label}</Text>
                      <Text style={styles.legendValue}>
                        {range.units} units
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Inventory Summary</Text>
            <Text style={styles.sectionSubtitle}>
              Current product and stock totals
            </Text>
            <View style={styles.stitchRow}>
              {Array.from({ length: STITCHES }).map((_, i) => (
                <View key={i} style={styles.stitch} />
              ))}
            </View>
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
              Search, edit and adjust stock for every garment
            </Text>
            <View style={styles.stitchRow}>
              {Array.from({ length: STITCHES }).map((_, i) => (
                <View key={i} style={styles.stitch} />
              ))}
            </View>
          </View>

          {/* Product list */}
          <View style={styles.patchOuter}>
            <View style={styles.patchInner}>
              <View style={styles.panelHeader}>
                <View>
                  <Text style={styles.panelTitle}>All garments</Text>
                  <Text style={styles.panelSubtitle}>
                    {filteredProducts.length} products found
                  </Text>
                </View>

                <View style={styles.countPill}>
                  <Text style={styles.countPillText}>
                    {filteredProducts.length} / {products.length}
                  </Text>
                </View>
              </View>

              <ProductSearch
                value={search}
                onChangeText={setSearch}
                categories={availableCategories}
                sizes={availableSizes}
                colors={availableColors}
                selectedCategory={selectedCategory}
                selectedSize={selectedSize}
                selectedColor={selectedColor}
                stockFilter={stockFilter}
                onCategoryChange={setSelectedCategory}
                onSizeChange={setSelectedSize}
                onColorChange={setSelectedColor}
                onStockFilterChange={setStockFilter}
                onClearFilters={clearFilters}
              />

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
                    <Search size={26} color={colors.primary} />
                  </View>

                  <Text style={styles.emptyTitle}>No products found</Text>

                  <Text style={styles.emptyDescription}>
                    Try changing your search or filters.
                  </Text>
                </View>
              )}
            </View>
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
