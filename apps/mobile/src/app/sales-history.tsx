import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import {
  Search,
  Receipt,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  ArrowLeft,
  X,
  TrendingUp,
  Package,
  FileText,
  ArrowUpRight,
  ShoppingBag,
  Clock3,
  Wallet,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useAppTheme } from "../context/ThemeContext";
import { useSales } from "../context/SalesContext";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import PrintInvoiceButton from "../components/PrintInvoiceButton";

function formatPrice(amount: number) {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-PK", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SalesHistoryScreen() {
  const { colors } = useAppTheme();
  const { sales } = useSales();
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [hasMounted, setHasMounted] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedSale, setSelectedSale] = useState<number | null>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const isWide = hasMounted && width >= 900;
  const isCompact = hasMounted && width < 560;

  const filteredSales = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return sales;

    return sales.filter((sale) => {
      return (
        sale.invoiceNumber.toLowerCase().includes(query) ||
        sale.items.some((item) =>
          item.productName.toLowerCase().includes(query),
        )
      );
    });
  }, [sales, search]);

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);

  const totalItems = sales.reduce(
    (sum, sale) =>
      sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  );

  const averageSale = sales.length ? totalRevenue / sales.length : 0;

  const styles = createStyles(colors, isWide, isCompact);

  return (
    <View style={styles.app}>
      {isWide && <Sidebar activePage="Sales History" isWide />}

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Sales History"
          subtitle="Your completed transactions, organized in one place"
        />

        {!isWide && <Sidebar activePage="Sales History" isWide={false} />}

        {/* Page heading */}
        <View style={styles.pageHeading}>
          <View style={styles.headingCopy}>
            <View style={styles.eyebrow}>
              <View style={styles.eyebrowDot} />
              <Text style={styles.eyebrowText}>BUSINESS RECORDS / 001</Text>
            </View>

            <Text style={styles.pageTitle}>Sales ledger.</Text>

            <Text style={styles.pageSubtitle}>
              A complete record of your shop's transactions.
            </Text>
          </View>

          <Pressable
            style={styles.newSaleButton}
            onPress={() => router.push("/sales")}
          >
            <ArrowLeft size={15} color="#FFFFFF" />
            <Text style={styles.newSaleText}>New sale</Text>
          </Pressable>
        </View>

        {/* Revenue feature */}
        <View style={styles.revenueCard}>
          <View style={styles.revenueTop}>
            <View style={styles.revenueLabelGroup}>
              <View style={styles.revenueIcon}>
                <Wallet size={17} color="#FFFFFF" />
              </View>

              <View>
                <Text style={styles.revenueEyebrow}>LIFETIME REVENUE</Text>
                <Text style={styles.revenueCaption}>Total completed sales</Text>
              </View>
            </View>

            <View style={styles.salesCountBadge}>
              <Text style={styles.salesCountText}>
                {sales.length} {sales.length === 1 ? "SALE" : "SALES"}
              </Text>
            </View>
          </View>

          <Text style={styles.revenueAmount}>{formatPrice(totalRevenue)}</Text>

          <View style={styles.revenueRule}>
            <View style={styles.revenueRuleAccent} />
          </View>

          <View style={styles.metricsRow}>
            <View style={styles.metric}>
              <View style={styles.metricIcon}>
                <Receipt size={14} color="#D9CFFF" />
              </View>
              <Text style={styles.metricLabel}>Transactions</Text>
              <Text style={styles.metricValue}>{sales.length}</Text>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metric}>
              <View style={styles.metricIcon}>
                <Package size={14} color="#D9CFFF" />
              </View>
              <Text style={styles.metricLabel}>Units sold</Text>
              <Text style={styles.metricValue}>{totalItems}</Text>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metric}>
              <View style={styles.metricIcon}>
                <TrendingUp size={14} color="#D9CFFF" />
              </View>
              <Text style={styles.metricLabel}>Average sale</Text>
              <Text style={styles.metricValueSmall}>
                {formatPrice(averageSale)}
              </Text>
            </View>
          </View>

          <View style={styles.revenueDecoration}>
            <ShoppingBag size={116} color="#FFFFFF" />
          </View>
        </View>

        {/* Records heading */}
        <View style={styles.recordsHeading}>
          <View>
            <View style={styles.recordsTitleRow}>
              <Text style={styles.sectionTitle}>Transaction records</Text>
              <View style={styles.titleUnderline} />
            </View>
            <Text style={styles.sectionSubtitle}>
              Search, review and print your invoices.
            </Text>
          </View>

          <View style={styles.recordCounter}>
            <FileText size={14} color={colors.primary} />
            <Text style={styles.recordCounterText}>
              {filteredSales.length} found
            </Text>
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Search size={18} color={colors.textMuted} />

          <TextInput
            style={styles.searchInput}
            placeholder="Search invoice or product..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />

          {search.length > 0 && (
            <Pressable
              onPress={() => setSearch("")}
              hitSlop={10}
              accessibilityLabel="Clear search"
            >
              <X size={17} color={colors.textMuted} />
            </Pressable>
          )}
        </View>

        {/* Transaction records */}
        {filteredSales.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Receipt size={29} color={colors.primary} />
            </View>

            <Text style={styles.emptyTitle}>
              {sales.length === 0
                ? "Your ledger starts here"
                : "No matching transactions"}
            </Text>

            <Text style={styles.emptyDescription}>
              {sales.length === 0
                ? "Completed sales will appear here with their invoice details and printable receipts."
                : "Try another invoice number or product name."}
            </Text>

            {sales.length === 0 && (
              <Pressable
                style={styles.emptyButton}
                onPress={() => router.push("/sales")}
              >
                <Text style={styles.emptyButtonText}>Create first sale</Text>
                <ArrowUpRight size={15} color="#FFFFFF" />
              </Pressable>
            )}
          </View>
        ) : (
          <View style={styles.salesList}>
            {filteredSales.map((sale) => {
              const isExpanded = selectedSale === sale.id;

              const itemCount = sale.items.reduce(
                (sum, item) => sum + item.quantity,
                0,
              );

              const date = new Date(sale.createdAt);

              return (
                <View key={sale.id} style={styles.saleCard}>
                  <Pressable
                    style={[
                      styles.saleSummary,
                      isExpanded && styles.saleSummaryExpanded,
                    ]}
                    onPress={() => setSelectedSale(isExpanded ? null : sale.id)}
                  >
                    <View style={styles.dateBlock}>
                      <Text style={styles.dateDay}>
                        {date.toLocaleDateString("en-PK", {
                          day: "2-digit",
                        })}
                      </Text>
                      <Text style={styles.dateMonth}>
                        {date
                          .toLocaleDateString("en-PK", {
                            month: "short",
                          })
                          .toUpperCase()}
                      </Text>
                    </View>

                    <View style={styles.saleInfo}>
                      <View style={styles.invoiceTitleRow}>
                        <Text style={styles.invoiceNumber}>
                          {sale.invoiceNumber}
                        </Text>

                        <View style={styles.paidBadge}>
                          <View style={styles.paidDot} />
                          <Text style={styles.paidText}>PAID</Text>
                        </View>
                      </View>

                      <View style={styles.saleMeta}>
                        <Clock3 size={12} color={colors.textMuted} />
                        <Text style={styles.metaText}>
                          {formatTime(sale.createdAt)}
                        </Text>
                        <View style={styles.metaSeparator} />
                        <Package size={12} color={colors.textMuted} />
                        <Text style={styles.metaText}>
                          {itemCount} {itemCount === 1 ? "unit" : "units"}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.saleAmount}>
                      <Text style={styles.amountCaption}>SALE TOTAL</Text>
                      <Text style={styles.amountValue}>
                        {formatPrice(sale.total)}
                      </Text>
                    </View>

                    <View style={styles.expandButton}>
                      {isExpanded ? (
                        <ChevronUp size={17} color={colors.primary} />
                      ) : (
                        <ChevronDown size={17} color={colors.textSecondary} />
                      )}
                    </View>
                  </Pressable>

                  {isExpanded && (
                    <View style={styles.details}>
                      <View style={styles.detailsHeading}>
                        <View style={styles.detailsTitleGroup}>
                          <Text style={styles.detailsEyebrow}>
                            INVOICE BREAKDOWN
                          </Text>
                          <Text style={styles.detailsTitle}>
                            {sale.invoiceNumber}
                          </Text>
                          <Text style={styles.detailsDate}>
                            {formatDate(sale.createdAt)} ·{" "}
                            {formatTime(sale.createdAt)}
                          </Text>
                        </View>

                        <PrintInvoiceButton sale={sale} />
                      </View>

                      <View style={styles.tableHeader}>
                        <Text style={[styles.tableLabel, { flex: 2 }]}>
                          PRODUCT
                        </Text>
                        <Text style={[styles.tableLabel, { flex: 1 }]}>
                          SIZE / COLOR
                        </Text>
                        <Text
                          style={[
                            styles.tableLabel,
                            { width: 34, textAlign: "center" },
                          ]}
                        >
                          QTY
                        </Text>
                        <Text
                          style={[
                            styles.tableLabel,
                            { flex: 1, textAlign: "right" },
                          ]}
                        >
                          TOTAL
                        </Text>
                      </View>

                      {sale.items.map((item, itemIndex) => (
                        <View
                          key={item.id}
                          style={[
                            styles.tableRow,
                            itemIndex === sale.items.length - 1 &&
                              styles.lastTableRow,
                          ]}
                        >
                          <View style={{ flex: 2, minWidth: 0 }}>
                            <Text style={styles.productName}>
                              {item.productName}
                            </Text>
                            <Text style={styles.unitPrice}>
                              {formatPrice(item.unitPrice)} / item
                            </Text>
                          </View>

                          <View style={styles.variantContainer}>
                            <Text style={styles.variantText}>{item.size}</Text>
                            <Text style={styles.variantColor}>
                              {item.color}
                            </Text>
                          </View>

                          <Text style={styles.quantityText}>
                            {item.quantity}
                          </Text>

                          <Text style={styles.itemAmount}>
                            {formatPrice(item.subtotal)}
                          </Text>
                        </View>
                      ))}

                      <View style={styles.invoiceTotalRow}>
                        <View>
                          <Text style={styles.invoiceTotalLabel}>
                            Total paid
                          </Text>
                          <Text style={styles.invoiceTotalNote}>
                            {itemCount} units across {sale.items.length}{" "}
                            {sale.items.length === 1 ? "item" : "items"}
                          </Text>
                        </View>

                        <Text style={styles.invoiceTotal}>
                          {formatPrice(sale.total)}
                        </Text>
                      </View>

                      <View style={styles.recordedRow}>
                        <View style={styles.recordedIcon}>
                          <CalendarDays size={12} color={colors.primary} />
                        </View>
                        <Text style={styles.timestamp}>
                          Transaction recorded on {formatDate(sale.createdAt)}
                        </Text>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerMark}>
            <Receipt size={14} color={colors.primary} />
          </View>
          <Text style={styles.footerText}>INVENTORYPRO</Text>
          <View style={styles.footerDivider} />
          <Text style={styles.footerSubtext}>SALES LEDGER</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function createStyles(
  colors: ReturnType<typeof useAppTheme>["colors"],
  isWide: boolean,
  isCompact: boolean,
) {
  return StyleSheet.create({
    app: {
      flex: 1,
      flexDirection: "row",
      backgroundColor: colors.background,
    },
    main: {
      flex: 1,
      minWidth: 0,
    },
    content: {
      paddingTop: 25,
      paddingBottom: 55,
      paddingHorizontal: isWide ? 42 : isCompact ? 15 : 25,
      width: "100%",
      maxWidth: 1480,
      alignSelf: "center",
      gap: 21,
    },

    // Page heading
    pageHeading: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-end",
      flexWrap: "wrap",
      gap: 17,
      marginTop: 9,
      marginBottom: 2,
    },
    headingCopy: {
      flex: 1,
      minWidth: 220,
    },
    eyebrow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 10,
    },
    eyebrowDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.accentDark,
    },
    eyebrowText: {
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.8,
      color: colors.primary,
    },
    pageTitle: {
      fontSize: isWide ? 36 : 29,
      lineHeight: isWide ? 42 : 35,
      fontWeight: "900",
      letterSpacing: -1.5,
      color: colors.text,
    },
    pageSubtitle: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 6,
    },
    newSaleButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      paddingHorizontal: 17,
      paddingVertical: 12,
      borderRadius: 10,
      minHeight: 42,
    },
    newSaleText: {
      fontSize: 11,
      fontWeight: "800",
      color: "#FFFFFF",
    },

    // Revenue panel
    revenueCard: {
      backgroundColor: colors.navy,
      borderRadius: 19,
      padding: isWide ? 28 : 20,
      overflow: "hidden",
      position: "relative",
    },
    revenueTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 10,
    },
    revenueLabelGroup: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
    },
    revenueIcon: {
      width: 36,
      height: 36,
      borderRadius: 11,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    revenueEyebrow: {
      color: "#FFFFFF",
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 1.3,
    },
    revenueCaption: {
      color: "#BFC0CF",
      fontSize: 10,
      marginTop: 4,
    },
    salesCountBadge: {
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 7,
      backgroundColor: "rgba(255,255,255,0.12)",
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.10)",
    },
    salesCountText: {
      color: "#FFFFFF",
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 0.8,
    },
    revenueAmount: {
      color: "#FFFFFF",
      fontSize: isWide ? 39 : isCompact ? 27 : 33,
      fontWeight: "900",
      letterSpacing: -1.4,
      marginTop: 22,
    },
    revenueRule: {
      height: 1,
      backgroundColor: "rgba(255,255,255,0.16)",
      marginTop: 23,
      marginBottom: 18,
    },
    revenueRuleAccent: {
      height: 2,
      width: 46,
      backgroundColor: colors.accent,
      marginTop: -1,
    },
    metricsRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: isCompact ? 8 : 17,
      flexWrap: "wrap",
    },
    metric: {
      flex: 1,
      minWidth: isCompact ? 75 : 90,
      gap: 5,
    },
    metricIcon: {
      width: 25,
      height: 25,
      borderRadius: 7,
      backgroundColor: "rgba(255,255,255,0.10)",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 3,
    },
    metricLabel: {
      color: "#BFC0CF",
      fontSize: 9,
      fontWeight: "600",
    },
    metricValue: {
      color: "#FFFFFF",
      fontSize: isCompact ? 14 : 17,
      fontWeight: "900",
    },
    metricValueSmall: {
      color: "#FFFFFF",
      fontSize: isCompact ? 11 : 13,
      fontWeight: "900",
    },
    metricDivider: {
      width: 1,
      height: 48,
      backgroundColor: "rgba(255,255,255,0.17)",
    },
    revenueDecoration: {
      position: "absolute",
      right: 35,
      top: 70,
      opacity: 0.045,
      transform: [{ rotate: "-15deg" }],
    },

    // Records heading
    recordsHeading: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-end",
      flexWrap: "wrap",
      gap: 12,
      marginTop: 10,
    },
    recordsTitleRow: {
      gap: 7,
      alignSelf: "flex-start",
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: "900",
      letterSpacing: -0.6,
      color: colors.text,
    },
    titleUnderline: {
      width: 31,
      height: 3,
      borderRadius: 2,
      backgroundColor: colors.accentDark,
    },
    sectionSubtitle: {
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 7,
    },
    recordCounter: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      paddingHorizontal: 11,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: colors.accentBackground,
    },
    recordCounterText: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: "800",
    },

    // Search
    searchBox: {
      minHeight: 49,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      borderRadius: 11,
      paddingHorizontal: 14,
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
    },
    searchInput: {
      flex: 1,
      minWidth: 0,
      color: colors.text,
      fontSize: 12,
      paddingVertical: 12,
      outlineStyle: "none",
    } as any,

    // Sales list
    salesList: {
      gap: 12,
    },
    saleCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      overflow: "hidden",
    },
    saleSummary: {
      flexDirection: "row",
      alignItems: "center",
      padding: isWide ? 18 : 12,
      gap: isWide ? 15 : 9,
    },
    saleSummaryExpanded: {
      backgroundColor: colors.accentBackground,
    },
    dateBlock: {
      width: isCompact ? 43 : 49,
      height: 54,
      borderRadius: 10,
      backgroundColor: colors.accentBackground,
      borderWidth: 1,
      borderColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    dateDay: {
      fontSize: 20,
      fontWeight: "900",
      lineHeight: 23,
      color: colors.primary,
    },
    dateMonth: {
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1,
      color: colors.textSecondary,
      marginTop: 2,
    },
    saleInfo: {
      flex: 1,
      minWidth: 0,
      gap: 7,
    },
    invoiceTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 7,
    },
    invoiceNumber: {
      fontSize: isCompact ? 11 : 13,
      fontWeight: "900",
      color: colors.text,
    },
    paidBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 7,
      paddingVertical: 4,
      borderRadius: 20,
      backgroundColor: colors.successBackground,
    },
    paidDot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.success,
    },
    paidText: {
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 0.5,
      color: colors.success,
    },
    saleMeta: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 5,
    },
    metaText: {
      fontSize: 9,
      color: colors.textSecondary,
    },
    metaSeparator: {
      width: 3,
      height: 3,
      borderRadius: 2,
      backgroundColor: colors.textMuted,
      marginHorizontal: 2,
    },
    saleAmount: {
      alignItems: "flex-end",
      gap: 5,
    },
    amountCaption: {
      color: colors.textMuted,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 0.8,
    },
    amountValue: {
      color: colors.primary,
      fontSize: isCompact ? 10 : 14,
      fontWeight: "900",
    },
    expandButton: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },

    // Expanded invoice
    details: {
      padding: isWide ? 21 : 13,
      paddingTop: 18,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    detailsHeading: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 12,
      marginBottom: 19,
    },
    detailsTitleGroup: {
      flex: 1,
      minWidth: 150,
    },
    detailsEyebrow: {
      color: colors.primary,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.4,
      marginBottom: 5,
    },
    detailsTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "900",
    },
    detailsDate: {
      color: colors.textMuted,
      fontSize: 10,
      marginTop: 5,
    },
    tableHeader: {
      flexDirection: "row",
      alignItems: "center",
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 7,
    },
    tableLabel: {
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 0.6,
      color: colors.textMuted,
    },
    tableRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 13,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 7,
    },
    lastTableRow: {
      borderBottomWidth: 0,
    },
    productName: {
      fontSize: 10,
      fontWeight: "800",
      color: colors.text,
    },
    unitPrice: {
      fontSize: 9,
      color: colors.textMuted,
      marginTop: 4,
    },
    variantContainer: {
      flex: 1,
      gap: 3,
    },
    variantText: {
      fontSize: 10,
      fontWeight: "700",
      color: colors.text,
    },
    variantColor: {
      fontSize: 9,
      color: colors.textSecondary,
    },
    quantityText: {
      width: 34,
      textAlign: "center",
      fontSize: 11,
      fontWeight: "800",
      color: colors.text,
    },
    itemAmount: {
      flex: 1,
      textAlign: "right",
      fontSize: 10,
      fontWeight: "800",
      color: colors.text,
    },
    invoiceTotalRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: 16,
      marginTop: 4,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    invoiceTotalLabel: {
      fontSize: 12,
      fontWeight: "900",
      color: colors.text,
    },
    invoiceTotalNote: {
      fontSize: 9,
      color: colors.textMuted,
      marginTop: 4,
    },
    invoiceTotal: {
      fontSize: 17,
      fontWeight: "900",
      color: colors.primary,
    },
    recordedRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 16,
      paddingTop: 12,
      borderTopWidth: 1,
      borderStyle: "dashed",
      borderTopColor: colors.border,
    },
    recordedIcon: {
      width: 25,
      height: 25,
      borderRadius: 7,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    timestamp: {
      fontSize: 9,
      color: colors.textMuted,
    },

    // Empty state
    emptyState: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: 49,
      paddingHorizontal: 22,
    },
    emptyIcon: {
      width: 65,
      height: 65,
      borderRadius: 21,
      backgroundColor: colors.accentBackground,
      borderWidth: 1,
      borderColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 17,
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: "900",
      color: colors.text,
      textAlign: "center",
    },
    emptyDescription: {
      fontSize: 11,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 19,
      marginTop: 8,
      maxWidth: 320,
    },
    emptyButton: {
      marginTop: 20,
      backgroundColor: colors.primary,
      paddingHorizontal: 17,
      paddingVertical: 11,
      borderRadius: 9,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    emptyButtonText: {
      color: "#FFFFFF",
      fontSize: 11,
      fontWeight: "800",
    },

    // Footer
    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      paddingTop: 19,
      marginTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    footerMark: {
      width: 27,
      height: 27,
      borderRadius: 8,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    footerText: {
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1,
      color: colors.textSecondary,
    },
    footerDivider: {
      height: 12,
      width: 1,
      backgroundColor: colors.border,
    },
    footerSubtext: {
      fontSize: 9,
      fontWeight: "700",
      letterSpacing: 1,
      color: colors.textMuted,
    },
  });
}
