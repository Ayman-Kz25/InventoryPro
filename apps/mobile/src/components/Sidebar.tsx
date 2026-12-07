import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { LayoutDashboard, Package, ShoppingCart } from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";

type SidebarProps = {
  activePage: "Dashboard" | "Products" | "Sales";
  isWide: boolean;
};

const navigationItems = [
  {
    label: "Dashboard",
    route: "/" as const,
    Icon: LayoutDashboard,
  },
  {
    label: "Products",
    route: "/products" as const,
    Icon: Package,
  },
  {
    label: "Sales",
    route: "/sales" as const,
    Icon: ShoppingCart,
  },
];

export default function Sidebar({ activePage, isWide }: SidebarProps) {
  const router = useRouter();
  const { colors } = useAppTheme();

  const styles = StyleSheet.create({
    desktop: {
      width: 248,
      backgroundColor: colors.navy,
      paddingHorizontal: 18,
      paddingTop: 34,
      paddingBottom: 24,
      justifyContent: "space-between",
      alignSelf: "stretch",
      borderRightWidth: 1,
      borderRightColor: colors.border,
    },
    navigationSection: {
      gap: 10,
    },
    sectionHeader: {
      paddingHorizontal: 12,
      marginBottom: 12,
    },
    sectionLabel: {
      color: "#8993A3",
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1.7,
    },
    sectionDescription: {
      color: "#667184",
      fontSize: 11,
      marginTop: 6,
    },
    navItem: {
      minHeight: 51,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: "transparent",
      gap: 12,
    },
    activeNavItem: {
      backgroundColor: "#34415A",
      borderColor: "#45536D",
    },
    iconContainer: {
      width: 32,
      height: 32,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 8,
      backgroundColor: "transparent",
    },
    activeIconContainer: {
      backgroundColor: colors.primary,
    },
    navText: {
      flex: 1,
      color: "#B4BDCA",
      fontSize: 13,
      fontWeight: "600",
    },
    activeNavText: {
      color: "#FFFFFF",
      fontWeight: "700",
    },
    activeIndicator: {
      width: 4,
      height: 20,
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
    footer: {
      paddingHorizontal: 12,
    },
    footerDivider: {
      height: 1,
      backgroundColor: "#3B4555",
      marginBottom: 18,
    },
    footerLabel: {
      color: "#8F9AAA",
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.4,
    },
    footerVersion: {
      color: "#C0C7D1",
      fontSize: 11,
      fontWeight: "600",
      marginTop: 7,
    },
    mobile: {
      flexDirection: "row",
      alignItems: "center",
      padding: 5,
      gap: 5,
      marginTop: 16,
      marginBottom: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
    },
    mobileItem: {
      flex: 1,
      minHeight: 43,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      borderRadius: 9,
      paddingHorizontal: 8,
    },
    mobileActive: {
      backgroundColor: colors.primary,
    },
    mobileText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },
    mobileActiveText: {
      color: "#FFFFFF",
      fontWeight: "700",
    },
  });

  if (!isWide) {
    return (
      <View style={styles.mobile}>
        {navigationItems.map(({ label, route, Icon }) => {
          const active = activePage === label;

          return (
            <Pressable
              key={label}
              onPress={() => router.push(route)}
              style={[styles.mobileItem, active && styles.mobileActive]}
            >
              <Icon
                size={17}
                color={active ? "#FFFFFF" : colors.textSecondary}
                strokeWidth={active ? 2.3 : 1.8}
              />

              <Text
                style={[styles.mobileText, active && styles.mobileActiveText]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <View style={styles.desktop}>
      <View style={styles.navigationSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>WORKSPACE</Text>
          <Text style={styles.sectionDescription}>Manage your store</Text>
        </View>

        {navigationItems.map(({ label, route, Icon }) => {
          const active = activePage === label;

          return (
            <Pressable
              key={label}
              onPress={() => router.push(route)}
              style={[styles.navItem, active && styles.activeNavItem]}
            >
              <View
                style={[
                  styles.iconContainer,
                  active && styles.activeIconContainer,
                ]}
              >
                <Icon
                  size={18}
                  color={active ? "#FFFFFF" : "#A5AFBE"}
                  strokeWidth={active ? 2.3 : 1.8}
                />
              </View>

              <Text style={[styles.navText, active && styles.activeNavText]}>
                {label}
              </Text>

              {active && <View style={styles.activeIndicator} />}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <View style={styles.footerDivider} />
        <Text style={styles.footerLabel}>INVENTORYPRO</Text>
        <Text style={styles.footerVersion}>Version 1.0.0</Text>
      </View>
    </View>
  );
}
