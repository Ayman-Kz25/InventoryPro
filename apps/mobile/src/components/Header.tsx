import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import {
  Shirt,
  Sun,
  Moon,
  Plus,
  LogOut,
  ChevronRight,
  Sparkles,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useAppTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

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
  const { logout } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isCompact = width < 520;
  const isSmall = width < 370;

  async function handleLogout() {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  }

  const styles = StyleSheet.create({
    container: {
      marginBottom: 30,
    },

    brandCard: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 15,
      padding: isCompact ? 14 : 18,
      borderRadius: 23,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },

    brand: {
      flexDirection: "row",
      alignItems: "center",
      gap: 13,
      flexShrink: 1,
    },

    brandArtwork: {
      width: 49,
      height: 49,
      borderRadius: 16,
      backgroundColor: colors.accentBackground,
      borderWidth: 1,
      borderColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },

    brandArtworkInner: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },

    brandName: {
      color: colors.text,
      fontSize: isSmall ? 15 : 18,
      fontWeight: "900",
      letterSpacing: isSmall ? 0.6 : 1.2,
    },

    brandCaptionRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginTop: 5,
    },

    brandDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.primary,
    },

    brandCaption: {
      color: colors.textMuted,
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.7,
    },

    actions: {
      flexDirection: "row",
      alignItems: "center",
      gap: isCompact ? 7 : 9,
    },

    iconButton: {
      width: 42,
      height: 42,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },

    logoutButton: {
      width: isCompact ? 42 : undefined,
      minWidth: 42,
      height: 42,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      paddingHorizontal: isCompact ? 0 : 13,
      borderRadius: 13,
      backgroundColor: colors.dangerBackground,
      borderWidth: 1,
      borderColor: colors.border,
      opacity: isLoggingOut ? 0.6 : 1,
    },

    logoutText: {
      color: colors.danger,
      fontSize: 12,
      fontWeight: "800",
    },

    actionButton: {
      minHeight: 43,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      paddingHorizontal: isCompact ? 12 : 17,
      borderRadius: 13,
      backgroundColor: colors.primary,
    },

    actionButtonText: {
      color: colors.textOnDark,
      fontSize: 12,
      fontWeight: "800",
    },

    headingCard: {
      marginTop: 20,
      paddingHorizontal: 3,
      paddingTop: 3,
    },

    headingTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginBottom: 9,
    },

    headingIcon: {
      width: 23,
      height: 23,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentBackground,
    },

    headingEyebrow: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 1.5,
      textTransform: "uppercase",
    },

    headingTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },

    pageTitle: {
      color: colors.text,
      fontSize: isCompact ? 28 : 34,
      fontWeight: "900",
      letterSpacing: -1.2,
      flexShrink: 1,
    },

    pageSubtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 20,
      marginTop: 6,
      maxWidth: 520,
    },

    headingAccent: {
      width: 46,
      height: 5,
      borderRadius: 5,
      backgroundColor: colors.accentDark,
      marginTop: 15,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.brandCard}>
        <View style={styles.brand}>
          <View style={styles.brandArtwork}>
            <View style={styles.brandArtworkInner}>
              <Shirt size={23} color={colors.primary} strokeWidth={2} />
            </View>
          </View>

          <View>
            <Text style={styles.brandName}>THREADSTOCK</Text>

            <View style={styles.brandCaptionRow}>
              <View style={styles.brandDot} />
              <Text style={styles.brandCaption}>GARMENT INVENTORY</Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={toggleTheme}
            style={styles.iconButton}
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

          <Pressable
            onPress={handleLogout}
            style={styles.logoutButton}
            disabled={isLoggingOut}
            accessibilityRole="button"
            accessibilityLabel="Logout"
          >
            <LogOut size={16} color={colors.danger} />
            {!isCompact && (
              <Text style={styles.logoutText}>
                {isLoggingOut ? "Logging out..." : "Logout"}
              </Text>
            )}
          </Pressable>

          {actionLabel && onAction && (
            <Pressable
              onPress={onAction}
              style={styles.actionButton}
              accessibilityRole="button"
              accessibilityLabel={actionLabel}
            >
              <Plus size={17} color={colors.textOnDark} strokeWidth={2.5} />
              {!isSmall && (
                <Text style={styles.actionButtonText}>{actionLabel}</Text>
              )}
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.headingCard}>
        <View style={styles.headingTop}>
          <View style={styles.headingIcon}>
            <Sparkles size={13} color={colors.primary} />
          </View>
          <Text style={styles.headingEyebrow}>THREADSTOCK WORKSPACE</Text>
        </View>

        <View style={styles.headingTitleRow}>
          <Text style={styles.pageTitle}>{title}</Text>
        </View>

        <Text style={styles.pageSubtitle}>{subtitle}</Text>

        <View style={styles.headingAccent} />
      </View>
    </View>
  );
}
