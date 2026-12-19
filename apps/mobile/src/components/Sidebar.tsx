import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  History,
  CircleCheck,
  ClipboardList,
  AlertTriangle,
  BarChart3,
  Users,
  ClipboardClock,
  Shirt,
  ChevronRight,
  Tag,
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
    | "Bargaining Approvals"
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
  const { user } = useAuth();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const visibleNavigationItems =
    user?.role === "admin"
      ? [
          ...navigationItems,
          { label: "Admin Employees", route: "/admin" as const, Icon: Users },
          {
            label: "Registration History",
            route: "/registration-history" as const,
            Icon: ClipboardClock,
          },
          {
            label: "Bargaining Approvals",
            route: "/bargaining-approvals" as const,
            Icon: Tag,
          },
        ]
      : navigationItems;

  const showDesktop = !hasMounted || isWide;

  const styles = StyleSheet.create({
    desktop: {
      width: 264,
      flexShrink: 0,
      alignSelf: "stretch",
      justifyContent: "space-between",
      backgroundColor: colors.navy,
      paddingHorizontal: 16,
      paddingTop: 25,
      paddingBottom: 20,
      borderRightWidth: 1,
      borderRightColor: colors.border,
    },
    topSection: { gap: 27 },
    brandPanel: {
      paddingHorizontal: 8,
      paddingVertical: 8,
      gap: 15,
    },
    brand: { flexDirection: "row", alignItems: "center", gap: 11 },
    brandIcon: {
      width: 44,
      height: 44,
      borderRadius: 15,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
    },
    brandName: {
      color: "#FFFFFF",
      fontSize: 17,
      fontWeight: "900",
      letterSpacing: 0.2,
    },
    brandCaption: {
      color: "#B9ACC9",
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.55,
      marginTop: 4,
    },
    brandRule: {
      height: 1,
      backgroundColor: "#494052",
      marginTop: 3,
    },
    menuHeader: {
      paddingHorizontal: 12,
      marginBottom: 9,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    sectionLabel: {
      color: "#A99DB6",
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.8,
    },
    menuCount: {
      color: "#D5C9E2",
      fontSize: 9,
      fontWeight: "800",
      backgroundColor: "#453A50",
      paddingHorizontal: 7,
      paddingVertical: 4,
      borderRadius: 7,
      overflow: "hidden",
    },
    navigationSection: { gap: 5 },
    navItem: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 10,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: "transparent",
      gap: 11,
    },
    activeNavItem: {
      backgroundColor: "#443750",
      borderColor: "#62516F",
    },
    iconContainer: {
      width: 32,
      height: 32,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#393143",
    },
    activeIconContainer: { backgroundColor: colors.primary },
    navText: {
      flex: 1,
      color: "#C2B9CB",
      fontSize: 12,
      fontWeight: "600",
    },
    activeNavText: { color: "#FFFFFF", fontWeight: "800" },
    activeIndicator: {
      width: 5,
      height: 20,
      borderRadius: 5,
      backgroundColor: colors.accentDark,
    },
    footer: { paddingHorizontal: 7, gap: 12 },
    footerCard: {
      padding: 12,
      borderRadius: 14,
      backgroundColor: "#30283A",
      borderWidth: 1,
      borderColor: "#4A4054",
      gap: 9,
    },
    footerStatusRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    statusDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: "#83C997",
    },
    statusText: { color: "#F0EAF5", fontSize: 10, fontWeight: "700" },
    footerHint: {
      color: "#B5AABD",
      fontSize: 9,
      lineHeight: 14,
    },
    footerBottom: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 3,
    },
    footerBrand: {
      color: "#B9ACC9",
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.5,
    },
    footerVersion: { color: "#887D92", fontSize: 9, fontWeight: "600" },
    mobile: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-start",
      flexWrap: "wrap",
      padding: 6,
      gap: 5,
      marginTop: 12,
      marginBottom: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 17,
    },
    mobileItem: {
      flexGrow: 1,
      flexBasis: "30%",
      minWidth: 82,
      minHeight: 46,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      borderRadius: 12,
      paddingHorizontal: 5,
      borderWidth: 1,
      borderColor: "transparent",
    },
    mobileActive: {
      backgroundColor: colors.accentBackground,
      borderColor: colors.accent,
    },
    mobileText: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: "700",
      flexShrink: 1,
    },
    mobileActiveText: { color: colors.primaryDark, fontWeight: "900" },
  });

  if (!showDesktop) {
    return (
      <View style={styles.mobile}>
        {visibleNavigationItems.map(({ label, route, Icon }) => {
          const active = activePage === label;
          const shortLabel =
            label === "Sales History"
              ? "Sales log"
              : label === "Stock History"
                ? "Stock log"
                : label === "Registration History"
                  ? "Requests"
                  : label === "Admin Employees"
                    ? "Employees"
                    : label;

          return (
            <Pressable
              key={label}
              onPress={() => router.push(route)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [
                styles.mobileItem,
                active && styles.mobileActive,
                pressed && { opacity: 0.72 },
              ]}
            >
              <Icon
                size={15}
                color={active ? colors.primaryDark : colors.textSecondary}
                strokeWidth={active ? 2.5 : 1.9}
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
        <View style={styles.brandPanel}>
          <View style={styles.brand}>
            <View style={styles.brandIcon}>
              <Shirt size={23} color="#FFFFFF" strokeWidth={2.1} />
            </View>
            <View>
              <Text style={styles.brandName}>THREADSTOCK</Text>
              <Text style={styles.brandCaption}>GARMENT INVENTORY</Text>
            </View>
          </View>
          <View style={styles.brandRule} />
        </View>

        <View style={styles.navigationSection}>
          <View style={styles.menuHeader}>
            <Text style={styles.sectionLabel}>WORKSPACE</Text>
            <Text style={styles.menuCount}>
              {String(visibleNavigationItems.length).padStart(2, "0")}
            </Text>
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
                  hovered && !active && { backgroundColor: "#393143" },
                  pressed && { opacity: 0.78 },
                ]}
              >
                <View
                  style={[
                    styles.iconContainer,
                    active && styles.activeIconContainer,
                  ]}
                >
                  <Icon
                    size={17}
                    color={active ? "#FFFFFF" : "#C1B7CC"}
                    strokeWidth={active ? 2.4 : 1.8}
                  />
                </View>
                <Text style={[styles.navText, active && styles.activeNavText]}>
                  {label}
                </Text>
                {active ? (
                  <View style={styles.activeIndicator} />
                ) : (
                  <ChevronRight size={14} color="#766B80" />
                )}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerCard}>
          <View style={styles.footerStatusRow}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Workspace ready</Text>
          </View>
          <Text style={styles.footerHint}>
            Your garment stock and sales workspace is up to date.
          </Text>
        </View>
        <View style={styles.footerBottom}>
          <Text style={styles.footerBrand}>THREADSTOCK</Text>
          <Text style={styles.footerVersion}>V 1.0.0</Text>
        </View>
      </View>
    </View>
  );
}
