import React, { useMemo, useState } from "react";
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
  Shirt,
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
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Unknown date";
  return parsed.toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleTimeString("en-PK", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SalesHistoryScreen() {
  const { colors } = useAppTheme();
  const { sales } = useSales();
  const router = useRouter();
  const { width } = useWindowDimensions();

  const isWide = width >= 980;
  const isCompact = width < 560;
  const [search, setSearch] = useState("");
  const [selectedSale, setSelectedSale] = useState<number | null>(null);

  const filteredSales = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return sales;
    return sales.filter(
      (sale) =>
        sale.invoiceNumber.toLowerCase().includes(query) ||
        sale.items.some((item) =>
          item.productName.toLowerCase().includes(query),
        ),
    );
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
          subtitle="Review completed sales and manage your invoices"
        />

        {!isWide && <Sidebar activePage="Sales History" isWide={false} />}

        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <View style={styles.eyebrow}>
              <View style={styles.eyebrowLine} />
              <Text style={styles.eyebrowText}>THREADSTOCK / SALES LEDGER</Text>
            </View>
            <Text style={styles.pageTitle}>Sales history</Text>
            <Text style={styles.pageSubtitle}>
              Review completed transactions, check invoice details, and print
              customer receipts.
            </Text>
          </View>
          <Pressable
            style={styles.newSaleButton}
            onPress={() => router.push("/sales")}
          >
            <ArrowLeft size={16} color="#FFFFFF" />
            <Text style={styles.newSaleText}>New sale</Text>
          </Pressable>
        </View>

        <View style={styles.overviewGrid}>
          <View style={styles.revenueCard}>
            <View style={styles.revenueTop}>
              <View style={styles.revenueIcon}>
                <Wallet size={19} color="#FFFFFF" />
              </View>
              <View style={styles.revenueTitleGroup}>
                <Text style={styles.revenueEyebrow}>TOTAL REVENUE</Text>
                <Text style={styles.revenueCaption}>
                  From completed transactions
                </Text>
              </View>
              <View style={styles.revenueStatus}>
                <View style={styles.statusDot} />
                <Text style={styles.revenueStatusText}>RECORDED</Text>
              </View>
            </View>
            <Text
              style={[
                styles.revenueAmount,
                isCompact && styles.revenueAmountCompact,
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {formatPrice(totalRevenue)}
            </Text>
            <View style={styles.revenueBottom}>
              <View style={styles.revenueBottomLine} />
              <Text style={styles.revenueBottomText}>
                {sales.length} completed{" "}
                {sales.length === 1 ? "transaction" : "transactions"}
              </Text>
            </View>
            <View style={styles.revenueDecoration}>
              <ShoppingBag size={126} color="#FFFFFF" />
            </View>
          </View>

          <View style={styles.statsColumn}>
            <View style={styles.statCard}>
              <View style={styles.statTop}>
                <View style={styles.statIcon}>
                  <Receipt size={16} color={colors.primary} />
                </View>
                <Text style={styles.statLabel}>TRANSACTIONS</Text>
              </View>
              <Text style={styles.statValue}>{sales.length}</Text>
              <Text style={styles.statDescription}>Completed sales</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statTop}>
                <View style={styles.statIcon}>
                  <Package size={16} color={colors.primary} />
                </View>
                <Text style={styles.statLabel}>UNITS SOLD</Text>
              </View>
              <Text style={styles.statValue}>{totalItems}</Text>
              <Text style={styles.statDescription}>Total items sold</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statTop}>
                <View style={styles.statIcon}>
                  <TrendingUp size={16} color={colors.primary} />
                </View>
                <Text style={styles.statLabel}>AVERAGE SALE</Text>
              </View>
              <Text
                style={styles.statValueSmall}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {formatPrice(averageSale)}
              </Text>
              <Text style={styles.statDescription}>Per transaction</Text>
            </View>
          </View>
        </View>

        <View style={styles.recordsSection}>
          <View style={styles.recordsHeading}>
            <View style={styles.recordsHeadingLeft}>
              <View style={styles.sectionIcon}>
                <FileText size={18} color={colors.primary} />
              </View>
              <View style={styles.headingTextGroup}>
                <Text style={styles.sectionTitle}>Transaction records</Text>
                <Text style={styles.sectionSubtitle}>
                  Find, review, and print your sales invoices.
                </Text>
              </View>
            </View>
            <View style={styles.recordCounter}>
              <Text style={styles.recordCounterNumber}>
                {filteredSales.length}
              </Text>
              <Text style={styles.recordCounterLabel}>RECORDS</Text>
            </View>
          </View>

          <View style={styles.searchBox}>
            <Search size={18} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search invoice number or product..."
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

          <View style={styles.resultsHeader}>
            <Text style={styles.resultsLabel}>
              {search.trim() ? "SEARCH RESULTS" : "ALL TRANSACTIONS"}
            </Text>
            <Text style={styles.resultsCount}>
              Showing {filteredSales.length} of {sales.length}
            </Text>
          </View>

          {filteredSales.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Receipt size={28} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>
                {sales.length === 0
                  ? "Your sales ledger is empty"
                  : "No matching transactions"}
              </Text>
              <Text style={styles.emptyDescription}>
                {sales.length === 0
                  ? "When you complete a sale, its invoice and transaction details will appear here."
                  : "Try a different invoice number or product name."}
              </Text>
              {sales.length === 0 && (
                <Pressable
                  style={styles.emptyButton}
                  onPress={() => router.push("/sales")}
                >
                  <Text style={styles.emptyButtonText}>
                    Create your first sale
                  </Text>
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
                const validDate = !Number.isNaN(date.getTime());

                return (
                  <View key={sale.id} style={styles.saleCard}>
                    <Pressable
                      style={[
                        styles.saleSummary,
                        isExpanded && styles.saleSummaryExpanded,
                      ]}
                      onPress={() =>
                        setSelectedSale(isExpanded ? null : sale.id)
                      }
                      accessibilityRole="button"
                      accessibilityLabel={`${sale.invoiceNumber}, ${formatPrice(sale.total)}, ${isExpanded ? "collapse" : "expand"} invoice details`}
                    >
                      <View style={styles.dateBlock}>
                        <Text style={styles.dateDay}>
                          {validDate
                            ? date.toLocaleDateString("en-PK", {
                                day: "2-digit",
                              })
                            : "--"}
                        </Text>
                        <Text style={styles.dateMonth}>
                          {validDate
                            ? date
                                .toLocaleDateString("en-PK", { month: "short" })
                                .toUpperCase()
                            : "DATE"}
                        </Text>
                      </View>

                      <View style={styles.saleInfo}>
                        <View style={styles.invoiceTitleRow}>
                          <Text style={styles.invoiceNumber} numberOfLines={1}>
                            {sale.invoiceNumber}
                          </Text>
                          <View style={styles.paidBadge}>
                            <View style={styles.paidDot} />
                            <Text style={styles.paidText}>COMPLETED</Text>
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
                        <Text
                          style={styles.amountValue}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                        >
                          {formatPrice(sale.total)}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.expandButton,
                          isExpanded && styles.expandButtonActive,
                        ]}
                      >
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
                              INVOICE DETAILS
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

                        <View style={styles.itemsPanel}>
                          <View style={styles.tableHeader}>
                            <Text style={[styles.tableLabel, { flex: 2 }]}>
                              PRODUCT
                            </Text>
                            <Text style={[styles.tableLabel, { flex: 1 }]}>
                              VARIANT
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
                              <View style={styles.productColumn}>
                                <Text
                                  style={styles.productName}
                                  numberOfLines={2}
                                >
                                  {item.productName}
                                </Text>
                                <Text style={styles.unitPrice}>
                                  {formatPrice(item.unitPrice)} / item
                                </Text>
                              </View>
                              <View style={styles.variantContainer}>
                                <Text style={styles.variantText}>
                                  {item.size}
                                </Text>
                                <Text
                                  style={styles.variantColor}
                                  numberOfLines={1}
                                >
                                  {item.color}
                                </Text>
                              </View>
                              <Text style={styles.quantityText}>
                                {item.quantity}
                              </Text>
                              <Text
                                style={styles.itemAmount}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                              >
                                {formatPrice(item.subtotal)}
                              </Text>
                            </View>
                          ))}
                        </View>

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
                            <CalendarDays size={13} color={colors.primary} />
                          </View>
                          <Text style={styles.timestamp}>
                            Recorded on {formatDate(sale.createdAt)}
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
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

function createStyles(
  colors: ReturnType<typeof useAppTheme>["colors"],
  isWide: boolean,
  isCompact: boolean,
) {
  return StyleSheet.create({
    app: { flex: 1, flexDirection: "row", backgroundColor: colors.background },
    main: { flex: 1, minWidth: 0 },
    content: {
      width: "100%",
      maxWidth: 1500,
      alignSelf: "center",
      paddingHorizontal: isWide ? 38 : 17,
      paddingTop: isWide ? 25 : 15,
      paddingBottom: 48,
      gap: 25,
    },
    hero: {
      flexDirection: isCompact ? "column" : "row",
      justifyContent: "space-between",
      alignItems: isCompact ? "stretch" : "flex-end",
      gap: 17,
      marginTop: 4,
      padding: isWide ? 25 : 19,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    heroCopy: { flex: 1, minWidth: 0 },
    eyebrow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      marginBottom: 10,
    },
    eyebrowLine: {
      width: 23,
      height: 3,
      borderRadius: 2,
      backgroundColor: colors.accentDark,
    },
    eyebrowText: {
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.5,
      color: colors.primary,
    },
    pageTitle: {
      fontSize: isWide ? 32 : 28,
      lineHeight: isWide ? 39 : 35,
      fontWeight: "900",
      letterSpacing: -1.1,
      color: colors.text,
    },
    pageSubtitle: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 7,
      lineHeight: 19,
      maxWidth: 570,
    },
    newSaleButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      backgroundColor: colors.primary,
      paddingHorizontal: 17,
      paddingVertical: 12,
      borderRadius: 11,
      minHeight: 43,
      alignSelf: isCompact ? "flex-start" : "auto",
    },
    newSaleText: { fontSize: 11, fontWeight: "800", color: "#FFFFFF" },
    overviewGrid: { flexDirection: isWide ? "row" : "column", gap: 13 },
    revenueCard: {
      flex: isWide ? 1.5 : undefined,
      minHeight: isWide ? 226 : 195,
      backgroundColor: colors.navy,
      borderRadius: 19,
      padding: isWide ? 25 : 20,
      overflow: "hidden",
      justifyContent: "space-between",
      position: "relative",
    },
    revenueTop: { flexDirection: "row", alignItems: "center", gap: 11 },
    revenueIcon: {
      width: 39,
      height: 39,
      borderRadius: 12,
      backgroundColor: colors.primaryDark,
      alignItems: "center",
      justifyContent: "center",
    },
    revenueTitleGroup: { flex: 1, minWidth: 0 },
    revenueEyebrow: {
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 1.3,
      color: colors.textOnDark,
    },
    revenueCaption: { fontSize: 10, color: "#D1C9DC", marginTop: 4 },
    revenueStatus: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 9,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: "rgba(255,255,255,0.10)",
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: "#A9E5C1",
    },
    revenueStatusText: {
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 0.6,
      color: "#E7E2F4",
    },
    revenueAmount: {
      color: "#FFFFFF",
      fontSize: isWide ? 37 : 32,
      fontWeight: "900",
      letterSpacing: -1.2,
      marginTop: 20,
      maxWidth: "95%",
    },
    revenueAmountCompact: { fontSize: 27 },
    revenueBottom: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      marginTop: 18,
    },
    revenueBottomLine: {
      width: 27,
      height: 3,
      borderRadius: 2,
      backgroundColor: "#D9B9E8",
    },
    revenueBottomText: { color: "#D2CDE0", fontSize: 10, fontWeight: "600" },
    revenueDecoration: {
      position: "absolute",
      right: 18,
      bottom: 15,
      opacity: 0.045,
      transform: [{ rotate: "-15deg" }],
    },
    statsColumn: { flex: 1, flexDirection: isWide ? "column" : "row", gap: 10 },
    statCard: {
      flex: 1,
      minWidth: 0,
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      padding: isCompact ? 11 : 14,
      justifyContent: "center",
      gap: 7,
    },
    statTop: {
      flexDirection: isCompact ? "column" : "row",
      alignItems: isCompact ? "flex-start" : "center",
      gap: 7,
    },
    statIcon: {
      width: 30,
      height: 30,
      borderRadius: 9,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    statLabel: {
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 0.6,
      color: colors.textMuted,
    },
    statValue: {
      fontSize: 23,
      fontWeight: "900",
      letterSpacing: -0.7,
      color: colors.text,
    },
    statValueSmall: {
      fontSize: isCompact ? 11 : 17,
      fontWeight: "900",
      letterSpacing: -0.4,
      color: colors.text,
    },
    statDescription: { fontSize: 9, color: colors.textMuted },
    recordsSection: { gap: 15 },
    recordsHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    recordsHeadingLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      flex: 1,
      minWidth: 0,
    },
    headingTextGroup: { flex: 1, minWidth: 0 },
    sectionIcon: {
      width: 39,
      height: 39,
      borderRadius: 12,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.accent,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "900",
      letterSpacing: -0.4,
      color: colors.text,
    },
    sectionSubtitle: {
      fontSize: 10,
      color: colors.textSecondary,
      marginTop: 4,
    },
    recordCounter: {
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: colors.accentBackground,
      minWidth: 65,
    },
    recordCounterNumber: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "900",
    },
    recordCounterLabel: {
      color: colors.textMuted,
      fontSize: 7,
      fontWeight: "900",
      letterSpacing: 0.8,
      marginTop: 2,
    },
    searchBox: {
      minHeight: 49,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      borderRadius: 12,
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
    resultsHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 2,
    },
    resultsLabel: {
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.1,
      color: colors.textSecondary,
    },
    resultsCount: { fontSize: 9, color: colors.textMuted },
    salesList: { gap: 11 },
    saleCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      overflow: "hidden",
    },
    saleSummary: {
      flexDirection: "row",
      alignItems: "center",
      padding: isWide ? 17 : 11,
      gap: isWide ? 14 : 8,
      minHeight: 82,
    },
    saleSummaryExpanded: { backgroundColor: colors.accentBackground },
    dateBlock: {
      width: isCompact ? 40 : 48,
      height: 53,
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
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 0.7,
      color: colors.textSecondary,
      marginTop: 2,
    },
    saleInfo: { flex: 1, minWidth: 0, gap: 7 },
    invoiceTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 7,
    },
    invoiceNumber: {
      fontSize: isCompact ? 10 : 12,
      fontWeight: "900",
      color: colors.text,
      flexShrink: 1,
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
      fontSize: 7,
      fontWeight: "900",
      letterSpacing: 0.4,
      color: colors.success,
    },
    saleMeta: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 5,
    },
    metaText: { fontSize: 9, color: colors.textSecondary },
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
      maxWidth: isCompact ? 82 : 145,
      minWidth: 0,
    },
    amountCaption: {
      color: colors.textMuted,
      fontSize: 7,
      fontWeight: "900",
      letterSpacing: 0.7,
    },
    amountValue: {
      color: colors.primary,
      fontSize: isCompact ? 9 : 13,
      fontWeight: "900",
    },
    expandButton: {
      width: 29,
      height: 29,
      borderRadius: 9,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },
    expandButtonActive: { backgroundColor: colors.surface },
    details: {
      padding: isWide ? 20 : 12,
      paddingTop: 17,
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
      marginBottom: 16,
    },
    detailsTitleGroup: { flex: 1, minWidth: 150 },
    detailsEyebrow: {
      color: colors.primary,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.3,
      marginBottom: 5,
    },
    detailsTitle: { color: colors.text, fontSize: 15, fontWeight: "900" },
    detailsDate: { color: colors.textMuted, fontSize: 9, marginTop: 5 },
    itemsPanel: {
      backgroundColor: colors.surface,
      borderRadius: 11,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: isCompact ? 8 : 12,
    },
    tableHeader: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 11,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 6,
    },
    tableLabel: {
      fontSize: 7,
      fontWeight: "900",
      letterSpacing: 0.5,
      color: colors.textMuted,
    },
    tableRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 6,
    },
    lastTableRow: { borderBottomWidth: 0 },
    productColumn: { flex: 2, minWidth: 0 },
    productName: {
      fontSize: isCompact ? 9 : 10,
      fontWeight: "800",
      color: colors.text,
    },
    unitPrice: { fontSize: 8, color: colors.textMuted, marginTop: 4 },
    variantContainer: { flex: 1, minWidth: 0, gap: 3 },
    variantText: { fontSize: 9, fontWeight: "700", color: colors.text },
    variantColor: { fontSize: 8, color: colors.textSecondary },
    quantityText: {
      width: 34,
      textAlign: "center",
      fontSize: 10,
      fontWeight: "800",
      color: colors.text,
    },
    itemAmount: {
      flex: 1,
      minWidth: 0,
      textAlign: "right",
      fontSize: isCompact ? 8 : 10,
      fontWeight: "800",
      color: colors.text,
    },
    invoiceTotalRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: 15,
      marginTop: 13,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    invoiceTotalLabel: { fontSize: 12, fontWeight: "900", color: colors.text },
    invoiceTotalNote: { fontSize: 9, color: colors.textMuted, marginTop: 4 },
    invoiceTotal: { fontSize: 17, fontWeight: "900", color: colors.primary },
    recordedRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 15,
      paddingTop: 12,
      borderTopWidth: 1,
      borderStyle: "dashed",
      borderTopColor: colors.border,
    },
    recordedIcon: {
      width: 25,
      height: 25,
      borderRadius: 8,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    timestamp: { fontSize: 9, color: colors.textMuted },
    emptyState: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: 48,
      paddingHorizontal: 22,
    },
    emptyIcon: {
      width: 64,
      height: 64,
      borderRadius: 20,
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
      borderRadius: 10,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    emptyButtonText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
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
    footerText: {
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1,
      color: colors.textSecondary,
    },
    footerDivider: { height: 12, width: 1, backgroundColor: colors.border },
    footerSubtext: {
      fontSize: 9,
      fontWeight: "700",
      letterSpacing: 1,
      color: colors.textMuted,
    },
  });
}
