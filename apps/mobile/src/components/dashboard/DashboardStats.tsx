import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Boxes, Wallet, ShoppingBag } from "lucide-react-native";

import { useAppTheme } from "../../context/ThemeContext";

type DashboardStatsProps = {
  isWide: boolean;
  totalProducts: string;
  stockValue: string;
  todaysSales: string;
};

export default function DashboardStats({
  isWide,
  totalProducts,
  stockValue,
  todaysSales,
}: DashboardStatsProps) {
  const { colors } = useAppTheme();

  const styles = StyleSheet.create({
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
  });

  return (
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
        <Text style={styles.statValue}>{totalProducts}</Text>
        <Text style={styles.statDetail} numberOfLines={2}>
          Products in inventory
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
        <Text style={styles.statValue}>{stockValue}</Text>
        <Text style={styles.statDetail} numberOfLines={2}>
          Rupees in inventory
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
        <Text style={styles.statValue}>{todaysSales}</Text>
        <Text style={styles.statDetail} numberOfLines={2}>
          Rupees sold today
        </Text>
      </View>
    </View>
  );
}
