import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import {
  BarChart3,
  Boxes,
  Package,
  CircleDollarSign,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Clock3,
  Layers,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useInventory } from "../context/InventoryContext";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

const LOW_STOCK_THRESHOLD = 5;

function formatCurrency(value: number) {
  return `Rs. ${Math.round(value).toLocaleString("en-PK")}`;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown date";

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  return `${String(date.getUTCDate()).padStart(2, "0")} ${
    months[date.getUTCMonth()]
  } ${date.getUTCFullYear()}`;
}

export default function ReportsScreen() {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const { products, movements } = useInventory();

  const [isWide, setIsWide] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setIsWide(width >= 900);
    setHasMounted(true);
  }, [width]);

  const report = useMemo(() => {
    let totalUnits = 0;
    let totalVariants = 0;
    let lowStockVariants = 0;
    let outOfStockVariants = 0;
    let stockValue = 0;

    const categories: Record<
      string,
      { units: number; value: number; products: number }
    > = {};

    products.forEach((product) => {
      const category = product.category.trim() || "Other";

      if (!categories[category]) {
        categories[category] = {
          units: 0,
          value: 0,
          products: 0,
        };
      }

      categories[category].products += 1;

      product.variants.forEach((variant) => {
        const quantity = Math.max(0, variant.quantity);
        const value = quantity * product.price;

        totalUnits += quantity;
        totalVariants += 1;
        stockValue += value;

        categories[category].units += quantity;
        categories[category].value += value;

        if (quantity === 0) {
          outOfStockVariants += 1;
        } else if (quantity <= LOW_STOCK_THRESHOLD) {
          lowStockVariants += 1;
        }
      });
    });

    return {
      totalProducts: products.length,
      totalUnits,
      totalVariants,
      lowStockVariants,
      outOfStockVariants,
      healthyVariants: totalVariants - lowStockVariants - outOfStockVariants,
      stockValue,
      categories: Object.entries(categories)
        .map(([name, values]) => ({ name, ...values }))
        .sort((a, b) => b.units - a.units),
    };
  }, [products]);

  const recentMovements = useMemo(() => movements.slice(0, 6), [movements]);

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
    intro: {
      marginTop: 24,
      marginBottom: 20,
    },
    introTitle: {
      color: colors.text,
      fontSize: 25,
      fontWeight: "800",
      letterSpacing: -0.8,
    },
    introSubtitle: {
      color: colors.textSecondary,
      fontSize: 14,
      marginTop: 5,
      lineHeight: 21,
    },
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
    },
    statCard: {
      width: isWide ? "23.5%" : "47.5%",
      flexGrow: 1,
      minWidth: 135,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 19,
      padding: 17,
    },
    statIcon: {
      width: 39,
      height: 39,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    statLabel: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
      marginTop: 14,
    },
    statValue: {
      color: colors.text,
      fontSize: isWide ? 25 : 22,
      fontWeight: "800",
      marginTop: 5,
      letterSpacing: -0.7,
    },
    statDescription: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 4,
    },
    section: {
      marginTop: 34,
    },
    sectionHeader: {
      marginBottom: 16,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: "800",
      letterSpacing: -0.5,
    },
    sectionSubtitle: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 4,
    },
    panel: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      padding: isWide ? 22 : 16,
    },
    healthRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginBottom: 17,
    },
    healthIcon: {
      width: 36,
      height: 36,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
    },
    healthInfo: {
      flex: 1,
    },
    healthLabel: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
    },
    healthDescription: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 3,
    },
    healthCount: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "800",
    },
    distributionBar: {
      height: 13,
      borderRadius: 99,
      flexDirection: "row",
      overflow: "hidden",
      backgroundColor: colors.border,
      marginTop: 5,
    },
    distributionSegment: {
      height: 13,
    },
    distributionLegend: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 14,
      marginTop: 15,
    },
    legendItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    legendDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    legendText: {
      color: colors.textSecondary,
      fontSize: 11,
    },
    categoryRow: {
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    categoryTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 10,
    },
    categoryName: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "800",
    },
    categoryUnits: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    categoryMeta: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 5,
    },
    categoryTrack: {
      height: 7,
      borderRadius: 99,
      backgroundColor: colors.border,
      overflow: "hidden",
      marginTop: 11,
    },
    categoryFill: {
      height: 7,
      borderRadius: 99,
      backgroundColor: colors.primary,
    },
    movementRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      paddingVertical: 13,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    movementIcon: {
      width: 38,
      height: 38,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    movementInfo: {
      flex: 1,
      minWidth: 0,
    },
    movementName: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
    },
    movementMeta: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 4,
    },
    movementQuantity: {
      fontSize: 14,
      fontWeight: "800",
    },
    emptyState: {
      alignItems: "center",
      paddingVertical: 35,
    },
    emptyText: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 10,
      textAlign: "center",
    },
    twoColumns: {
      flexDirection: isWide ? "row" : "column",
      gap: 18,
    },
    column: {
      flex: 1,
      minWidth: 0,
    },
    valuationPanel: {
      backgroundColor: colors.navy,
      borderRadius: 21,
      padding: 22,
      marginTop: 20,
    },
    valuationLabel: {
      color: "#C3CCDA",
      fontSize: 13,
      fontWeight: "600",
    },
    valuationValue: {
      color: "#FFFFFF",
      fontSize: isWide ? 34 : 29,
      fontWeight: "800",
      marginTop: 9,
      letterSpacing: -1,
    },
    valuationNote: {
      color: "#AAB6C8",
      fontSize: 11,
      marginTop: 7,
    },
  });

  const totalCategoryUnits = report.totalUnits || 1;

  if (!hasMounted) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  return (
    <View style={styles.app}>
      <Sidebar activePage="Reports" isWide={isWide} />

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Inventory Reports"
          subtitle="Understand your stock position and inventory health"
        />

        {!isWide && <Sidebar activePage="Reports" isWide={false} />}

        <View style={styles.intro}>
          <Text style={styles.introTitle}>Inventory overview</Text>
          <Text style={styles.introSubtitle}>
            A current summary of your garments, available units and stock value.
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: `${colors.primary}18` },
              ]}
            >
              <Package size={19} color={colors.primary} />
            </View>
            <Text style={styles.statLabel}>Total products</Text>
            <Text style={styles.statValue}>{report.totalProducts}</Text>
            <Text style={styles.statDescription}>Different products</Text>
          </View>

          <View style={styles.statCard}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: `${colors.accentDark}20` },
              ]}
            >
              <Boxes size={19} color={colors.accentDark} />
            </View>
            <Text style={styles.statLabel}>Available units</Text>
            <Text style={styles.statValue}>{report.totalUnits}</Text>
            <Text style={styles.statDescription}>
              Pieces currently in stock
            </Text>
          </View>

          <View style={styles.statCard}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: `${colors.danger}18` },
              ]}
            >
              <AlertTriangle size={19} color={colors.danger} />
            </View>
            <Text style={styles.statLabel}>Low stock</Text>
            <Text style={styles.statValue}>{report.lowStockVariants}</Text>
            <Text style={styles.statDescription}>1 to 5 pieces remaining</Text>
          </View>

          <View style={styles.statCard}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: `${colors.warning}20` },
              ]}
            >
              <XCircle size={19} color={colors.warning} />
            </View>
            <Text style={styles.statLabel}>Out of stock</Text>
            <Text style={styles.statValue}>{report.outOfStockVariants}</Text>
            <Text style={styles.statDescription}>Variants with zero units</Text>
          </View>
        </View>

        <View style={styles.valuationPanel}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}>
            <CircleDollarSign size={21} color="#FFFFFF" />
            <Text style={styles.valuationLabel}>
              Current stock selling value
            </Text>
          </View>
          <Text style={styles.valuationValue}>
            {formatCurrency(report.stockValue)}
          </Text>
          <Text style={styles.valuationNote}>
            Available units multiplied by their product selling prices
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Stock health</Text>
            <Text style={styles.sectionSubtitle}>
              Breakdown of all {report.totalVariants} stock variants
            </Text>
          </View>

          <View style={styles.panel}>
            <View style={styles.healthRow}>
              <View
                style={[
                  styles.healthIcon,
                  { backgroundColor: `${colors.success}18` },
                ]}
              >
                <CheckCircle2 size={18} color={colors.success} />
              </View>
              <View style={styles.healthInfo}>
                <Text style={styles.healthLabel}>Healthy stock</Text>
                <Text style={styles.healthDescription}>More than 5 pieces</Text>
              </View>
              <Text style={styles.healthCount}>{report.healthyVariants}</Text>
            </View>

            <View style={styles.healthRow}>
              <View
                style={[
                  styles.healthIcon,
                  { backgroundColor: `${colors.danger}18` },
                ]}
              >
                <AlertTriangle size={18} color={colors.danger} />
              </View>
              <View style={styles.healthInfo}>
                <Text style={styles.healthLabel}>Low stock</Text>
                <Text style={styles.healthDescription}>1 to 5 pieces</Text>
              </View>
              <Text style={styles.healthCount}>{report.lowStockVariants}</Text>
            </View>

            <View style={styles.healthRow}>
              <View
                style={[
                  styles.healthIcon,
                  { backgroundColor: `${colors.warning}20` },
                ]}
              >
                <XCircle size={18} color={colors.warning} />
              </View>
              <View style={styles.healthInfo}>
                <Text style={styles.healthLabel}>Out of stock</Text>
                <Text style={styles.healthDescription}>Zero pieces</Text>
              </View>
              <Text style={styles.healthCount}>
                {report.outOfStockVariants}
              </Text>
            </View>

            <View style={styles.distributionBar}>
              {report.healthyVariants > 0 && (
                <View
                  style={[
                    styles.distributionSegment,
                    {
                      flex: report.healthyVariants,
                      backgroundColor: colors.success,
                    },
                  ]}
                />
              )}
              {report.lowStockVariants > 0 && (
                <View
                  style={[
                    styles.distributionSegment,
                    {
                      flex: report.lowStockVariants,
                      backgroundColor: colors.danger,
                    },
                  ]}
                />
              )}
              {report.outOfStockVariants > 0 && (
                <View
                  style={[
                    styles.distributionSegment,
                    {
                      flex: report.outOfStockVariants,
                      backgroundColor: colors.warning,
                    },
                  ]}
                />
              )}
            </View>

            <View style={styles.distributionLegend}>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: colors.success },
                  ]}
                />
                <Text style={styles.legendText}>Healthy</Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[styles.legendDot, { backgroundColor: colors.danger }]}
                />
                <Text style={styles.legendText}>Low stock</Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: colors.warning },
                  ]}
                />
                <Text style={styles.legendText}>Out of stock</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.twoColumns}>
          <View style={[styles.column, styles.section]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Category breakdown</Text>
              <Text style={styles.sectionSubtitle}>
                Units and selling value by category
              </Text>
            </View>

            <View style={styles.panel}>
              {report.categories.length > 0 ? (
                report.categories.map((category) => {
                  const percentage =
                    (category.units / totalCategoryUnits) * 100;

                  return (
                    <View key={category.name} style={styles.categoryRow}>
                      <View style={styles.categoryTop}>
                        <Text style={styles.categoryName}>{category.name}</Text>
                        <Text style={styles.categoryUnits}>
                          {category.units} units
                        </Text>
                      </View>

                      <Text style={styles.categoryMeta}>
                        {category.products} products ·{" "}
                        {formatCurrency(category.value)}
                      </Text>

                      <View style={styles.categoryTrack}>
                        <View
                          style={[
                            styles.categoryFill,
                            { width: `${percentage}%` },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })
              ) : (
                <View style={styles.emptyState}>
                  <Layers size={25} color={colors.textMuted} />
                  <Text style={styles.emptyText}>
                    No category data available yet.
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View style={[styles.column, styles.section]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent activity</Text>
              <Text style={styles.sectionSubtitle}>
                Latest inventory movements
              </Text>
            </View>

            <View style={styles.panel}>
              {recentMovements.length > 0 ? (
                recentMovements.map((movement) => {
                  const isIncrease = movement.quantityDelta > 0;
                  const movementColor = isIncrease
                    ? colors.success
                    : movement.type === "adjustment"
                      ? colors.warning
                      : colors.danger;

                  return (
                    <View key={movement.id} style={styles.movementRow}>
                      <View
                        style={[
                          styles.movementIcon,
                          { backgroundColor: `${movementColor}18` },
                        ]}
                      >
                        {movement.type === "sale" ? (
                          <TrendingUp size={17} color={movementColor} />
                        ) : (
                          <Package size={17} color={movementColor} />
                        )}
                      </View>

                      <View style={styles.movementInfo}>
                        <Text style={styles.movementName} numberOfLines={1}>
                          {movement.productName}
                        </Text>
                        <Text style={styles.movementMeta}>
                          {movement.size} · {movement.color}
                        </Text>
                        <Text style={styles.movementMeta}>
                          {formatDate(movement.createdAt)}
                        </Text>
                      </View>

                      <Text
                        style={[
                          styles.movementQuantity,
                          { color: movementColor },
                        ]}
                      >
                        {isIncrease ? "+" : ""}
                        {movement.quantityDelta}
                      </Text>
                    </View>
                  );
                })
              ) : (
                <View style={styles.emptyState}>
                  <Clock3 size={25} color={colors.textMuted} />
                  <Text style={styles.emptyText}>
                    Stock activity will appear here when you add products,
                    adjust quantities or complete sales.
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
