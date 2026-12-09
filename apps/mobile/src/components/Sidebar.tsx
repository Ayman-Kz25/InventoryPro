import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  History,
  Store,
  CircleCheck,
  ClipboardList,
  AlertTriangle,
  BarChart3,
  Users,
  ClipboardClock,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

type SidebarProps = {
  activePage:
    | "Dashboard"
    | "Products"
    | "Sales"
    | "Sales History"
    | "Stock History"
    | "Low Stock"
    | "Reports"
    | "Admin Employees"
    | "Registration History";
  isWide: boolean;
};

const navigationItems = [
  { label: "Dashboard", route: "/" as const, Icon: LayoutDashboard },
  { label: "Products", route: "/products" as const, Icon: Package },
  { label: "Sales", route: "/sales" as const, Icon: ShoppingCart },
  { label: "Sales History", route: "/sales-history" as const, Icon: History },
  {
    label: "Stock History",
    route: "/stock-history" as const,
    Icon: ClipboardList,
  },
  { label: "Low Stock", route: "/low-stock" as const, Icon: AlertTriangle },
  { label: "Reports", route: "/reports" as const, Icon: BarChart3 },
];

export default function Sidebar({ activePage, isWide }: SidebarProps) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const [hasMounted, setHasMounted] = useState(false);
  const { user } = useAuth();

  const visibleNavigationItems =
    user?.role === "admin"
      ? [
          ...navigationItems,
          {
            label: "Admin Employees",
            route: "/admin" as const,
            Icon: Users,
          },
          {
            label: "Registration History",
            route: "/registration-history" as const,
            Icon: ClipboardClock,
          },
        ]
      : navigationItems;

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const showDesktop = !hasMounted || isWide;

  const styles = StyleSheet.create({
    desktop: {
      width: 252,
      flexShrink: 0,
      alignSelf: "stretch",
      justifyContent: "space-between",
      backgroundColor: colors.navy,
      paddingHorizontal: 17,
      paddingTop: 28,
      paddingBottom: 22,
      borderRightWidth: 1,
      borderRightColor: colors.border,
    },
    topSection: { gap: 30 },
    brand: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      paddingHorizontal: 7,
    },
    brandIcon: {
      width: 42,
      height: 42,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
    },
    brandName: {
      color: "#FFFFFF",
      fontSize: 16,
      fontWeight: "800",
      letterSpacing: -0.5,
    },
    brandCaption: {
      color: "#929EAF",
      fontSize: 9,
      fontWeight: "700",
      letterSpacing: 1.3,
      marginTop: 4,
    },
    navigationSection: { gap: 7 },
    sectionHeader: { paddingHorizontal: 12, marginBottom: 9 },
    sectionLabel: {
      color: "#8995A8",
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.7,
    },
    navItem: {
      minHeight: 49,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 11,
      borderRadius: 11,
      borderWidth: 1,
      borderColor: "transparent",
      gap: 12,
    },
    activeNavItem: {
      backgroundColor: "#34415A",
      borderColor: "#46536B",
    },
    iconContainer: {
      width: 32,
      height: 32,
      borderRadius: 9,
      alignItems: "center",
      justifyContent: "center",
    },
    activeIconContainer: { backgroundColor: colors.primary },
    navText: {
      flex: 1,
      color: "#AEB8C7",
      fontSize: 12,
      fontWeight: "600",
    },
    activeNavText: { color: "#FFFFFF", fontWeight: "800" },
    activeIndicator: {
      width: 4,
      height: 19,
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
    footer: { paddingHorizontal: 7, gap: 13 },
    footerDivider: {
      height: 1,
      backgroundColor: "#3B4658",
      marginBottom: 4,
    },
    footerStatus: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 11,
      borderRadius: 10,
      backgroundColor: "#2C374A",
    },
    statusText: {
      color: "#D6DEEA",
      fontSize: 10,
      fontWeight: "600",
    },
    footerBrand: {
      color: "#8793A5",
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.5,
      paddingHorizontal: 4,
    },
    footerVersion: {
      color: "#657286",
      fontSize: 10,
      marginTop: -7,
      paddingHorizontal: 4,
    },
    mobile: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      padding: 5,
      gap: 3,
      marginTop: 14,
      marginBottom: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
    },
    mobileItem: {
      flexGrow: 1,
      flexBasis: "30%",
      minWidth: 75,
      minHeight: 47,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
      borderRadius: 10,
      paddingHorizontal: 3,
    },
    mobileActive: { backgroundColor: colors.primary },
    mobileText: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: "600",
      flexShrink: 1,
    },
    mobileActiveText: { color: "#FFFFFF", fontWeight: "700" },
  });

  if (!showDesktop) {
    return (
      <View style={styles.mobile}>
        {visibleNavigationItems.map(({ label, route, Icon }) => {
          const active = activePage === label;
          const shortLabel =
            label === "Sales History"
              ? "Sales"
              : label === "Stock History"
                ? "History"
                : label === "Registration History"
                  ? "Requests"
                  : label;

          return (
            <Pressable
              key={label}
              onPress={() => router.push(route)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[styles.mobileItem, active && styles.mobileActive]}
            >
              <Icon
                size={16}
                color={active ? "#FFFFFF" : colors.textSecondary}
                strokeWidth={active ? 2.4 : 1.8}
              />
              <Text
                numberOfLines={1}
                style={[styles.mobileText, active && styles.mobileActiveText]}
              >
                {shortLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <View style={styles.desktop}>
      <View style={styles.topSection}>
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <Store size={21} color="#FFFFFF" strokeWidth={2.2} />
          </View>
          <View>
            <Text style={styles.brandName}>InventoryPro</Text>
            <Text style={styles.brandCaption}>STORE MANAGEMENT</Text>
          </View>
        </View>

        <View style={styles.navigationSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>MAIN MENU</Text>
          </View>

          {visibleNavigationItems.map(({ label, route, Icon }) => {
            const active = activePage === label;

            return (
              <Pressable
                key={label}
                onPress={() => router.push(route)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ hovered, pressed }) => [
                  styles.navItem,
                  active && styles.activeNavItem,
                  hovered && !active && { backgroundColor: "#2C374A" },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <View
                  style={[
                    styles.iconContainer,
                    active && styles.activeIconContainer,
                  ]}
                >
                  <Icon
                    size={18}
                    color={active ? "#FFFFFF" : "#A5B0C0"}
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
      </View>

      <View style={styles.footer}>
        <View style={styles.footerDivider} />
        <View style={styles.footerStatus}>
          <CircleCheck size={15} color="#77C99B" />
          <Text style={styles.statusText}>Workspace ready</Text>
        </View>
        <Text style={styles.footerBrand}>INVENTORYPRO</Text>
        <Text style={styles.footerVersion}>Version 1.0.0</Text>
      </View>
    </View>
  );
}
