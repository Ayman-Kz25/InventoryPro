import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import {
  ArrowUpRight,
  AlertTriangle,
  Boxes,
  ArrowRight,
} from "lucide-react-native";

import { useAppTheme } from "../../context/ThemeContext";

type DashboardOverviewProps = {
  isWide: boolean;
  lowStockCount: number;
  stockValue: string;
  onInventoryPress: () => void;
};

export default function DashboardOverview({
  isWide,
  lowStockCount,
  stockValue,
  onInventoryPress,
}: DashboardOverviewProps) {
  const { colors } = useAppTheme();

  const styles = StyleSheet.create({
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
      fontSize: isWide ? 44 : 35,
      fontWeight: "800",
      letterSpacing: -1.8,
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
  });

  return (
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
            <Text style={styles.featureMetricLabel}>Total stock value</Text>
            <Text style={styles.featureMetric}>{stockValue}</Text>
          </View>

          <Pressable style={styles.featureLink} onPress={onInventoryPress}>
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
          <Text style={styles.alertNumber}>{lowStockCount}</Text>
          <Text style={styles.alertTitle}>Low stock products</Text>
          <Text style={styles.alertDescription}>
            Some products may need restocking soon.
          </Text>
        </View>

        <Pressable style={styles.alertLink} onPress={onInventoryPress}>
          <Text style={styles.alertLinkText}>Review inventory</Text>
          <ArrowRight size={16} color={colors.navy} />
        </Pressable>
      </View>
    </View>
  );
}
