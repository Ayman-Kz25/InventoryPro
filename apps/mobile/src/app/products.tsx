import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Alert,
} from "react-native";
import { Search, Layers3, Package, ArrowUpRight } from "lucide-react-native";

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
      if (key === "newborn" || key === "boys" || key === "girls") {
        acc[key] += units;
      } else {
        acc.other += units;
      }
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

  const styles = createStyles(colors, isWide, lowStockCount > 0);
  const populatedRanges = shelfRanges.filter((range) => range.units > 0);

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

          <View style={styles.hero}>
            <View style={styles.heroCopy}>
              <View style={styles.heroEyebrowRow}>
                <View style={styles.heroEyebrowMark} />
                <Text style={styles.heroEyebrow}>THREADSTOCK / STOCKROOM</Text>
              </View>
              <Text style={styles.heroTitle}>Your garments, in order.</Text>
              <Text style={styles.heroDescription}>
                Manage every product, keep an eye on variant quantities, and
                spot stock that needs attention.
              </Text>
              <View style={styles.heroFootnote}>
                <Package size={14} color="#D9CDE8" />
                <Text style={styles.heroFootnoteText}>
                  {products.length} products in your catalogue
                </Text>
              </View>
            </View>

            <View style={styles.heroMetric}>
              <Text style={styles.metricLabel}>TOTAL UNITS</Text>
              <Text style={styles.metricValue}>
                {totalUnits.toLocaleString()}
              </Text>
              <View style={styles.metricDivider} />
              <View style={styles.metricStatusRow}>
                <View style={styles.metricStatusDot} />
                <Text style={styles.metricStatusText}>
                  {lowStockCount > 0
                    ? `${lowStockCount} variants at low or zero stock`
                    : "All stock levels look good"}
                </Text>
              </View>
            </View>
            <View pointerEvents="none" style={styles.heroDecoration} />
          </View>

          <View style={styles.overviewGrid}>
            <View style={styles.categoryCard}>
              <View style={styles.cardHeadingRow}>
                <View style={styles.cardIcon}>
                  <Layers3 size={17} color={colors.primary} />
                </View>
                <View style={styles.cardHeadingCopy}>
                  <Text style={styles.cardTitle}>Stock by category</Text>
                  <Text style={styles.cardSubtitle}>
                    Current unit distribution
                  </Text>
                </View>
                <Text style={styles.categoryTotal}>
                  {totalUnits.toLocaleString()} units
                </Text>
              </View>

              <View style={styles.rangeBar}>
                {populatedRanges.length > 0 && totalUnits > 0 ? (
                  populatedRanges.map((range) => (
                    <View
                      key={range.key}
                      style={[
                        styles.rangeSegment,
                        {
                          flex: range.units,
                          backgroundColor: range.color,
                        },
                      ]}
                    />
                  ))
                ) : (
                  <View style={styles.emptyRangeSegment} />
                )}
              </View>

              <View style={styles.rangeLegend}>
                {shelfRanges.map((range) => (
                  <View key={range.key} style={styles.legendItem}>
                    <View
                      style={[
                        styles.legendDot,
                        { backgroundColor: range.color },
                      ]}
                    />
                    <Text style={styles.legendLabel}>{range.label}</Text>
                    <Text style={styles.legendValue}>
                      {range.units.toLocaleString()}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.attentionCard}>
              <View style={styles.attentionTopRow}>
                <Text style={styles.attentionLabel}>STOCK CHECK</Text>
                <ArrowUpRight size={16} color={colors.textMuted} />
              </View>
              <Text style={styles.attentionNumber}>{lowStockCount}</Text>
              <Text style={styles.attentionTitle}>Variants need attention</Text>
              <Text style={styles.attentionDescription}>
                {lowStockCount > 0
                  ? "Review low and out-of-stock variants in your catalogue."
                  : "There are no variants at or below your low-stock threshold."}
              </Text>
              <View style={styles.attentionRule}>
                <View
                  style={[
                    styles.attentionRuleFill,
                    {
                      width: lowStockCount > 0 ? "100%" : "18%",
                      backgroundColor:
                        lowStockCount > 0 ? colors.warning : colors.success,
                    },
                  ]}
                />
              </View>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeadingCopy}>
              <Text style={styles.sectionKicker}>PERFORMANCE SNAPSHOT</Text>
              <Text style={styles.sectionTitle}>Inventory summary</Text>
              <Text style={styles.sectionSubtitle}>
                A quick count of your catalogue and current stock.
              </Text>
            </View>
            <View style={styles.stitchRow}>
              {Array.from({ length: STITCHES }).map((_, index) => (
                <View key={index} style={styles.stitch} />
              ))}
            </View>
          </View>

          <ProductStats
            totalProducts={products.length}
            totalUnits={totalUnits}
            lowStockCount={lowStockCount}
            isWide={isWide}
          />

          <View style={[styles.sectionHeader, styles.catalogueSectionHeader]}>
            <View style={styles.sectionHeadingCopy}>
              <Text style={styles.sectionKicker}>PRODUCT MANAGEMENT</Text>
              <Text style={styles.sectionTitle}>Product catalogue</Text>
              <Text style={styles.sectionSubtitle}>
                Search garments, filter variants, and update stock quantities.
              </Text>
            </View>
            <View style={styles.catalogueCount}>
              <Text style={styles.catalogueCountValue}>
                {filteredProducts.length}
              </Text>
              <Text style={styles.catalogueCountLabel}>MATCHING</Text>
            </View>
          </View>

          <View style={styles.listPanel}>
            <View style={styles.panelHeader}>
              <View style={styles.panelHeadingLeft}>
                <Text style={styles.panelTitle}>All garments</Text>
                <Text style={styles.panelSubtitle}>
                  Showing {filteredProducts.length} of {products.length}{" "}
                  products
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
                  <Search size={22} color={colors.primary} />
                </View>
                <Text style={styles.emptyTitle}>No garments found</Text>
                <Text style={styles.emptyDescription}>
                  Try another search term or adjust your category, size, colour,
                  or stock filters.
                </Text>
              </View>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerBrand}>THREADSTOCK</Text>
            <Text style={styles.footerCaption}>GARMENT INVENTORY</Text>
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

function createStyles(
  colors: ReturnType<typeof useAppTheme>["colors"],
  isWide: boolean,
  hasLowStock: boolean,
) {
  return StyleSheet.create({
    app: {
      flex: 1,
      flexDirection: "row",
      backgroundColor: colors.background,
    },
    main: { flex: 1, minWidth: 0 },
    content: {
      width: "100%",
      maxWidth: 1500,
      alignSelf: "center",
      paddingHorizontal: isWide ? 38 : 17,
      paddingTop: isWide ? 25 : 15,
      paddingBottom: 48,
    },
    hero: {
      position: "relative",
      overflow: "hidden",
      flexDirection: isWide ? "row" : "column",
      alignItems: isWide ? "center" : "stretch",
      justifyContent: "space-between",
      gap: isWide ? 30 : 22,
      marginTop: 20,
      padding: isWide ? 30 : 22,
      borderRadius: 25,
      backgroundColor: colors.navy,
    },
    heroCopy: { flex: 1, zIndex: 1 },
    heroEyebrowRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
    },
    heroEyebrowMark: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: colors.accentDark,
    },
    heroEyebrow: {
      color: "#D9CDE8",
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1.7,
    },
    heroTitle: {
      color: "#FFFFFF",
      fontSize: isWide ? 31 : 26,
      lineHeight: isWide ? 38 : 33,
      fontWeight: "800",
      letterSpacing: -0.9,
      marginTop: 13,
    },
    heroDescription: {
      maxWidth: 510,
      color: "#D0C8DA",
      fontSize: 13,
      lineHeight: 20,
      marginTop: 8,
    },
    heroFootnote: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 20,
    },
    heroFootnoteText: {
      color: "#E2D9EC",
      fontSize: 11,
      fontWeight: "700",
    },
    heroMetric: {
      width: isWide ? 235 : "100%",
      minWidth: 0,
      padding: 19,
      borderRadius: 18,
      backgroundColor: "#453A56",
      borderWidth: 1,
      borderColor: "#625473",
      zIndex: 1,
    },
    metricLabel: {
      color: "#D6CDE0",
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1.1,
    },
    metricValue: {
      color: "#FFFFFF",
      fontSize: 39,
      lineHeight: 46,
      fontWeight: "800",
      letterSpacing: -1.5,
      marginTop: 5,
    },
    metricDivider: {
      height: 1,
      backgroundColor: "#675B75",
      marginTop: 12,
      marginBottom: 11,
    },
    metricStatusRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    metricStatusDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: hasLowStock ? "#E7BD79" : "#8BD2A3",
    },
    metricStatusText: {
      flex: 1,
      color: "#F2EAF8",
      fontSize: 10,
      lineHeight: 15,
      fontWeight: "700",
    },
    heroDecoration: {
      position: "absolute",
      width: 190,
      height: 190,
      borderRadius: 95,
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.07)",
      right: isWide ? 205 : -85,
      top: -105,
    },
    overviewGrid: {
      flexDirection: isWide ? "row" : "column",
      alignItems: "stretch",
      gap: 13,
      marginTop: 14,
    },
    categoryCard: {
      flex: 1,
      minWidth: 0,
      padding: isWide ? 20 : 17,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardHeadingRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    cardIcon: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    cardHeadingCopy: { flex: 1, minWidth: 0 },
    cardTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "800",
    },
    cardSubtitle: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 3,
    },
    categoryTotal: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: "700",
    },
    rangeBar: {
      flexDirection: "row",
      height: 10,
      gap: 3,
      marginTop: 19,
      borderRadius: 8,
      overflow: "hidden",
      backgroundColor: colors.surfaceSecondary,
    },
    rangeSegment: { height: 10, minWidth: 3 },
    emptyRangeSegment: {
      flex: 1,
      height: 10,
      backgroundColor: colors.surfaceSecondary,
    },
    rangeLegend: {
      flexDirection: "row",
      flexWrap: "wrap",
      columnGap: 17,
      rowGap: 10,
      marginTop: 15,
    },
    legendItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    legendDot: { width: 7, height: 7, borderRadius: 4 },
    legendLabel: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: "600",
    },
    legendValue: {
      color: colors.text,
      fontSize: 10,
      fontWeight: "800",
      fontVariant: ["tabular-nums"],
    },
    attentionCard: {
      width: isWide ? 255 : "100%",
      padding: 18,
      borderRadius: 20,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    attentionTopRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    attentionLabel: {
      color: colors.textMuted,
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.2,
    },
    attentionNumber: {
      color: hasLowStock ? colors.warning : colors.success,
      fontSize: 31,
      lineHeight: 37,
      fontWeight: "800",
      marginTop: 10,
    },
    attentionTitle: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
      marginTop: 1,
    },
    attentionDescription: {
      color: colors.textSecondary,
      fontSize: 10,
      lineHeight: 15,
      marginTop: 5,
    },
    attentionRule: {
      height: 4,
      borderRadius: 4,
      backgroundColor: colors.border,
      overflow: "hidden",
      marginTop: 14,
    },
    attentionRuleFill: { height: 4, borderRadius: 4 },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-end",
      gap: 15,
      marginTop: 30,
      marginBottom: 14,
    },
    sectionHeadingCopy: { flex: 1, minWidth: 0 },
    sectionKicker: {
      color: colors.primary,
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.5,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: isWide ? 23 : 21,
      lineHeight: isWide ? 29 : 27,
      fontWeight: "800",
      letterSpacing: -0.6,
      marginTop: 5,
    },
    sectionSubtitle: {
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 4,
    },
    stitchRow: {
      flexDirection: "row",
      gap: 4,
      paddingBottom: 4,
    },
    stitch: {
      width: 7,
      height: 3,
      borderRadius: 2,
      backgroundColor: colors.accentDark,
    },
    catalogueSectionHeader: { marginTop: 34 },
    catalogueCount: {
      minWidth: 59,
      paddingHorizontal: 10,
      paddingVertical: 8,
      alignItems: "center",
      borderRadius: 12,
      backgroundColor: colors.accentBackground,
    },
    catalogueCountValue: {
      color: colors.primary,
      fontSize: 17,
      fontWeight: "800",
    },
    catalogueCountLabel: {
      color: colors.textMuted,
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 0.8,
      marginTop: 1,
    },
    listPanel: {
      padding: isWide ? 21 : 13,
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    panelHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 15,
    },
    panelHeadingLeft: { flex: 1, minWidth: 0 },
    panelTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "800",
    },
    panelSubtitle: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 4,
    },
    countPill: {
      backgroundColor: colors.accentBackground,
      paddingVertical: 7,
      paddingHorizontal: 11,
      borderRadius: 999,
    },
    countText: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: "800",
      fontVariant: ["tabular-nums"],
    },
    emptyState: {
      alignItems: "center",
      paddingVertical: 43,
      paddingHorizontal: 16,
    },
    emptyIcon: {
      width: 55,
      height: 55,
      borderRadius: 17,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 13,
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
    },
    emptyDescription: {
      maxWidth: 330,
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 6,
      textAlign: "center",
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 30,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    footerBrand: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1.1,
    },
    footerCaption: {
      color: colors.textMuted,
      fontSize: 9,
      fontWeight: "700",
      letterSpacing: 0.8,
    },
  });
}
