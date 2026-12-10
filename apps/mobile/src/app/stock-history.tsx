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
  Search,
  ClipboardList,
  ArrowDownToLine,
  ArrowUpFromLine,
  ShoppingBag,
  SlidersHorizontal,
  Package,
  Clock3,
  X,
  ArrowUpRight,
  ArrowDownRight,
  History,
  Shirt,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useInventory, type StockMovement } from "../context/InventoryContext";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

type FilterType = "all" | "in" | "out" | "sale" | "adjustment";

function getMovementLabel(type: StockMovement["type"]) {
  switch (type) {
    case "product-created":
    case "stock-in":
      return "Stock added";
    case "stock-out":
      return "Stock removed";
    case "sale":
      return "Sale";
    case "adjustment":
      return "Adjustment";
    case "product-deleted":
      return "Product deleted";
    default:
      return "Movement";
  }
}

function getMovementColor(
  type: StockMovement["type"],
  colors: ReturnType<typeof useAppTheme>["colors"],
) {
  switch (type) {
    case "product-created":
    case "stock-in":
      return colors.success;
    case "sale":
    case "stock-out":
    case "product-deleted":
      return colors.danger;
    case "adjustment":
      return colors.warning;
    default:
      return colors.primary;
  }
}

function getMovementIcon(type: StockMovement["type"]) {
  switch (type) {
    case "product-created":
    case "stock-in":
      return ArrowDownToLine;
    case "sale":
      return ShoppingBag;
    case "stock-out":
    case "product-deleted":
      return ArrowUpFromLine;
    case "adjustment":
      return SlidersHorizontal;
    default:
      return Package;
  }
}

function formatDate(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Unknown date";
  return parsed.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function StockHistoryScreen() {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const { movements } = useInventory();
  const isWide = width >= 980;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  const filteredMovements = useMemo(() => {
    const searchText = search.trim().toLowerCase();
    return movements.filter((movement) => {
      const matchesSearch =
        !searchText ||
        movement.productName.toLowerCase().includes(searchText) ||
        movement.size.toLowerCase().includes(searchText) ||
        movement.color.toLowerCase().includes(searchText) ||
        movement.note.toLowerCase().includes(searchText);

      let matchesFilter = true;
      if (filter === "in") {
        matchesFilter =
          movement.type === "stock-in" ||
          movement.type === "product-created" ||
          (movement.type === "adjustment" && movement.quantityDelta > 0);
      } else if (filter === "out") {
        matchesFilter =
          movement.type === "stock-out" ||
          movement.type === "product-deleted" ||
          (movement.type === "adjustment" && movement.quantityDelta < 0);
      } else if (filter === "sale") {
        matchesFilter = movement.type === "sale";
      } else if (filter === "adjustment") {
        matchesFilter = movement.type === "adjustment";
      }
      return matchesSearch && matchesFilter;
    });
  }, [movements, search, filter]);

  const totalAdded = movements.reduce(
    (sum, movement) =>
      movement.quantityDelta > 0 ? sum + movement.quantityDelta : sum,
    0,
  );
  const totalRemoved = movements.reduce(
    (sum, movement) =>
      movement.quantityDelta < 0 ? sum + Math.abs(movement.quantityDelta) : sum,
    0,
  );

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
    hero: {
      marginTop: 20,
      padding: isWide ? 27 : 21,
      borderRadius: 23,
      backgroundColor: colors.navy,
      overflow: "hidden",
    },
    heroEyebrow: {
      color: "#D9C9ED",
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1.7,
    },
    heroTitle: {
      color: "#FFFFFF",
      fontSize: isWide ? 29 : 24,
      fontWeight: "900",
      letterSpacing: -0.8,
      marginTop: 10,
    },
    heroText: {
      color: "#DED6E8",
      fontSize: 13,
      lineHeight: 20,
      marginTop: 7,
      maxWidth: 570,
    },
    heroBottom: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      marginTop: 20,
    },
    heroPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      backgroundColor: "#FFFFFF18",
      borderWidth: 1,
      borderColor: "#FFFFFF22",
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    heroPillText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
    statsGrid: {
      flexDirection: isWide ? "row" : "column",
      gap: 12,
      marginTop: 15,
    },
    statCard: {
      flex: 1,
      minWidth: 0,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 18,
      padding: 17,
    },
    statTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    statIcon: {
      width: 39,
      height: 39,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
    },
    statHint: { color: colors.textMuted, fontSize: 10, fontWeight: "700" },
    statLabel: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
      marginTop: 14,
    },
    statValue: {
      color: colors.text,
      fontSize: 27,
      fontWeight: "900",
      marginTop: 3,
      letterSpacing: -0.8,
    },
    section: { marginTop: 31, marginBottom: 10 },
    sectionTop: {
      flexDirection: isWide ? "row" : "column",
      justifyContent: "space-between",
      alignItems: isWide ? "center" : "flex-start",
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
    countPill: {
      backgroundColor: colors.accentBackground,
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 7,
    },
    countText: { color: colors.primary, fontSize: 11, fontWeight: "800" },
    toolsPanel: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 18,
      padding: 14,
      marginTop: 17,
    },
    searchBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 13,
      minHeight: 46,
    },
    searchInput: {
      flex: 1,
      color: colors.text,
      fontSize: 13,
      outlineStyle: "none",
    } as any,
    clearSearch: { padding: 4 },
    filters: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
    filterButton: {
      borderRadius: 999,
      paddingHorizontal: 13,
      paddingVertical: 8,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
    },
    filterTextActive: { color: "#FFFFFF" },
    listPanel: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 19,
      paddingHorizontal: isWide ? 19 : 13,
      paddingTop: 16,
      paddingBottom: 4,
      marginTop: 13,
    },
    listHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 3,
      paddingBottom: 8,
    },
    listHeaderTitle: { color: colors.text, fontSize: 14, fontWeight: "900" },
    listHeaderMeta: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "600",
    },
    movementRow: {
      paddingVertical: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    movementRowTop: {
      flexDirection: isWide ? "row" : "column",
      gap: 12,
      alignItems: isWide ? "center" : "stretch",
    },
    movementMain: {
      flex: 1,
      minWidth: 0,
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
    },
    movementIcon: {
      width: 42,
      height: 42,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
    },
    movementInfo: { flex: 1, minWidth: 0 },
    productName: { color: colors.text, fontSize: 13, fontWeight: "800" },
    variantText: { color: colors.textSecondary, fontSize: 11, marginTop: 4 },
    noteText: {
      color: colors.textMuted,
      fontSize: 10,
      marginTop: 4,
      lineHeight: 15,
    },
    movementDetails: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 11,
      paddingLeft: isWide ? 8 : 53,
    },
    movementType: {
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 999,
    },
    movementTypeText: { fontSize: 9, fontWeight: "800" },
    quantityChange: {
      fontSize: 16,
      fontWeight: "900",
      minWidth: 42,
      textAlign: "right",
    },
    dateInfo: {
      alignItems: isWide ? "flex-end" : "flex-start",
      minWidth: isWide ? 112 : 88,
    },
    dateText: { color: colors.textSecondary, fontSize: 10, fontWeight: "700" },
    timeText: { color: colors.textMuted, fontSize: 10, marginTop: 3 },
    quantityTrack: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginTop: 10,
      paddingLeft: 53,
    },
    quantityLabel: { color: colors.textMuted, fontSize: 10 },
    quantityValue: { color: colors.text, fontSize: 10, fontWeight: "800" },
    emptyState: {
      alignItems: "center",
      paddingVertical: 48,
      paddingHorizontal: 18,
    },
    emptyIcon: {
      width: 58,
      height: 58,
      borderRadius: 19,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 14,
    },
    emptyTitle: { color: colors.text, fontSize: 15, fontWeight: "900" },
    emptyText: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 7,
      textAlign: "center",
      lineHeight: 19,
      maxWidth: 340,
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

  const filterOptions: { label: string; value: FilterType }[] = [
    { label: "All movements", value: "all" },
    { label: "Stock added", value: "in" },
    { label: "Stock removed", value: "out" },
    { label: "Sales", value: "sale" },
    { label: "Adjustments", value: "adjustment" },
  ];

  function renderMovement(movement: StockMovement) {
    const Icon = getMovementIcon(movement.type);
    const movementColor = getMovementColor(movement.type, colors);
    const isIncrease = movement.quantityDelta > 0;
    const ChangeIcon = isIncrease ? ArrowUpRight : ArrowDownRight;

    return (
      <View key={movement.id} style={styles.movementRow}>
        <View style={styles.movementRowTop}>
          <View style={styles.movementMain}>
            <View
              style={[
                styles.movementIcon,
                { backgroundColor: `${movementColor}18` },
              ]}
            >
              <Icon size={18} color={movementColor} strokeWidth={2.1} />
            </View>
            <View style={styles.movementInfo}>
              <Text style={styles.productName} numberOfLines={1}>
                {movement.productName}
              </Text>
              <Text style={styles.variantText}>
                {movement.size} · {movement.color}
              </Text>
              {!!movement.note && (
                <Text style={styles.noteText} numberOfLines={2}>
                  {movement.note}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.movementDetails}>
            <View
              style={[
                styles.movementType,
                { backgroundColor: `${movementColor}18` },
              ]}
            >
              <Text style={[styles.movementTypeText, { color: movementColor }]}>
                {getMovementLabel(movement.type)}
              </Text>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 2 }}
            >
              <ChangeIcon
                size={14}
                color={isIncrease ? colors.success : colors.danger}
              />
              <Text
                style={[
                  styles.quantityChange,
                  { color: isIncrease ? colors.success : colors.danger },
                ]}
              >
                {isIncrease ? "+" : ""}
                {movement.quantityDelta}
              </Text>
            </View>
            <View style={styles.dateInfo}>
              <Text style={styles.dateText}>
                {formatDate(movement.createdAt)}
              </Text>
              <Text style={styles.timeText}>
                {formatTime(movement.createdAt)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.quantityTrack}>
          <Text style={styles.quantityLabel}>Stock level</Text>
          <Text style={styles.quantityValue}>{movement.previousQuantity}</Text>
          <Text style={styles.quantityLabel}>→</Text>
          <Text style={styles.quantityValue}>{movement.newQuantity}</Text>
          <Text style={styles.quantityLabel}>units</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.app}>
      {isWide && <Sidebar activePage="Stock History" isWide />}
      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Stock History"
          subtitle="Track every change in your shop inventory"
        />
        {!isWide && <Sidebar activePage="Stock History" isWide={false} />}

        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>
            THREADSTOCK / INVENTORY RECORDS
          </Text>
          <Text style={styles.heroTitle}>Stock movement ledger</Text>
          <Text style={styles.heroText}>
            Keep a clear record of every stock update, sale, and adjustment
            across your garment inventory.
          </Text>
          <View style={styles.heroBottom}>
            <View style={styles.heroPill}>
              <History size={14} color="#FFFFFF" />
              <Text style={styles.heroPillText}>
                {movements.length} total records
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: `${colors.primary}18` },
                ]}
              >
                <ClipboardList size={19} color={colors.primary} />
              </View>
              <Text style={styles.statHint}>LIFETIME</Text>
            </View>
            <Text style={styles.statLabel}>Total movements</Text>
            <Text style={styles.statValue}>{movements.length}</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: `${colors.success}18` },
                ]}
              >
                <ArrowDownToLine size={19} color={colors.success} />
              </View>
              <Text style={styles.statHint}>INCOMING</Text>
            </View>
            <Text style={styles.statLabel}>Units added</Text>
            <Text style={styles.statValue}>{totalAdded}</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: `${colors.danger}18` },
                ]}
              >
                <ArrowUpFromLine size={19} color={colors.danger} />
              </View>
              <Text style={styles.statHint}>OUTGOING</Text>
            </View>
            <Text style={styles.statLabel}>Units removed</Text>
            <Text style={styles.statValue}>{totalRemoved}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionTop}>
            <View>
              <Text style={styles.sectionTitle}>Movement records</Text>
              <Text style={styles.sectionSubtitle}>
                Search the ledger or filter by movement type.
              </Text>
            </View>
            <View style={styles.countPill}>
              <Text style={styles.countText}>
                {filteredMovements.length} matching records
              </Text>
            </View>
          </View>

          <View style={styles.toolsPanel}>
            <View style={styles.searchBox}>
              <Search size={17} color={colors.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search product, size, color, or note..."
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
              {search.length > 0 && (
                <Pressable
                  onPress={() => setSearch("")}
                  style={styles.clearSearch}
                >
                  <X size={16} color={colors.textMuted} />
                </Pressable>
              )}
            </View>
            <View style={styles.filters}>
              {filterOptions.map((option) => {
                const active = filter === option.value;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setFilter(option.value)}
                    style={[
                      styles.filterButton,
                      active && styles.filterButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        active && styles.filterTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.listPanel}>
            <View style={styles.listHeader}>
              <Text style={styles.listHeaderTitle}>Activity log</Text>
              <Text style={styles.listHeaderMeta}>
                {filteredMovements.length} records shown
              </Text>
            </View>
            {filteredMovements.length > 0 ? (
              filteredMovements.map(renderMovement)
            ) : (
              <View style={styles.emptyState}>
                <View style={styles.emptyIcon}>
                  <Clock3 size={25} color={colors.primary} />
                </View>
                <Text style={styles.emptyTitle}>
                  {movements.length === 0
                    ? "No stock movements yet"
                    : "No matching movements"}
                </Text>
                <Text style={styles.emptyText}>
                  {movements.length === 0
                    ? "When you add products, adjust stock, or complete sales, the records will appear here."
                    : "Try another search term or choose a different movement filter."}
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
