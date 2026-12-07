import React, { useEffect, useState } from "react";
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
  ArrowUpRight,
  AlertTriangle,
  Boxes,
  Wallet,
  ShoppingBag,
  Clock3,
  ArrowRight,
  Shirt,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useInventory } from "../context/InventoryContext";
import { useSales } from "../context/SalesContext";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

const STOCK_PIPS = 5;
const LOW_STOCK_THRESHOLD = 5;

const formatPrice = (amount: number) => `Rs. ${amount.toLocaleString("en-PK")}`;

const formatCompactPrice = (amount: number) =>
  amount >= 1000000
    ? `${(amount / 1000000).toFixed(1)}M`
    : amount >= 1000
      ? `${(amount / 1000).toFixed(1)}K`
      : amount.toLocaleString("en-PK");

export default function DashboardScreen() {
  const { width } = useWindowDimensions();
  const [isWide, setIsWide] = useState(false);
  const router = useRouter();
  const { colors } = useAppTheme();

  const { products } = useInventory();
  const { sales, todaySalesTotal } = useSales();

  useEffect(() => {
    setIsWide(width >= 900);
  }, [width]);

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

  // Retail stock value, based on current selling prices.
  const stockValue = products.reduce((total, product) => {
    const productUnits = product.variants.reduce(
      (variantTotal, variant) => variantTotal + variant.quantity,
      0,
    );

    return total + product.price * productUnits;
  }, 0);

  const formattedStockValue = formatPrice(stockValue);
  const compactStockValue = formatCompactPrice(stockValue);
  const compactSalesValue = formatCompactPrice(todaySalesTotal);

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

  const recentSales = sales.slice(0, 3);

  function categoryTone(category: string) {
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
  }

  function getSaleSummary(sale: (typeof sales)[number]) {
    if (sale.items.length === 0) return "No items";

    const firstItem = sale.items[0];

    if (sale.items.length === 1) {
      return `${firstItem.productName} × ${firstItem.quantity}`;
    }

    return `${firstItem.productName} + ${sale.items.length - 1} more`;
  }

  function formatSaleTime(dateString: string) {
    return new Date(dateString).toLocaleTimeString("en-PK", {
      hour: "numeric",
      minute: "2-digit",
    });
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

    welcomeRow: {
      flexDirection: isWide ? "row" : "column",
      gap: 18,
      marginTop: 14,
      marginBottom: 40,
    },
    featurePanel: {
      flex: 1.6,
      minHeight: 300,
      backgroundColor: colors.accentBackground,
      borderRadius: 32,
      borderWidth: 1,
      borderColor: colors.accent,
      padding: isWide ? 34 : 24,
      justifyContent: "space-between",
      overflow: "hidden",
    },
    buttonOuter: {
      position: "absolute",
      right: -56,
      top: -56,
      width: 200,
      height: 200,
      borderRadius: 100,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonRim: {
      width: 150,
      height: 150,
      borderRadius: 75,
      borderWidth: 3,
      borderColor: "rgba(255,255,255,0.55)",
    },
    buttonHole: {
      position: "absolute",
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: colors.accentBackground,
    },
    featureTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    featureIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    featureEyebrow: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
    },
    featureTitle: {
      color: colors.text,
      fontSize: isWide ? 32 : 27,
      fontWeight: "800",
      letterSpacing: -1.2,
      lineHeight: isWide ? 38 : 33,
      marginTop: 30,
    },
    featureDescription: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 21,
      marginTop: 10,
      maxWidth: 360,
    },
    featureBottom: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-end",
      marginTop: 30,
      gap: 14,
      flexWrap: "wrap",
    },
    featureMetricLabel: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
    },
    featureMetric: {
      color: colors.primary,
      fontSize: isWide ? 34 : 27,
      fontWeight: "800",
      letterSpacing: -1.2,
      marginTop: 4,
    },
    featureLink: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingVertical: 13,
      paddingHorizontal: 20,
      borderRadius: 999,
      backgroundColor: colors.primary,
    },
    featureLinkText: {
      color: colors.textOnDark,
      fontSize: 13,
      fontWeight: "800",
    },

    alertPanel: {
      flex: 1,
      minHeight: 300,
      backgroundColor: colors.navy,
      borderRadius: 32,
      padding: 26,
      justifyContent: "space-between",
    },
    alertTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    alertEyebrow: {
      color: "rgba(255,255,255,0.72)",
      fontSize: 13,
      fontWeight: "700",
    },
    alertIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(255,255,255,0.12)",
      alignItems: "center",
      justifyContent: "center",
    },
    alertNumber: {
      color: colors.accent,
      fontSize: 84,
      fontWeight: "800",
      letterSpacing: -5,
      lineHeight: 88,
      marginTop: 20,
    },
    alertTitle: {
      color: colors.textOnDark,
      fontSize: 18,
      fontWeight: "800",
      marginTop: 2,
    },
    alertDescription: {
      color: "rgba(255,255,255,0.72)",
      fontSize: 13,
      lineHeight: 19,
      marginTop: 5,
    },
    alertLink: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 22,
      paddingVertical: 14,
      paddingHorizontal: 18,
      borderRadius: 999,
      backgroundColor: colors.accent,
    },
    alertLinkText: {
      color: colors.navy,
      fontSize: 14,
      fontWeight: "800",
    },

    sectionHeading: {
      marginBottom: 16,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 24,
      fontWeight: "800",
      letterSpacing: -0.8,
    },
    sectionDescription: {
      color: colors.textSecondary,
      fontSize: 14,
      marginTop: 4,
    },

    statsGrid: {
      flexDirection: "row",
      gap: isWide ? 16 : 10,
      marginBottom: 44,
    },
    statCard: {
      flex: 1,
      minWidth: 0,
      backgroundColor: colors.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.border,
      padding: isWide ? 22 : 14,
      overflow: "hidden",
    },
    statCardTint: {
      backgroundColor: colors.surfaceSecondary,
    },
    statTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: isWide ? 26 : 16,
    },
    statLabel: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: isWide ? 14 : 12,
      fontWeight: "700",
    },
    statIcon: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    statValue: {
      color: colors.text,
      fontSize: isWide ? 38 : 25,
      fontWeight: "800",
      letterSpacing: -1.4,
    },
    statDetail: {
      color: colors.textMuted,
      fontSize: isWide ? 12 : 11,
      marginTop: 4,
    },

    activityGrid: {
      flexDirection: isWide ? "row" : "column",
      alignItems: "stretch",
      gap: 18,
    },
    panel: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 26,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 22,
      minWidth: 0,
    },
    panelHeading: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8,
    },
    panelTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: "800",
      letterSpacing: -0.4,
    },
    panelDescription: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 3,
    },
    panelIcon: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },

    stockRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 15,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 12,
    },
    productMark: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
    },
    productInfo: {
      flex: 1,
      minWidth: 0,
    },
    productName: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "700",
    },
    productCategory: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
    },
    pipRow: {
      flexDirection: "row",
      gap: 5,
      marginTop: 9,
    },
    pip: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.border,
    },
    pipFilled: {
      backgroundColor: colors.warning,
    },
    stockCount: {
      alignItems: "center",
      minWidth: 44,
    },
    stockCountNumber: {
      color: colors.warning,
      fontSize: 26,
      fontWeight: "800",
      letterSpacing: -1,
    },
    stockCountLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "600",
      marginTop: -2,
    },

    saleRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 15,
      borderTopWidth: 1,
      borderStyle: "dashed",
      borderTopColor: colors.border,
      gap: 12,
    },
    saleIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    saleInfo: {
      flex: 1,
      minWidth: 0,
    },
    saleProduct: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "700",
    },
    saleMeta: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
    },
    saleAmount: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "800",
      textAlign: "right",
    },
    emptyActivity: {
      paddingVertical: 24,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      alignItems: "center",
    },
    emptyActivityText: {
      color: colors.textSecondary,
      fontSize: 13,
      textAlign: "center",
      lineHeight: 20,
    },
    salesLink: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      paddingTop: 15,
      marginTop: 4,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    salesLinkText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: "800",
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
    <View style={styles.app}>
      {isWide && <Sidebar activePage="Dashboard" isWide />}

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Dashboard"
          subtitle="Your shop, at a glance."
          actionLabel="Add Product"
          onAction={() => router.push("/products")}
        />

        {!isWide && <Sidebar activePage="Dashboard" isWide={false} />}

        <View style={styles.welcomeRow}>
          <View style={styles.featurePanel}>
            <View style={styles.buttonOuter}>
              <View style={styles.buttonRim} />
              <View style={[styles.buttonHole, { top: 77, left: 77 }]} />
              <View style={[styles.buttonHole, { top: 77, left: 109 }]} />
              <View style={[styles.buttonHole, { top: 109, left: 77 }]} />
              <View style={[styles.buttonHole, { top: 109, left: 109 }]} />
            </View>

            <View style={styles.featureTop}>
              <View style={styles.featureIcon}>
                <Boxes size={20} color={colors.textOnDark} />
              </View>
              <Text style={styles.featureEyebrow}>InventoryPro overview</Text>
            </View>

            <View>
              <Text style={styles.featureTitle}>
                Everything in{"\n"}your store, in view.
              </Text>
              <Text style={styles.featureDescription}>
                A clear picture of your inventory and today's business activity.
              </Text>
            </View>

            <View style={styles.featureBottom}>
              <View>
                <Text style={styles.featureMetricLabel}>
                  Retail stock value
                </Text>
                <Text style={styles.featureMetric}>{formattedStockValue}</Text>
              </View>

              <Pressable
                style={styles.featureLink}
                onPress={() => router.push("/products")}
              >
                <Text style={styles.featureLinkText}>Inventory</Text>
                <ArrowUpRight size={15} color={colors.textOnDark} />
              </Pressable>
            </View>
          </View>

          <View style={styles.alertPanel}>
            <View style={styles.alertTop}>
              <Text style={styles.alertEyebrow}>Needs attention</Text>
              <View style={styles.alertIcon}>
                <AlertTriangle size={19} color={colors.accent} />
              </View>
            </View>

            <View>
              <Text style={styles.alertNumber}>{lowStockItems.length}</Text>
              <Text style={styles.alertTitle}>Low stock variants</Text>
              <Text style={styles.alertDescription}>
                Variants with {LOW_STOCK_THRESHOLD} or fewer units remaining.
              </Text>
            </View>

            <Pressable
              style={styles.alertLink}
              onPress={() => router.push("/products")}
            >
              <Text style={styles.alertLinkText}>Review inventory</Text>
              <ArrowRight size={16} color={colors.navy} />
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Store snapshot</Text>
          <Text style={styles.sectionDescription}>
            Your essential figures at a glance
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statLabel} numberOfLines={1}>
                Total products
              </Text>
              <View style={styles.statIcon}>
                <Boxes size={17} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.statValue}>
              {totalProducts.toLocaleString("en-PK")}
            </Text>
            <Text style={styles.statDetail} numberOfLines={2}>
              {totalUnits.toLocaleString("en-PK")} units in stock
            </Text>
          </View>

          <View style={[styles.statCard, styles.statCardTint]}>
            <View style={styles.statTop}>
              <Text style={styles.statLabel} numberOfLines={1}>
                Stock value
              </Text>
              <View style={styles.statIcon}>
                <Wallet size={17} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.statValue}>{compactStockValue}</Text>
            <Text style={styles.statDetail} numberOfLines={2}>
              Retail value in rupees
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statLabel} numberOfLines={1}>
                Today's sales
              </Text>
              <View style={styles.statIcon}>
                <ShoppingBag size={17} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.statValue}>{compactSalesValue}</Text>
            <Text style={styles.statDetail} numberOfLines={2}>
              {formatPrice(todaySalesTotal)} recorded today
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>What's happening</Text>
          <Text style={styles.sectionDescription}>
            Recent stock changes and sales activity
          </Text>
        </View>

        <View style={styles.activityGrid}>
          <View style={styles.panel}>
            <View style={styles.panelHeading}>
              <View>
                <Text style={styles.panelTitle}>Stock watch</Text>
                <Text style={styles.panelDescription}>
                  Variants running low
                </Text>
              </View>
              <View style={styles.panelIcon}>
                <AlertTriangle size={18} color={colors.warning} />
              </View>
            </View>

            {lowStockItems.length === 0 ? (
              <View style={styles.stockRow}>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>
                    All stock levels look good.
                  </Text>
                  <Text style={styles.productCategory}>
                    No variants currently need restocking.
                  </Text>
                </View>
              </View>
            ) : (
              lowStockItems.map((item) => {
                const tone = categoryTone(item.category);

                return (
                  <View key={item.id} style={styles.stockRow}>
                    <View
                      style={[
                        styles.productMark,
                        { backgroundColor: `${tone}22` },
                      ]}
                    >
                      <Shirt size={20} color={tone} />
                    </View>

                    <View style={styles.productInfo}>
                      <Text style={styles.productName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.productCategory} numberOfLines={1}>
                        {item.category} · {item.size} · {item.color}
                      </Text>
                      <View style={styles.pipRow}>
                        {Array.from({ length: STOCK_PIPS }).map((_, i) => (
                          <View
                            key={i}
                            style={[
                              styles.pip,
                              i < item.quantity && styles.pipFilled,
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
          </View>

          <View style={styles.panel}>
            <View style={styles.panelHeading}>
              <View>
                <Text style={styles.panelTitle}>Recent sales</Text>
                <Text style={styles.panelDescription}>
                  Latest recorded transactions
                </Text>
              </View>
              <View style={styles.panelIcon}>
                <Clock3 size={18} color={colors.primary} />
              </View>
            </View>

            {recentSales.length === 0 ? (
              <View style={styles.emptyActivity}>
                <ShoppingBag size={26} color={colors.textMuted} />
                <Text style={styles.emptyActivityText}>
                  No sales recorded yet. Your completed transactions will appear
                  here.
                </Text>
              </View>
            ) : (
              recentSales.map((sale) => (
                <View key={sale.id} style={styles.saleRow}>
                  <View style={styles.saleIcon}>
                    <ShoppingBag size={18} color={colors.primary} />
                  </View>

                  <View style={styles.saleInfo}>
                    <Text style={styles.saleProduct} numberOfLines={1}>
                      {getSaleSummary(sale)}
                    </Text>
                    <Text style={styles.saleMeta}>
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
              style={styles.salesLink}
              onPress={() => router.push("/sales")}
            >
              <Text style={styles.salesLinkText}>Open Sales</Text>
              <ArrowRight size={14} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>InventoryPro</Text>
          <Text style={styles.footerText}>Garment Inventory Management</Text>
        </View>
      </ScrollView>
    </View>
  );
}
