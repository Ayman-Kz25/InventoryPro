import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import {
  Shirt,
  Plus,
  Minus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react-native";

import { useAppTheme } from "../../context/ThemeContext";
import type { Product } from "../../types/product";

type ProductListItemProps = {
  product: Product;
  isLast: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onAdjustStock: (variantId: number, adjustment: number) => void;
};

const STOCK_BAR_FULL = 20;
const LOW_STOCK_THRESHOLD = 5;

const SWATCHES: Record<string, string> = {
  white: "#FFFFFF",
  black: "#1F1F24",
  blue: "#3B73D9",
  navy: "#1F2F66",
  pink: "#F28DB2",
  red: "#D83A4E",
  purple: "#8B5CC8",
  grey: "#9A9AA5",
  gray: "#9A9AA5",
  yellow: "#F2D24B",
  cream: "#F5EBD8",
  beige: "#E5D3B3",
};

export default function ProductListItem({
  product,
  isLast,
  onEdit,
  onDelete,
  onAdjustStock,
}: ProductListItemProps) {
  const { colors } = useAppTheme();
  const [expanded, setExpanded] = useState(false);

  const totalQuantity = product.variants.reduce(
    (total, variant) => total + variant.quantity,
    0,
  );

  const lowStockVariants = product.variants.filter(
    (variant) => variant.quantity <= LOW_STOCK_THRESHOLD,
  );

  const hasLowStock = lowStockVariants.length > 0;

  const tone =
    product.category === "Newborn"
      ? colors.accentDark
      : product.category === "Boys"
        ? colors.primary
        : colors.warning;

  const fill = Math.min(100, (totalQuantity / STOCK_BAR_FULL) * 100);

  const styles = StyleSheet.create({
    productRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 14,
      paddingVertical: 18,
      borderBottomWidth: isLast ? 0 : 1,
      borderStyle: "dashed",
      borderBottomColor: colors.border,
    },
    productMark: {
      width: 48,
      height: 48,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    productInfo: {
      flex: 1,
      minWidth: 0,
    },
    productName: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
      letterSpacing: -0.2,
    },
    categoryChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      alignSelf: "flex-start",
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderRadius: 999,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 8,
    },
    chipDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    chipText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },
    variantList: {
      gap: 7,
      marginTop: 10,
    },
    variantRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 7,
    },
    variantChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingVertical: 4,
      paddingHorizontal: 9,
      borderRadius: 999,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    swatch: {
      width: 11,
      height: 11,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.border,
    },
    variantQuantity: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
    },
    variantQuantityLow: {
      color: colors.danger,
    },
    stockBar: {
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.border,
      marginTop: 12,
      maxWidth: 240,
      overflow: "hidden",
    },
    stockBarFill: {
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.primary,
    },
    stockBarFillLow: {
      backgroundColor: colors.danger,
    },
    productRight: {
      alignItems: "flex-end",
      gap: 8,
    },
    productPrice: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
    },
    stockBadge: {
      backgroundColor: colors.successBackground,
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 999,
    },
    stockText: {
      color: colors.success,
      fontSize: 12,
      fontWeight: "800",
    },
    lowStockBadge: {
      backgroundColor: colors.dangerBackground,
    },
    lowStockText: {
      color: colors.danger,
    },
    actionRow: {
      flexDirection: "row",
      gap: 7,
      marginTop: 4,
    },
    actionButton: {
      width: 34,
      height: 34,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    deleteButton: {
      backgroundColor: colors.dangerBackground,
      borderColor: colors.dangerBackground,
    },
    expandButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingVertical: 6,
      alignSelf: "flex-start",
      marginTop: 8,
    },
    expandText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: "700",
    },
    expandedPanel: {
      marginTop: 12,
      padding: 12,
      borderRadius: 14,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    expandedTitle: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
    stockControlRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    stockControlInfo: {
      flex: 1,
      minWidth: 0,
    },
    stockControlName: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "700",
    },
    stockControlMeta: {
      color: colors.textSecondary,
      fontSize: 11,
      marginTop: 3,
    },
    stockControls: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    stockControlButton: {
      width: 30,
      height: 30,
      borderRadius: 9,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    stockControlButtonDisabled: {
      opacity: 0.35,
    },
    stockControlValue: {
      minWidth: 24,
      textAlign: "center",
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
  });

  return (
    <View style={styles.productRow}>
      <View style={[styles.productMark, { backgroundColor: `${tone}22` }]}>
        <Shirt size={22} color={tone} />
      </View>

      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={1}>
          {product.name}
        </Text>

        <View style={styles.categoryChip}>
          <View style={[styles.chipDot, { backgroundColor: tone }]} />
          <Text style={styles.chipText}>{product.category}</Text>
        </View>

        <View style={styles.variantList}>
          {product.variants.map((variant) => {
            const swatch =
              SWATCHES[variant.color.trim().toLowerCase()] ?? colors.textMuted;

            const isVariantLow = variant.quantity <= LOW_STOCK_THRESHOLD;

            return (
              <View key={variant.id} style={styles.variantRow}>
                <View style={styles.variantChip}>
                  <Text style={styles.chipText}>{variant.size}</Text>
                </View>

                <View style={styles.variantChip}>
                  <View style={[styles.swatch, { backgroundColor: swatch }]} />
                  <Text style={styles.chipText}>{variant.color}</Text>
                </View>

                <Text
                  style={[
                    styles.variantQuantity,
                    isVariantLow && styles.variantQuantityLow,
                  ]}
                >
                  {variant.quantity} units
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.stockBar}>
          <View
            style={[
              styles.stockBarFill,
              hasLowStock && styles.stockBarFillLow,
              { width: `${fill}%` },
            ]}
          />
        </View>

        <Pressable
          style={styles.expandButton}
          onPress={() => setExpanded((previous) => !previous)}
          accessibilityRole="button"
        >
          <Text style={styles.expandText}>
            {expanded ? "Hide stock controls" : "Manage stock & details"}
          </Text>
          {expanded ? (
            <ChevronUp size={15} color={colors.primary} />
          ) : (
            <ChevronDown size={15} color={colors.primary} />
          )}
        </Pressable>

        {expanded && (
          <View style={styles.expandedPanel}>
            <Text style={styles.expandedTitle}>Stock by variant</Text>

            {product.variants.map((variant) => (
              <View key={variant.id} style={styles.stockControlRow}>
                <View style={styles.stockControlInfo}>
                  <Text style={styles.stockControlName}>
                    {variant.size} · {variant.color}
                  </Text>
                  <Text style={styles.stockControlMeta}>
                    {variant.quantity <= LOW_STOCK_THRESHOLD
                      ? "Low stock"
                      : "In stock"}
                  </Text>
                </View>

                <View style={styles.stockControls}>
                  <Pressable
                    onPress={() => onAdjustStock(variant.id, -1)}
                    disabled={variant.quantity === 0}
                    style={[
                      styles.stockControlButton,
                      variant.quantity === 0 &&
                        styles.stockControlButtonDisabled,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`Decrease ${variant.size} ${variant.color} stock`}
                  >
                    <Minus size={14} color={colors.text} />
                  </Pressable>

                  <Text style={styles.stockControlValue}>
                    {variant.quantity}
                  </Text>

                  <Pressable
                    onPress={() => onAdjustStock(variant.id, 1)}
                    style={styles.stockControlButton}
                    accessibilityRole="button"
                    accessibilityLabel={`Increase ${variant.size} ${variant.color} stock`}
                  >
                    <Plus size={14} color={colors.primary} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.productRight}>
        <Text style={styles.productPrice}>
          Rs. {product.price.toLocaleString("en-PK")}
        </Text>

        <View style={styles.stockBadge}>
          <Text style={styles.stockText}>{totalQuantity} units</Text>
        </View>

        {hasLowStock && (
          <View style={[styles.stockBadge, styles.lowStockBadge]}>
            <Text style={[styles.stockText, styles.lowStockText]}>
              {lowStockVariants.length} low
            </Text>
          </View>
        )}

        <View style={styles.actionRow}>
          <Pressable
            onPress={() => onEdit(product)}
            style={styles.actionButton}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${product.name}`}
          >
            <Pencil size={15} color={colors.primary} />
          </Pressable>

          <Pressable
            onPress={() => onDelete(product)}
            style={[styles.actionButton, styles.deleteButton]}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${product.name}`}
          >
            <Trash2 size={15} color={colors.danger} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
