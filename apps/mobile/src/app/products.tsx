import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Alert,
} from "react-native";
import { Search, Layers3 } from "lucide-react-native";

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

const LOW_STOCK_THRESHOLD = 5;
const STITCHES = 5;

type ShelfRange = {
  key: string;
  label: string;
  units: number;
  color: string;
};

export default function ProductsScreen() {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const isWide = width >= 980;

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
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSize, setSelectedSize] = useState("All");
  const [selectedColor, setSelectedColor] = useState("All");
  const [stockFilter, setStockFilter] = useState<ProductStockFilter>("all");

  const availableCategories = useMemo(
    () =>
      Array.from(
        new Set(products.map((p) => p.category.trim()).filter(Boolean)),
      ).sort((a, b) => a.localeCompare(b)),
    [products],
  );
  const availableSizes = useMemo(
    () =>
      Array.from(
        new Set(
          products.flatMap((p) =>
            p.variants.map((v) => v.size.trim()).filter(Boolean),
          ),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [products],
  );
  const availableColors = useMemo(
    () =>
      Array.from(
        new Set(
          products.flatMap((p) =>
            p.variants.map((v) => v.color.trim()).filter(Boolean),
          ),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSearch =
        !searchText ||
        product.name.toLowerCase().includes(searchText) ||
        product.category.toLowerCase().includes(searchText) ||
        product.variants.some(
          (v) =>
            v.size.toLowerCase().includes(searchText) ||
            v.color.toLowerCase().includes(searchText),
        );
      const matchesCategory =
        selectedCategory === "All" ||
        product.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesVariant = product.variants.some((variant) => {
        const matchesSize =
          selectedSize === "All" ||
          variant.size.toLowerCase() === selectedSize.toLowerCase();
        const matchesColor =
          selectedColor === "All" ||
          variant.color.toLowerCase() === selectedColor.toLowerCase();
        let matchesStock = true;
        if (stockFilter === "in-stock")
          matchesStock = variant.quantity > LOW_STOCK_THRESHOLD;
        else if (stockFilter === "low-stock")
          matchesStock =
            variant.quantity > 0 && variant.quantity <= LOW_STOCK_THRESHOLD;
        else if (stockFilter === "out-of-stock")
          matchesStock = variant.quantity <= 0;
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

  const totalUnits = products.reduce(
    (total, product) =>
      total +
      product.variants.reduce((sum, variant) => sum + variant.quantity, 0),
    0,
  );
  const lowStockCount = products.reduce(
    (count, product) =>
      count +
      product.variants.filter((v) => v.quantity <= LOW_STOCK_THRESHOLD).length,
    0,
  );

  const categoryUnits = products.reduce(
    (acc, product) => {
      const units = product.variants.reduce(
        (sum, variant) => sum + variant.quantity,
        0,
      );
      const key = product.category.trim().toLowerCase();
      if (key === "newborn" || key === "boys" || key === "girls")
        acc[key] += units;
      else acc.other += units;
      return acc;
    },
    { newborn: 0, boys: 0, girls: 0, other: 0 },
  );

  const shelfRanges: ShelfRange[] = [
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

  function clearFilters() {
    setSelectedCategory("All");
    setSelectedSize("All");
    setSelectedColor("All");
    setStockFilter("all");
  }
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
    if (editingProduct) updateProduct(editingProduct.id, draft);
    else addProduct(draft);
    closeProductModal();
  }
  function handleDeleteProduct(product: Product) {
    Alert.alert(
      "Delete product",
      `Are you sure you want to delete "${product.name}"? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteProduct(product.id),
        },
      ],
    );
  }

  const styles = StyleSheet.create({
    app: { flex: 1, flexDirection: "row", backgroundColor: colors.background },
    main: { flex: 1 },
    content: {
      width: "100%",
      maxWidth: 1500,
      alignSelf: "center",
      paddingHorizontal: isWide ? 38 : 17,
      paddingTop: isWide ? 25 : 15,
      paddingBottom: 48,
    },
    intro: {
      marginTop: 18,
      padding: isWide ? 30 : 22,
      borderRadius: 26,
      backgroundColor: colors.navy,
      overflow: "hidden",
    },
    introTop: {
      flexDirection: isWide ? "row" : "column",
      alignItems: isWide ? "center" : "flex-start",
      justifyContent: "space-between",
      gap: 22,
    },
    introCopy: { flex: 1 },
    eyebrow: {
      color: "#D5C8E7",
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 1.8,
      textTransform: "uppercase",
    },
    introTitle: {
      color: "#FFFFFF",
      fontSize: isWide ? 30 : 25,
      fontWeight: "800",
      letterSpacing: -0.8,
      marginTop: 9,
    },
    introDescription: {
      color: "#D0C9D9",
      fontSize: 13,
      lineHeight: 20,
      marginTop: 7,
      maxWidth: 500,
    },
    totalPanel: {
      minWidth: isWide ? 190 : "100%",
      padding: 17,
      borderRadius: 19,
      backgroundColor: "#453A56",
      borderWidth: 1,
      borderColor: "#625473",
    },
    totalLabel: { color: "#D6CDE0", fontSize: 11, fontWeight: "700" },
    totalNumber: {
      color: "#FFFFFF",
      fontSize: 36,
      fontWeight: "800",
      letterSpacing: -1.4,
      marginTop: 3,
    },
    totalCaption: { color: "#D6CDE0", fontSize: 11, marginTop: 1 },
    statusLine: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginTop: 13,
    },
    statusDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: lowStockCount > 0 ? "#F2B6BE" : "#8BD2A3",
    },
    statusText: { color: "#F2EAF8", fontSize: 11, fontWeight: "700" },
    rangeCard: {
      marginTop: 14,
      padding: 20,
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    rangeHeading: { color: colors.text, fontSize: 15, fontWeight: "800" },
    rangeSubheading: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
    rangeBar: {
      flexDirection: "row",
      height: 12,
      gap: 3,
      marginTop: 17,
      borderRadius: 8,
      overflow: "hidden",
      backgroundColor: colors.border,
    },
    rangeSegment: { height: 12 },
    rangeLegend: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 14,
      marginTop: 15,
    },
    legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
    legendDot: { width: 8, height: 8, borderRadius: 4 },
    legendText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "600",
    },
    sectionHeader: { marginTop: 32, marginBottom: 15 },
    sectionKicker: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1.6,
      textTransform: "uppercase",
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 23,
      fontWeight: "800",
      letterSpacing: -0.7,
      marginTop: 5,
    },
    sectionSubtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 4,
    },
    stitchRow: { flexDirection: "row", gap: 4, marginTop: 11 },
    stitch: {
      width: 8,
      height: 3,
      borderRadius: 2,
      backgroundColor: colors.accentDark,
    },
    listPanel: {
      backgroundColor: colors.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.border,
      padding: isWide ? 22 : 13,
    },
    panelHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 10,
      marginBottom: 16,
    },
    panelTitle: { color: colors.text, fontSize: 17, fontWeight: "800" },
    panelSubtitle: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
    countPill: {
      backgroundColor: colors.accentBackground,
      paddingVertical: 7,
      paddingHorizontal: 11,
      borderRadius: 999,
    },
    countText: { color: colors.primary, fontSize: 11, fontWeight: "800" },
    emptyState: {
      alignItems: "center",
      paddingVertical: 44,
      paddingHorizontal: 16,
    },
    emptyIcon: {
      width: 58,
      height: 58,
      borderRadius: 18,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 14,
    },
    emptyTitle: { color: colors.text, fontSize: 16, fontWeight: "800" },
    emptyDescription: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 6,
      textAlign: "center",
      lineHeight: 19,
    },
    footer: {
      flexDirection: "row",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 32,
      paddingTop: 17,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    footerText: {
      color: colors.textMuted,
      fontSize: 10,
      fontWeight: "700",
      letterSpacing: 0.5,
    },
  });

  return (
    <>
      <View style={styles.app}>
        {isWide && <Sidebar activePage="Products" isWide={isWide} />}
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

          <View style={styles.intro}>
            <View style={styles.introTop}>
              <View style={styles.introCopy}>
                <Text style={styles.eyebrow}>THREADSTOCK / YOUR STOCKROOM</Text>
                <Text style={styles.introTitle}>
                  Every garment, accounted for.
                </Text>
                <Text style={styles.introDescription}>
                  A clear view of your clothing range, available quantities and
                  items that need attention.
                </Text>
              </View>
              <View style={styles.totalPanel}>
                <Text style={styles.totalLabel}>TOTAL UNITS IN STOCK</Text>
                <Text style={styles.totalNumber}>
                  {totalUnits.toLocaleString()}
                </Text>
                <Text style={styles.totalCaption}>
                  {products.length} products in your catalogue
                </Text>
                <View style={styles.statusLine}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>
                    {lowStockCount > 0
                      ? `${lowStockCount} variants need attention`
                      : "Stock levels look good"}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.rangeCard}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 9 }}
            >
              <Layers3 size={17} color={colors.primary} />
              <Text style={styles.rangeHeading}>Stock mix by category</Text>
            </View>
            <Text style={styles.rangeSubheading}>
              Units currently recorded across your garment ranges
            </Text>
            <View style={styles.rangeBar}>
              {shelfRanges
                .filter((range) => range.units > 0)
                .map((range) => (
                  <View
                    key={range.key}
                    style={[
                      styles.rangeSegment,
                      { flex: range.units, backgroundColor: range.color },
                    ]}
                  />
                ))}
            </View>
            <View style={styles.rangeLegend}>
              {shelfRanges.map((range) => (
                <View key={range.key} style={styles.legendItem}>
                  <View
                    style={[styles.legendDot, { backgroundColor: range.color }]}
                  />
                  <Text style={styles.legendText}>
                    {range.label}: {range.units}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionKicker}>At a glance</Text>
            <Text style={styles.sectionTitle}>Inventory summary</Text>
            <Text style={styles.sectionSubtitle}>
              Your current catalogue and stock health.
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
            <Text style={styles.sectionKicker}>Manage your range</Text>
            <Text style={styles.sectionTitle}>Product catalogue</Text>
            <Text style={styles.sectionSubtitle}>
              Find a garment, review its variants, or update its stock.
            </Text>
            <View style={styles.stitchRow}>
              {Array.from({ length: STITCHES }).map((_, i) => (
                <View key={i} style={styles.stitch} />
              ))}
            </View>
          </View>

          <View style={styles.listPanel}>
            <View style={styles.panelHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.panelTitle}>All garments</Text>
                <Text style={styles.panelSubtitle}>
                  {filteredProducts.length} matching products
                </Text>
              </View>
              <View style={styles.countPill}>
                <Text style={styles.countText}>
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
                  <Search size={23} color={colors.primary} />
                </View>
                <Text style={styles.emptyTitle}>No garments found</Text>
                <Text style={styles.emptyDescription}>
                  Try another search term or adjust your category, size, colour
                  or stock filters.
                </Text>
              </View>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>THREADSTOCK</Text>
            <Text style={styles.footerText}>GARMENT INVENTORY</Text>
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
