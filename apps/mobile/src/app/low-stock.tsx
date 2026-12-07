import React, { useEffect, useMemo, useState } from "react";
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
  Minus,
  CheckCircle2,
  Boxes,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useInventory } from "../context/InventoryContext";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

export default function LowStockScreen() {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const { products, adjustVariantStock } = useInventory();

  const [isWide, setIsWide] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [thresholdText, setThresholdText] = useState("5");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setHasMounted(true);
    setIsWide(width >= 900);
  }, [width]);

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

  const filteredItems = lowStockItems.filter((item) => {
    const query = search.trim().toLowerCase();

    return (
      !query ||
      item.productName.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.size.toLowerCase().includes(query) ||
      item.color.toLowerCase().includes(query)
    );
  });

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
      paddingTop: 25,
      paddingBottom: 55,
      paddingHorizontal: isWide ? 42 : 18,
      width: "100%",
      maxWidth: 1480,
      alignSelf: "center",
    },
    intro: { marginTop: 24, marginBottom: 22 },
    introTitle: {
      color: colors.text,
      fontSize: 27,
      fontWeight: "800",
      letterSpacing: -1,
    },
    introSubtitle: {
      color: colors.textSecondary,
      fontSize: 14,
      marginTop: 6,
      lineHeight: 21,
    },
    alertBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 19,
      borderRadius: 19,
      backgroundColor: colors.dangerBackground,
      borderWidth: 1,
      borderColor: `${colors.danger}35`,
      marginBottom: 18,
    },
    alertIcon: {
      width: 45,
      height: 45,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: `${colors.danger}18`,
    },
    alertTitle: {
      color: colors.danger,
      fontSize: 15,
      fontWeight: "800",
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
      backgroundColor: colors.surface,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 18,
    },
    statLabel: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },
    statValue: {
      color: colors.text,
      fontSize: 27,
      fontWeight: "800",
      marginTop: 7,
    },
    section: { marginTop: 34 },
    sectionTitle: {
      color: colors.text,
      fontSize: 21,
      fontWeight: "800",
      letterSpacing: -0.5,
    },
    sectionSubtitle: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 4,
    },
    controls: {
      flexDirection: isWide ? "row" : "column",
      gap: 12,
      marginTop: 18,
      marginBottom: 18,
    },
    thresholdBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 13,
      minHeight: 49,
      borderRadius: 13,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    thresholdLabel: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    thresholdInput: {
      width: 55,
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
      textAlign: "center",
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
      outlineStyle: "none",
    } as any,
    list: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: isWide ? 18 : 12,
    },
    item: {
      flexDirection: isWide ? "row" : "column",
      alignItems: isWide ? "center" : "stretch",
      gap: 14,
      paddingVertical: 16,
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
      width: 45,
      height: 45,
      borderRadius: 13,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    productInfo: { flex: 1, minWidth: 0 },
    productName: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "800",
    },
    variantText: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 5,
    },
    categoryText: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 4,
    },
    stockStatus: {
      alignSelf: "flex-start",
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      marginTop: 6,
    },
    stockStatusText: { fontSize: 10, fontWeight: "800" },
    itemActions: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      paddingLeft: isWide ? 0 : 57,
    },
    quantityInfo: { minWidth: 70 },
    quantityLabel: {
      color: colors.textMuted,
      fontSize: 10,
      fontWeight: "600",
    },
    quantityValue: {
      color: colors.text,
      fontSize: 23,
      fontWeight: "800",
      marginTop: 2,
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
    },
    adjustButtonText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "800",
    },
    empty: {
      alignItems: "center",
      paddingVertical: 50,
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
      fontWeight: "800",
    },
    emptyDescription: {
      color: colors.textSecondary,
      fontSize: 13,
      textAlign: "center",
      marginTop: 7,
      lineHeight: 20,
    },
  });

  if (!hasMounted) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  return (
    <View style={styles.app}>
      <Sidebar activePage="Low Stock" isWide={isWide} />

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Low Stock Alerts"
          subtitle="Find garments that need restocking"
        />

        {!isWide && <Sidebar activePage="Low Stock" isWide={false} />}

        <View style={styles.intro}>
          <Text style={styles.introTitle}>Restock before you run out.</Text>
          <Text style={styles.introSubtitle}>
            Monitor low quantities by product, size, and color.
          </Text>
        </View>

        <View style={styles.alertBanner}>
          <View style={styles.alertIcon}>
            <AlertTriangle size={22} color={colors.danger} />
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
                : `Showing variants with ${threshold} or fewer pieces.`}
            </Text>
          </View>
        </View>

        <View style={styles.stats}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Low-stock variants</Text>
            <Text style={styles.statValue}>{lowStockItems.length}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Out of stock</Text>
            <Text style={[styles.statValue, { color: colors.danger }]}>
              {outOfStockCount}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Units remaining</Text>
            <Text style={styles.statValue}>{totalLowUnits}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Restock list</Text>
          <Text style={styles.sectionSubtitle}>
            Adjust the alert level or quickly update quantities
          </Text>

          <View style={styles.controls}>
            <View style={styles.thresholdBox}>
              <Text style={styles.thresholdLabel}>Alert below</Text>
              <TextInput
                value={thresholdText}
                onChangeText={(value) =>
                  setThresholdText(value.replace(/[^0-9]/g, ""))
                }
                keyboardType="number-pad"
                maxLength={4}
                style={styles.thresholdInput}
              />
              <Text style={styles.thresholdLabel}>pieces</Text>
            </View>

            <View style={styles.searchBox}>
              <Search size={17} color={colors.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search product, size, color..."
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
            </View>
          </View>

          <View style={styles.list}>
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => {
                const isOut = item.quantity === 0;

                return (
                  <View
                    key={`${item.productId}-${item.variantId}`}
                    style={styles.item}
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
                              {
                                color: isOut ? colors.danger : colors.warning,
                              },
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
                        >
                          <Plus size={14} color={colors.primary} />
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
                        >
                          <Plus size={14} color={colors.primary} />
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
      </ScrollView>
    </View>
  );
}
