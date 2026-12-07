import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Boxes, Layers, AlertTriangle } from "lucide-react-native";

import { useAppTheme } from "../../context/ThemeContext";

type ProductStatsProps = {
  totalProducts: number;
  totalUnits: number;
  lowStockCount: number;
  isWide: boolean;
};

export default function ProductStats({
  totalProducts,
  totalUnits,
  lowStockCount,
  isWide,
}: ProductStatsProps) {
  const { colors } = useAppTheme();

  const styles = StyleSheet.create({
    statsGrid: {
      flexDirection: "row",
      backgroundColor: colors.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    statCard: {
      flex: 1,
      minWidth: 0,
      padding: isWide ? 24 : 14,
      borderLeftWidth: 1,
      borderLeftColor: colors.border,
    },
    statCardFirst: {
      borderLeftWidth: 0,
    },
    statIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: isWide ? 22 : 14,
    },
    statIconAlert: {
      backgroundColor: colors.dangerBackground,
    },
    statValue: {
      color: colors.text,
      fontSize: isWide ? 34 : 24,
      fontWeight: "800",
      letterSpacing: -1,
    },
    lowStockValue: {
      color: colors.danger,
    },
    statLabel: {
      color: colors.text,
      fontSize: isWide ? 14 : 12,
      fontWeight: "700",
      marginTop: 6,
    },
    statDescription: {
      color: colors.textMuted,
      fontSize: isWide ? 12 : 11,
      marginTop: 3,
    },
  });

  return (
    <View style={styles.statsGrid}>
      <View style={[styles.statCard, styles.statCardFirst]}>
        <View style={styles.statIcon}>
          <Boxes size={18} color={colors.primary} />
        </View>

        <Text style={styles.statValue}>{totalProducts}</Text>
        <Text style={styles.statLabel}>Total Products</Text>
        <Text style={styles.statDescription} numberOfLines={2}>
          Different products
        </Text>
      </View>

      <View style={styles.statCard}>
        <View style={styles.statIcon}>
          <Layers size={18} color={colors.primary} />
        </View>

        <Text style={styles.statValue}>{totalUnits}</Text>
        <Text style={styles.statLabel}>Total Units</Text>
        <Text style={styles.statDescription} numberOfLines={2}>
          Units currently in stock
        </Text>
      </View>

      <View style={styles.statCard}>
        <View style={[styles.statIcon, styles.statIconAlert]}>
          <AlertTriangle size={18} color={colors.danger} />
        </View>

        <Text style={[styles.statValue, styles.lowStockValue]}>
          {lowStockCount}
        </Text>

        <Text style={styles.statLabel}>Low Stock</Text>
        <Text style={styles.statDescription} numberOfLines={2}>
          Variants with 5 or fewer units
        </Text>
      </View>
    </View>
  );
}
