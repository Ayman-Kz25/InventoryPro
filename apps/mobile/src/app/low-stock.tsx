import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import {
  AlertTriangle,
  Package,
  Search,
  Plus,
  CheckCircle2,
  Boxes,
  RefreshCw,
  TrendingDown,
  Shirt,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useInventory } from "../context/InventoryContext";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

export default function LowStockScreen() {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const { products, adjustVariantStock } = useInventory();

  const [thresholdText, setThresholdText] = useState("5");
  const [search, setSearch] = useState("");

  const isWide = width >= 980;
  const isCompact = width < 560;

  const thresholdValue = Number(thresholdText);
  const threshold =
    Number.isInteger(thresholdValue) && thresholdValue >= 0
      ? Math.min(thresholdValue, 9999)
      : 5;

  const lowStockItems = useMemo(() => {
    return products.flatMap((product) =>
      product.variants
        .filter((variant) => variant.quantity <= threshold)
        .map((variant) => ({
          productId: product.id,
          productName: product.name,
          category: product.category,
          variantId: variant.id,
          size: variant.size,
          color: variant.color,
          quantity: variant.quantity,
        })),
    );
  }, [products, threshold]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return lowStockItems.filter(
      (item) =>
        !query ||
        item.productName.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.size.toLowerCase().includes(query) ||
        item.color.toLowerCase().includes(query),
    );
  }, [lowStockItems, search]);

  const outOfStockCount = lowStockItems.filter(
    (item) => item.quantity === 0,
  ).length;
  const totalLowUnits = lowStockItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  const styles = StyleSheet.create({
    app: {
      flex: 1,
      flexDirection: "row",
      backgroundColor: colors.background,
    },
    main: { flex: 1 },
    content: {
      width: "100%",
      maxWidth: 1500,
      alignSelf: "center",
      paddingHorizontal: isWide ? 38 : 17,
      paddingTop: isWide ? 25 : 15,
      paddingBottom: 48,
    },
    intro: { marginTop: 25, marginBottom: 20 },
    eyebrow: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 1.8,
      marginBottom: 8,
    },
    introTitle: {
      color: colors.text,
      fontSize: isCompact ? 25 : 31,
      fontWeight: "900",
      letterSpacing: -1,
    },
    introSubtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 7,
      lineHeight: 20,
    },
    alertBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: isCompact ? 15 : 19,
      borderRadius: 19,
      backgroundColor:
        lowStockItems.length === 0
          ? colors.successBackground
          : colors.dangerBackground,
      borderWidth: 1,
      borderColor: lowStockItems.length === 0 ? colors.success : colors.danger,
      marginBottom: 17,
    },
    alertIcon: {
      width: 46,
      height: 46,
      borderRadius: 15,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor:
        lowStockItems.length === 0 ? colors.surface : `${colors.danger}18`,
    },
    alertTitle: {
      color: lowStockItems.length === 0 ? colors.success : colors.danger,
      fontSize: 14,
      fontWeight: "900",
    },
    alertDescription: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 4,
      lineHeight: 18,
    },
    stats: {
      flexDirection: isWide ? "row" : "column",
      gap: 12,
    },
    statCard: {
      flex: 1,
      minHeight: 112,
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 18,
    },
    statTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    statIcon: {
      width: 34,
      height: 34,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentBackground,
    },
    statLabel: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
    },
    statValue: {
      color: colors.text,
      fontSize: 27,
      fontWeight: "900",
      marginTop: 8,
    },
    section: { marginTop: 32 },
    sectionHeader: {
      flexDirection: isWide ? "row" : "column",
      alignItems: isWide ? "center" : "flex-start",
      justifyContent: "space-between",
      gap: 12,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: "900",
      letterSpacing: -0.5,
    },
    sectionSubtitle: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 5,
      lineHeight: 18,
    },
    controls: {
      flexDirection: isWide ? "row" : "column",
      gap: 11,
      marginTop: 18,
      marginBottom: 14,
    },
    thresholdBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      paddingHorizontal: 13,
      minHeight: 49,
      borderRadius: 13,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    thresholdLabel: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "800",
    },
    thresholdInput: {
      width: 48,
      color: colors.text,
      fontSize: 15,
      fontWeight: "900",
      textAlign: "center",
      paddingVertical: 7,
      outlineStyle: "none",
    } as any,
    searchBox: {
      flex: 1,
      minHeight: 49,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 14,
      backgroundColor: colors.surface,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      color: colors.text,
      fontSize: 13,
      paddingVertical: 11,
      outlineStyle: "none",
    } as any,
    resultCount: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      marginBottom: 10,
    },
    list: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: isWide ? 18 : 13,
    },
    item: {
      flexDirection: isWide ? "row" : "column",
      alignItems: isWide ? "center" : "stretch",
      gap: 14,
      paddingVertical: 17,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    itemMain: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    productIcon: {
      width: 46,
      height: 46,
      borderRadius: 14,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    productInfo: { flex: 1, minWidth: 0 },
    productName: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "900",
    },
    variantText: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 5,
    },
    categoryText: {
      color: colors.textMuted,
      fontSize: 10,
      marginTop: 4,
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    stockStatus: {
      alignSelf: "flex-start",
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 7,
      marginTop: 8,
    },
    stockStatusText: { fontSize: 9, fontWeight: "900", letterSpacing: 0.6 },
    itemActions: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      paddingLeft: isWide ? 0 : 58,
    },
    quantityInfo: { minWidth: 78 },
    quantityLabel: {
      color: colors.textMuted,
      fontSize: 9,
      fontWeight: "800",
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    quantityValue: {
      color: colors.text,
      fontSize: 23,
      fontWeight: "900",
      marginTop: 3,
    },
    actionButtons: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
    },
    adjustButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
      paddingHorizontal: 12,
      minHeight: 38,
      borderRadius: 10,
      backgroundColor: colors.accentBackground,
      borderWidth: 1,
      borderColor: colors.border,
    },
    adjustButtonText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "900",
    },
    empty: {
      alignItems: "center",
      paddingVertical: 48,
      paddingHorizontal: 20,
    },
    emptyIcon: {
      width: 64,
      height: 64,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.successBackground,
      marginBottom: 15,
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "900",
    },
    emptyDescription: {
      color: colors.textSecondary,
      fontSize: 12,
      textAlign: "center",
      marginTop: 7,
      lineHeight: 19,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 9,
      paddingTop: 15,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    footerBrand: { flexDirection: "row", alignItems: "center", gap: 8 },
    footerMark: {
      width: 25,
      height: 25,
      borderRadius: 8,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    footerBrandText: {
      color: colors.textSecondary,
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.2,
    },
    footerCaption: {
      color: colors.textMuted,
      fontSize: 8,
      fontWeight: "700",
      letterSpacing: 0.8,
    },
  });

  return (
    <View style={styles.app}>
      {isWide && <Sidebar activePage="Low Stock" isWide />}

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Header
          title="Low Stock Alerts"
          subtitle="Find garments that need restocking"
        />

        {!isWide && (
          <View style={{ marginTop: 14 }}>
            <Sidebar activePage="Low Stock" isWide={false} />
          </View>
        )}

        <View style={styles.intro}>
          <Text style={styles.eyebrow}>INVENTORY CONTROL</Text>
          <Text style={styles.introTitle}>Restock before you run out.</Text>
          <Text style={styles.introSubtitle}>
            Monitor garment quantities by product, size, and color. Update stock
            directly from this list.
          </Text>
        </View>

        <View style={styles.alertBanner}>
          <View style={styles.alertIcon}>
            {lowStockItems.length === 0 ? (
              <CheckCircle2 size={22} color={colors.success} />
            ) : (
              <AlertTriangle size={22} color={colors.danger} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.alertTitle}>
              {lowStockItems.length === 0
                ? "Your stock is looking good"
                : `${lowStockItems.length} variants need attention`}
            </Text>
            <Text style={styles.alertDescription}>
              {outOfStockCount > 0
                ? `${outOfStockCount} variants are completely out of stock.`
                : `Alert level is currently set to ${threshold} pieces or fewer.`}
            </Text>
          </View>
        </View>

        <View style={styles.stats}>
          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statLabel}>LOW-STOCK VARIANTS</Text>
              <View style={styles.statIcon}>
                <Boxes size={17} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.statValue}>{lowStockItems.length}</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statLabel}>OUT OF STOCK</Text>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: colors.dangerBackground },
                ]}
              >
                <TrendingDown size={17} color={colors.danger} />
              </View>
            </View>
            <Text style={[styles.statValue, { color: colors.danger }]}>
              {outOfStockCount}
            </Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statLabel}>UNITS REMAINING</Text>
              <View style={styles.statIcon}>
                <Package size={17} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.statValue}>{totalLowUnits}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Restock list</Text>
              <Text style={styles.sectionSubtitle}>
                Change the alert level, search variants, and add stock.
              </Text>
            </View>
            <Pressable
              onPress={() => {
                setThresholdText("5");
                setSearch("");
              }}
              style={styles.adjustButton}
              accessibilityRole="button"
            >
              <RefreshCw size={13} color={colors.primary} />
              <Text style={styles.adjustButtonText}>Reset filters</Text>
            </Pressable>
          </View>

          <View style={styles.controls}>
            <View style={styles.thresholdBox}>
              <Text style={styles.thresholdLabel}>ALERT AT</Text>
              <TextInput
                value={thresholdText}
                onChangeText={(value) =>
                  setThresholdText(value.replace(/[^0-9]/g, ""))
                }
                keyboardType="number-pad"
                maxLength={4}
                style={styles.thresholdInput}
                accessibilityLabel="Low stock alert threshold"
              />
              <Text style={styles.thresholdLabel}>PIECES</Text>
            </View>

            <View style={styles.searchBox}>
              <Search size={17} color={colors.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search product, size, color..."
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
                autoCapitalize="none"
              />
            </View>
          </View>

          <Text style={styles.resultCount}>
            SHOWING {filteredItems.length} OF {lowStockItems.length} FLAGGED
            VARIANTS
          </Text>

          <View style={styles.list}>
            {filteredItems.length > 0 ? (
              filteredItems.map((item, index) => {
                const isOut = item.quantity === 0;
                return (
                  <View
                    key={`${item.productId}-${item.variantId}`}
                    style={[
                      styles.item,
                      index === filteredItems.length - 1 && {
                        borderBottomWidth: 0,
                      },
                    ]}
                  >
                    <View style={styles.itemMain}>
                      <View style={styles.productIcon}>
                        <Package size={20} color={colors.primary} />
                      </View>
                      <View style={styles.productInfo}>
                        <Text style={styles.productName} numberOfLines={1}>
                          {item.productName}
                        </Text>
                        <Text style={styles.variantText}>
                          {item.size} · {item.color}
                        </Text>
                        <Text style={styles.categoryText}>{item.category}</Text>
                        <View
                          style={[
                            styles.stockStatus,
                            {
                              backgroundColor: isOut
                                ? colors.dangerBackground
                                : colors.warningBackground,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.stockStatusText,
                              { color: isOut ? colors.danger : colors.warning },
                            ]}
                          >
                            {isOut ? "OUT OF STOCK" : "LOW STOCK"}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.itemActions}>
                      <View style={styles.quantityInfo}>
                        <Text style={styles.quantityLabel}>Remaining</Text>
                        <Text
                          style={[
                            styles.quantityValue,
                            { color: isOut ? colors.danger : colors.text },
                          ]}
                        >
                          {item.quantity}
                        </Text>
                      </View>
                      <View style={styles.actionButtons}>
                        <Pressable
                          onPress={() =>
                            adjustVariantStock(
                              item.productId,
                              item.variantId,
                              5,
                              "Restock: 5 pieces added from Low Stock Alerts",
                            )
                          }
                          style={styles.adjustButton}
                          accessibilityRole="button"
                          accessibilityLabel={`Add 5 pieces to ${item.productName}, ${item.size}, ${item.color}`}
                        >
                          <Plus size={13} color={colors.primary} />
                          <Text style={styles.adjustButtonText}>5</Text>
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            adjustVariantStock(
                              item.productId,
                              item.variantId,
                              10,
                              "Restock: 10 pieces added from Low Stock Alerts",
                            )
                          }
                          style={styles.adjustButton}
                          accessibilityRole="button"
                          accessibilityLabel={`Add 10 pieces to ${item.productName}, ${item.size}, ${item.color}`}
                        >
                          <Plus size={13} color={colors.primary} />
                          <Text style={styles.adjustButtonText}>10</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <CheckCircle2 size={28} color={colors.success} />
                </View>
                <Text style={styles.emptyTitle}>
                  {lowStockItems.length === 0
                    ? "No low-stock items"
                    : "No matching products"}
                </Text>
                <Text style={styles.emptyDescription}>
                  {lowStockItems.length === 0
                    ? `Every variant has more than ${threshold} pieces in stock.`
                    : "Try changing your search to find another product."}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerBrand}>
            <View style={styles.footerMark}>
              <Shirt size={13} color={colors.primary} />
            </View>
            <Text style={styles.footerBrandText}>THREADSTOCK</Text>
          </View>
          <Text style={styles.footerCaption}>GARMENT INVENTORY</Text>
        </View>
      </ScrollView>
    </View>
  );
}
