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
  ChevronDown,
  Sparkles,
  UserRound,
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
  const { user, logout } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isCompact = width < 520;
  const isSmall = width < 370;

  const userInitial = user?.name?.trim().charAt(0).toUpperCase() || "U";

  async function handleLogout() {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      setIsMenuOpen(false);
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  }

  function openProfile() {
    setIsMenuOpen(false);
    router.push("/profile");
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
      zIndex: 10,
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
      gap: isCompact ? 7 : 10,
      zIndex: 20,
    },

    accountContainer: {
      position: "relative",
      zIndex: 30,
    },

    accountButton: {
      minHeight: 43,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      paddingHorizontal: isCompact ? 7 : 11,
      borderRadius: 13,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },

    avatar: {
      width: 30,
      height: 30,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentBackground,
    },

    avatarText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: "900",
    },

    accountName: {
      color: colors.text,
      fontSize: 11,
      fontWeight: "800",
      maxWidth: 105,
    },

    accountRole: {
      color: colors.textMuted,
      fontSize: 9,
      marginTop: 2,
      textTransform: "capitalize",
    },

    dropdown: {
      position: "absolute",
      top: 51,
      right: 0,
      width: 225,
      padding: 8,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      zIndex: 100,
      elevation: 12,
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 7 },
      shadowOpacity: 0.13,
      shadowRadius: 14,
    },

    dropdownHeader: {
      paddingHorizontal: 11,
      paddingVertical: 11,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: 5,
    },

    dropdownName: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "900",
    },

    dropdownUsername: {
      color: colors.textMuted,
      fontSize: 10,
      marginTop: 4,
    },

    menuItem: {
      minHeight: 43,
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      paddingHorizontal: 11,
      borderRadius: 10,
    },

    menuItemText: {
      flex: 1,
      color: colors.text,
      fontSize: 12,
      fontWeight: "700",
    },

    menuDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 5,
    },

    logoutMenuText: {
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
          <View style={styles.accountContainer}>
            <Pressable
              onPress={() => setIsMenuOpen((previous) => !previous)}
              style={styles.accountButton}
              accessibilityRole="button"
              accessibilityLabel="Open account menu"
              accessibilityState={{ expanded: isMenuOpen }}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{userInitial}</Text>
              </View>

              {!isCompact && (
                <View>
                  <Text style={styles.accountName} numberOfLines={1}>
                    {user?.name || "My Account"}
                  </Text>
                  <Text style={styles.accountRole}>{user?.role || "User"}</Text>
                </View>
              )}

              <ChevronDown
                size={15}
                color={colors.textMuted}
                style={{
                  transform: [{ rotate: isMenuOpen ? "180deg" : "0deg" }],
                }}
              />
            </Pressable>

            {isMenuOpen && (
              <View style={styles.dropdown}>
                <View style={styles.dropdownHeader}>
                  <Text style={styles.dropdownName}>
                    {user?.name || "My Account"}
                  </Text>
                  <Text style={styles.dropdownUsername}>
                    @{user?.username || "user"}
                  </Text>
                </View>

                <Pressable
                  style={styles.menuItem}
                  onPress={openProfile}
                  accessibilityRole="button"
                >
                  <UserRound size={17} color={colors.primary} />
                  <Text style={styles.menuItemText}>My Profile</Text>
                  <ChevronRight size={15} color={colors.textMuted} />
                </Pressable>

                <Pressable
                  style={styles.menuItem}
                  onPress={toggleTheme}
                  accessibilityRole="button"
                >
                  {isDark ? (
                    <Sun size={17} color={colors.textSecondary} />
                  ) : (
                    <Moon size={17} color={colors.textSecondary} />
                  )}
                  <Text style={styles.menuItemText}>
                    {isDark ? "Light Mode" : "Dark Mode"}
                  </Text>
                  <ChevronRight size={15} color={colors.textMuted} />
                </Pressable>

                <View style={styles.menuDivider} />

                <Pressable
                  style={styles.menuItem}
                  onPress={handleLogout}
                  disabled={isLoggingOut}
                  accessibilityRole="button"
                >
                  <LogOut size={17} color={colors.danger} />
                  <Text style={styles.logoutMenuText}>
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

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
