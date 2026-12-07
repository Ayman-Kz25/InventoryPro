import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Boxes, Sun, Moon, Plus } from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";

type HeaderProps = {
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
};

export default function Header({
  title,
  subtitle,
  actionLabel,
  onAction,
}: HeaderProps) {
  const { colors, isDark, toggleTheme } = useAppTheme();

  const styles = StyleSheet.create({
    container: {
      marginBottom: 30,
    },

    topBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 16,
      paddingBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    brand: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
    },
    brandMark: {
      width: 39,
      height: 39,
      borderRadius: 11,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    brandName: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "800",
      letterSpacing: -0.5,
    },
    brandTagline: {
      color: colors.textMuted,
      fontSize: 9,
      fontWeight: "700",
      letterSpacing: 1.4,
      marginTop: 3,
    },

    actions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
    },
    themeButton: {
      width: 42,
      height: 42,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    actionButton: {
      minHeight: 42,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      paddingHorizontal: 17,
      borderRadius: 10,
      backgroundColor: colors.primary,
    },
    actionButtonText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "700",
    },

    pageHeading: {
      marginTop: 27,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 16,
      flexWrap: "wrap",
    },
    pageTitleGroup: {
      flex: 1,
      minWidth: 200,
    },
    title: {
      color: colors.text,
      fontSize: 29,
      fontWeight: "800",
      letterSpacing: -0.9,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 20,
      marginTop: 6,
    },
  });

  return (
    <View style={styles.container}>
      {/* Main brand header */}
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Boxes size={20} color="#FFFFFF" strokeWidth={2.2} />
          </View>

          <View>
            <Text style={styles.brandName}>InventoryPro</Text>
            <Text style={styles.brandTagline}>GARMENT MANAGEMENT</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={toggleTheme}
            style={styles.themeButton}
            accessibilityRole="button"
            accessibilityLabel={
              isDark ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            {isDark ? (
              <Sun size={19} color={colors.text} />
            ) : (
              <Moon size={19} color={colors.text} />
            )}
          </Pressable>

          {actionLabel && onAction && (
            <Pressable onPress={onAction} style={styles.actionButton}>
              <Plus size={17} color="#FFFFFF" strokeWidth={2.5} />
              <Text style={styles.actionButtonText}>{actionLabel}</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Separate page heading */}
      <View style={styles.pageHeading}>
        <View style={styles.pageTitleGroup}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </View>
    </View>
  );
}
