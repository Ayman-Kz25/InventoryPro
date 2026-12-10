import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  ArrowUpRight,
  AlertTriangle,
  Boxes,
  Wallet,
  ShoppingBag,
  Clock3,
  Shirt,
  PackageCheck,
  TrendingUp,
  Scissors,
  Plus,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useInventory } from "../context/InventoryContext";
import { useSales } from "../context/SalesContext";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

const LOW_STOCK_THRESHOLD = 5;
const STOCK_PIPS = 5;

const formatPrice = (amount: number) => `Rs. ${amount.toLocaleString("en-PK")}`;

const formatCompactPrice = (amount: number) =>
  amount >= 1_000_000
    ? `${(amount / 1_000_000).toFixed(1)}M`
    : amount >= 1_000
      ? `${(amount / 1_000).toFixed(1)}K`
      : amount.toLocaleString("en-PK");

export default function DashboardScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 980;
  const isCompact = width < 560;
  const isVeryCompact = width < 390;
  const router = useRouter();
  const { colors } = useAppTheme();
  const { products } = useInventory();
  const { sales, todaySalesTotal } = useSales();

  const totalProducts = products.length;
  const totalUnits = products.reduce(
    (total, product) =>
      total +
      product.variants.reduce(
        (variantTotal, variant) => variantTotal + variant.quantity,
        0,
      ),
    0,
  );

  const stockValue = products.reduce((total, product) => {
    const units = product.variants.reduce(
      (variantTotal, variant) => variantTotal + variant.quantity,
      0,
    );
    return total + product.price * units;
  }, 0);

  const lowStockItems = products.flatMap((product) =>
    product.variants
      .filter((variant) => variant.quantity <= LOW_STOCK_THRESHOLD)
      .map((variant) => ({
        id: `${product.id}-${variant.id}`,
        name: product.name,
        category: product.category,
        size: variant.size,
        color: variant.color,
        quantity: variant.quantity,
      })),
  );

  const recentSales = sales.slice(0, 4);

  const categoryTone = (category: string) => {
    switch (String(category).trim().toLowerCase()) {
      case "newborn":
        return colors.accentDark;
      case "boys":
        return colors.primary;
      case "girls":
        return colors.warning;
      default:
        return colors.textMuted;
    }
  };

  const getSaleSummary = (sale: (typeof sales)[number]) => {
    if (sale.items.length === 0) return "No items";
    const firstItem = sale.items[0];
    if (sale.items.length === 1) {
      return `${firstItem.productName} × ${firstItem.quantity}`;
    }
    return `${firstItem.productName} + ${sale.items.length - 1} more`;
  };

  const formatSaleTime = (dateString: string) =>
    new Date(dateString).toLocaleTimeString("en-PK", {
      hour: "numeric",
      minute: "2-digit",
    });

  const styles = StyleSheet.create({
    screen: {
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
    mobileNav: { marginTop: 10, marginBottom: 8 },

    masthead: {
      marginTop: 10,
      marginBottom: 23,
      padding: isCompact ? 19 : 27,
      borderRadius: 28,
      backgroundColor: colors.navy,
      overflow: "hidden",
    },
    mastheadOrb: {
      position: "absolute",
      width: 230,
      height: 230,
      borderRadius: 115,
      right: -85,
      top: -125,
      backgroundColor: colors.primary,
      opacity: 0.22,
    },
    mastheadOrbTwo: {
      position: "absolute",
      width: 150,
      height: 150,
      borderRadius: 75,
      right: 60,
      bottom: -105,
      backgroundColor: colors.accentDark,
      opacity: 0.18,
    },
    mastheadTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    mastheadLabel: {
      color: "rgba(255,255,255,0.72)",
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1.8,
    },
    todayPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 30,
      backgroundColor: "rgba(255,255,255,0.11)",
    },
    todayPillText: {
      color: "rgba(255,255,255,0.9)",
      fontSize: 10,
      fontWeight: "700",
    },
    mastheadTitle: {
      color: "#FFFFFF",
      fontSize: isCompact ? 27 : 34,
      lineHeight: isCompact ? 33 : 41,
      fontWeight: "900",
      letterSpacing: -1.1,
      marginTop: 24,
      maxWidth: 570,
    },
    mastheadCopy: {
      color: "rgba(255,255,255,0.72)",
      fontSize: 13,
      lineHeight: 20,
      marginTop: 9,
      maxWidth: 500,
    },
    mastheadBottom: {
      flexDirection: isCompact ? "column" : "row",
      alignItems: isCompact ? "stretch" : "flex-end",
      justifyContent: "space-between",
      gap: 18,
      marginTop: 25,
    },
    heroMetricLabel: {
      color: "rgba(255,255,255,0.68)",
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.5,
    },
    heroMetricRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      marginTop: 5,
    },
    heroMetric: {
      color: "#FFFFFF",
      fontSize: isCompact ? 27 : 32,
      fontWeight: "900",
      letterSpacing: -0.9,
    },
    heroMetricTag: {
      color: colors.navy,
      backgroundColor: colors.accent,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 7,
      fontSize: 9,
      fontWeight: "900",
      overflow: "hidden",
    },
    heroButton: {
      minHeight: 44,
      paddingHorizontal: 16,
      borderRadius: 13,
      backgroundColor: colors.accent,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
    },
    heroButtonText: {
      color: colors.navy,
      fontSize: 12,
      fontWeight: "900",
    },

    sectionHeading: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 13,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 19,
      fontWeight: "900",
      letterSpacing: -0.5,
    },
    sectionSubtitle: {
      color: colors.textMuted,
      fontSize: 11,
      lineHeight: 16,
      marginTop: 4,
    },
    sectionKicker: {
      color: colors.primary,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.3,
      marginBottom: 5,
    },

    metricsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      marginBottom: 27,
    },
    metricCard: {
      flex: isWide ? 1 : undefined,
      width: isWide ? undefined : isCompact ? "47.8%" : "31.5%",
      minWidth: 0,
      minHeight: 139,
      padding: isCompact ? 14 : 18,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "space-between",
    },
    metricCardLilac: { backgroundColor: colors.accentBackground },
    metricCardBlue: { backgroundColor: colors.surfaceSecondary },
    metricCardTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 6,
    },
    metricLabel: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "800",
    },
    metricIcon: {
      width: 32,
      height: 32,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
    },
    metricValue: {
      color: colors.text,
      fontSize: isWide ? 29 : 24,
      fontWeight: "900",
      letterSpacing: -0.9,
      marginTop: 13,
    },
    metricFoot: {
      color: colors.textMuted,
      fontSize: 10,
      lineHeight: 15,
      marginTop: 3,
    },

    focusGrid: {
      flexDirection: isWide ? "row" : "column",
      alignItems: "stretch",
      gap: 15,
      marginBottom: 27,
    },
    focusCard: {
      flex: 1,
      minWidth: 0,
      padding: 19,
      borderRadius: 23,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    focusCardAlert: {
      backgroundColor: colors.warningBackground,
      borderColor: colors.warningBackground,
    },
    focusHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 14,
    },
    focusTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "900",
    },
    focusDescription: {
      color: colors.textSecondary,
      fontSize: 11,
      lineHeight: 17,
      marginTop: 4,
    },
    focusIcon: {
      width: 38,
      height: 38,
      borderRadius: 13,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    alertSummary: {
      flexDirection: "row",
      alignItems: "center",
      gap: 13,
      paddingVertical: 7,
    },
    alertBigNumber: {
      color: colors.warning,
      fontSize: 43,
      lineHeight: 48,
      fontWeight: "900",
      letterSpacing: -2,
    },
    alertSummaryText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 11,
      lineHeight: 17,
    },
    focusLink: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 13,
      marginTop: 10,
    },
    focusLinkText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "900",
    },
    salesSummary: {
      flexDirection: "row",
      alignItems: "center",
      gap: 13,
      paddingVertical: 7,
    },
    salesSummaryValue: {
      color: colors.primary,
      fontSize: 30,
      fontWeight: "900",
      letterSpacing: -1,
    },
    salesSummaryText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 11,
      lineHeight: 17,
    },
    salesSummaryIcon: {
      width: 43,
      height: 43,
      borderRadius: 15,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },

    activityGrid: {
      flexDirection: isWide ? "row" : "column",
      alignItems: "stretch",
      gap: 15,
    },
    activityPanel: {
      flex: 1,
      minWidth: 0,
      padding: isCompact ? 15 : 19,
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    panelHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 12,
    },
    panelTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "900",
    },
    panelSubtitle: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 4,
    },
    panelBadge: {
      minWidth: 29,
      height: 29,
      paddingHorizontal: 8,
      borderRadius: 10,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    panelBadgeText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "900",
    },
    stockRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    garmentMark: {
      width: 40,
      height: 40,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
    },
    stockInfo: { flex: 1, minWidth: 0 },
    stockName: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
    stockMeta: {
      color: colors.textMuted,
      fontSize: 10,
      marginTop: 3,
    },
    pipRow: { flexDirection: "row", gap: 4, marginTop: 7 },
    pip: {
      width: 8,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.border,
    },
    pipFilled: { backgroundColor: colors.warning },
    stockCount: { minWidth: 34, alignItems: "flex-end" },
    stockCountNumber: {
      color: colors.warning,
      fontSize: 20,
      fontWeight: "900",
    },
    stockCountLabel: {
      color: colors.textMuted,
      fontSize: 9,
      marginTop: -2,
    },
    saleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    saleIcon: {
      width: 39,
      height: 39,
      borderRadius: 13,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    saleInfo: { flex: 1, minWidth: 0 },
    saleName: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
    saleMeta: {
      color: colors.textMuted,
      fontSize: 10,
      marginTop: 4,
    },
    saleAmount: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: "900",
      textAlign: "right",
    },
    emptyState: {
      minHeight: 125,
      alignItems: "center",
      justifyContent: "center",
      padding: 18,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    emptyStateText: {
      color: colors.textSecondary,
      fontSize: 11,
      lineHeight: 17,
      textAlign: "center",
      marginTop: 9,
      maxWidth: 250,
    },
    panelLink: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      paddingTop: 13,
      marginTop: 3,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    panelLinkText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "900",
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 32,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    footerBrand: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 1.4,
    },
    footerCaption: { color: colors.textMuted, fontSize: 10 },
  });

  return (
    <View style={styles.screen}>
      {isWide && <Sidebar activePage="Dashboard" isWide />}

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Dashboard"
          subtitle="A clear view of your garment business."
          actionLabel="Add Product"
          onAction={() => router.push("/products")}
        />

        {!isWide && (
          <View style={styles.mobileNav}>
            <Sidebar activePage="Dashboard" isWide={false} />
          </View>
        )}

        <View style={styles.masthead}>
          <View style={styles.mastheadOrb} />
          <View style={styles.mastheadOrbTwo} />

          <View style={styles.mastheadTop}>
            <Text style={styles.mastheadLabel}>
              THREADSTOCK / BUSINESS OVERVIEW
            </Text>
            <View style={styles.todayPill}>
              <Scissors size={11} color={colors.accent} />
              <Text style={styles.todayPillText}>YOUR WORKSPACE</Text>
            </View>
          </View>

          <Text style={styles.mastheadTitle}>Every piece accounted for.</Text>
          <Text style={styles.mastheadCopy}>
            Keep your garments, stock levels and daily sales organised from one
            place.
          </Text>

          <View style={styles.mastheadBottom}>
            <View>
              <Text style={styles.heroMetricLabel}>
                CURRENT RETAIL STOCK VALUE
              </Text>
              <View style={styles.heroMetricRow}>
                <Text style={styles.heroMetric}>{formatPrice(stockValue)}</Text>
                <Text style={styles.heroMetricTag}>ON HAND</Text>
              </View>
            </View>
            <Pressable
              style={styles.heroButton}
              onPress={() => router.push("/products")}
              accessibilityRole="button"
            >
              <Plus size={15} color={colors.navy} strokeWidth={2.7} />
              <Text style={styles.heroButtonText}>Manage inventory</Text>
              <ArrowUpRight size={14} color={colors.navy} />
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionKicker}>AT A GLANCE</Text>
            <Text style={styles.sectionTitle}>Your store numbers</Text>
            <Text style={styles.sectionSubtitle}>
              A quick read on stock and sales performance.
            </Text>
          </View>
        </View>

        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <View style={styles.metricCardTop}>
              <Text style={styles.metricLabel}>PRODUCTS</Text>
              <View style={styles.metricIcon}>
                <Boxes size={16} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.metricValue}>
              {totalProducts.toLocaleString("en-PK")}
            </Text>
            <Text style={styles.metricFoot}>Unique product listings</Text>
          </View>

          <View style={[styles.metricCard, styles.metricCardLilac]}>
            <View style={styles.metricCardTop}>
              <Text style={styles.metricLabel}>UNITS IN STOCK</Text>
              <View style={styles.metricIcon}>
                <PackageCheck size={16} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.metricValue}>
              {totalUnits.toLocaleString("en-PK")}
            </Text>
            <Text style={styles.metricFoot}>Across all garment variants</Text>
          </View>

          <View style={[styles.metricCard, styles.metricCardBlue]}>
            <View style={styles.metricCardTop}>
              <Text style={styles.metricLabel}>STOCK VALUE</Text>
              <View style={styles.metricIcon}>
                <Wallet size={16} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.metricValue}>
              {formatCompactPrice(stockValue)}
            </Text>
            <Text style={styles.metricFoot}>Estimated retail value</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricCardTop}>
              <Text style={styles.metricLabel}>TODAY'S SALES</Text>
              <View style={styles.metricIcon}>
                <TrendingUp size={16} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.metricValue}>
              {formatCompactPrice(todaySalesTotal)}
            </Text>
            <Text style={styles.metricFoot}>
              {formatPrice(todaySalesTotal)} recorded today
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionKicker}>ACTION CENTRE</Text>
            <Text style={styles.sectionTitle}>What needs your attention</Text>
            <Text style={styles.sectionSubtitle}>
              Prioritise replenishment and keep track of today's takings.
            </Text>
          </View>
        </View>

        <View style={styles.focusGrid}>
          <View style={[styles.focusCard, styles.focusCardAlert]}>
            <View style={styles.focusHeader}>
              <View>
                <Text style={styles.focusTitle}>Restock watch</Text>
                <Text style={styles.focusDescription}>
                  Variants with {LOW_STOCK_THRESHOLD} or fewer units remaining.
                </Text>
              </View>
              <View style={styles.focusIcon}>
                <AlertTriangle size={18} color={colors.warning} />
              </View>
            </View>
            <View style={styles.alertSummary}>
              <Text style={styles.alertBigNumber}>{lowStockItems.length}</Text>
              <Text style={styles.alertSummaryText}>
                {lowStockItems.length === 1
                  ? "variant needs a stock check."
                  : "variants need a stock check."}
              </Text>
            </View>
            <Pressable
              style={styles.focusLink}
              onPress={() => router.push("/products")}
              accessibilityRole="button"
            >
              <Text style={styles.focusLinkText}>Review stock levels</Text>
              <ArrowRight size={15} color={colors.primary} />
            </Pressable>
          </View>

          <View style={styles.focusCard}>
            <View style={styles.focusHeader}>
              <View>
                <Text style={styles.focusTitle}>Today's takings</Text>
                <Text style={styles.focusDescription}>
                  Total value of sales recorded today.
                </Text>
              </View>
              <View style={styles.focusIcon}>
                <TrendingUp size={18} color={colors.primary} />
              </View>
            </View>
            <View style={styles.salesSummary}>
              <View style={styles.salesSummaryIcon}>
                <Wallet size={19} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.salesSummaryValue}>
                  {formatCompactPrice(todaySalesTotal)}
                </Text>
                <Text style={styles.salesSummaryText}>
                  {formatPrice(todaySalesTotal)} in recorded sales
                </Text>
              </View>
            </View>
            <Pressable
              style={styles.focusLink}
              onPress={() => router.push("/sales")}
              accessibilityRole="button"
            >
              <Text style={styles.focusLinkText}>View sales activity</Text>
              <ArrowRight size={15} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionKicker}>LATEST UPDATES</Text>
            <Text style={styles.sectionTitle}>Stock and sales activity</Text>
            <Text style={styles.sectionSubtitle}>
              Keep an eye on variants that are running low and recent
              transactions.
            </Text>
          </View>
        </View>

        <View style={styles.activityGrid}>
          <View style={styles.activityPanel}>
            <View style={styles.panelHeader}>
              <View>
                <Text style={styles.panelTitle}>Low stock variants</Text>
                <Text style={styles.panelSubtitle}>Your restock shortlist</Text>
              </View>
              <View style={styles.panelBadge}>
                <Text style={styles.panelBadgeText}>
                  {lowStockItems.length}
                </Text>
              </View>
            </View>

            {lowStockItems.length === 0 ? (
              <View style={styles.emptyState}>
                <PackageCheck size={27} color={colors.success} />
                <Text style={styles.emptyStateText}>
                  All stock levels look good. No variants currently need
                  restocking.
                </Text>
              </View>
            ) : (
              lowStockItems.slice(0, 5).map((item) => {
                const tone = categoryTone(item.category);
                return (
                  <View key={item.id} style={styles.stockRow}>
                    <View
                      style={[
                        styles.garmentMark,
                        { backgroundColor: `${tone}20` },
                      ]}
                    >
                      <Shirt size={18} color={tone} />
                    </View>
                    <View style={styles.stockInfo}>
                      <Text style={styles.stockName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.stockMeta} numberOfLines={1}>
                        {item.category} · {item.size} · {item.color}
                      </Text>
                      <View style={styles.pipRow}>
                        {Array.from({ length: STOCK_PIPS }).map((_, index) => (
                          <View
                            key={index}
                            style={[
                              styles.pip,
                              index < item.quantity && styles.pipFilled,
                            ]}
                          />
                        ))}
                      </View>
                    </View>
                    <View style={styles.stockCount}>
                      <Text style={styles.stockCountNumber}>
                        {item.quantity}
                      </Text>
                      <Text style={styles.stockCountLabel}>left</Text>
                    </View>
                  </View>
                );
              })
            )}

            {lowStockItems.length > 5 && (
              <Pressable
                style={styles.panelLink}
                onPress={() => router.push("/products")}
                accessibilityRole="button"
              >
                <Text style={styles.panelLinkText}>
                  See all {lowStockItems.length} flagged variants
                </Text>
                <ArrowRight size={14} color={colors.primary} />
              </Pressable>
            )}
          </View>

          <View style={styles.activityPanel}>
            <View style={styles.panelHeader}>
              <View>
                <Text style={styles.panelTitle}>Recent transactions</Text>
                <Text style={styles.panelSubtitle}>Latest completed sales</Text>
              </View>
              <View style={styles.panelBadge}>
                <Clock3 size={15} color={colors.primary} />
              </View>
            </View>

            {recentSales.length === 0 ? (
              <View style={styles.emptyState}>
                <ShoppingBag size={27} color={colors.textMuted} />
                <Text style={styles.emptyStateText}>
                  No sales recorded yet. Completed transactions will appear
                  here.
                </Text>
              </View>
            ) : (
              recentSales.map((sale) => (
                <View key={sale.id} style={styles.saleRow}>
                  <View style={styles.saleIcon}>
                    <ShoppingBag size={16} color={colors.primary} />
                  </View>
                  <View style={styles.saleInfo}>
                    <Text style={styles.saleName} numberOfLines={1}>
                      {getSaleSummary(sale)}
                    </Text>
                    <Text style={styles.saleMeta} numberOfLines={1}>
                      {sale.invoiceNumber} · {formatSaleTime(sale.createdAt)}
                    </Text>
                  </View>
                  <Text style={styles.saleAmount}>
                    {formatPrice(sale.total)}
                  </Text>
                </View>
              ))
            )}

            <Pressable
              style={styles.panelLink}
              onPress={() => router.push("/sales")}
              accessibilityRole="button"
            >
              <Text style={styles.panelLinkText}>Open sales history</Text>
              <ArrowRight size={14} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>THREADSTOCK</Text>
          <Text style={styles.footerCaption}>GARMENT INVENTORY</Text>
        </View>
      </ScrollView>
    </View>
  );
}
