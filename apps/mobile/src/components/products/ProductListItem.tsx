import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Shirt } from "lucide-react-native";

import { useAppTheme } from "../../context/ThemeContext";
import type { Product } from "../../types/product";

type ProductListItemProps = {
  product: Product;
  isLast: boolean;
};

const STOCK_BAR_FULL = 20;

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
}: ProductListItemProps) {
  const { colors } = useAppTheme();

  const totalQuantity = product.variants.reduce(
    (total, variant) => total + variant.quantity,
    0,
  );

  const isLow = totalQuantity <= 5;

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
      alignItems: "center",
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

            return (
              <View key={variant.id} style={styles.variantRow}>
                <View style={styles.variantChip}>
                  <Text style={styles.chipText}>{variant.size}</Text>
                </View>

                <View style={styles.variantChip}>
                  <View style={[styles.swatch, { backgroundColor: swatch }]} />
                  <Text style={styles.chipText}>{variant.color}</Text>
                </View>

                <Text style={styles.variantQuantity}>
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
              isLow && styles.stockBarFillLow,
              { width: `${fill}%` },
            ]}
          />
        </View>
      </View>

      <View style={styles.productRight}>
        <Text style={styles.productPrice}>
          Rs. {product.price.toLocaleString("en-PK")}
        </Text>

        <View style={[styles.stockBadge, isLow && styles.lowStockBadge]}>
          <Text style={[styles.stockText, isLow && styles.lowStockText]}>
            {totalQuantity} units
          </Text>
        </View>
      </View>
    </View>
  );
}
