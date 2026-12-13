import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  Shirt,
  Sun,
  Moon,
  Plus,
  LogOut,
  ChevronDown,
  UserRound,
  Sparkles,
  Check,
} from "lucide-react-native";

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

  const isCompact = width < 560;
  const isSmall = width < 380;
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
      marginBottom: 27,
      zIndex: 20,
    },
    topBar: {
      minHeight: 78,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 13,
      paddingHorizontal: isCompact ? 13 : 17,
      paddingVertical: 13,
      borderRadius: 21,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      zIndex: 20,
    },
    brand: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      flexShrink: 1,
      minWidth: 0,
    },
    brandMark: {
      width: 47,
      height: 47,
      borderRadius: 15,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentBackground,
      borderWidth: 1,
      borderColor: colors.border,
    },
    brandMarkInner: {
      width: 35,
      height: 35,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
    },
    brandName: {
      color: colors.text,
      fontSize: isSmall ? 14 : 17,
      fontWeight: "900",
      letterSpacing: isSmall ? 0.7 : 1.2,
    },
    brandMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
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
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.5,
    },
    actions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      zIndex: 30,
    },
    accountContainer: {
      position: "relative",
      zIndex: 40,
    },
    accountButton: {
      minHeight: 45,
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      paddingHorizontal: isCompact ? 8 : 11,
      borderRadius: 13,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    avatar: {
      width: 31,
      height: 31,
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
    accountCopy: { maxWidth: 112 },
    accountName: {
      color: colors.text,
      fontSize: 11,
      fontWeight: "800",
    },
    accountRole: {
      color: colors.textMuted,
      fontSize: 9,
      marginTop: 2,
      textTransform: "capitalize",
    },
    dropdown: {
      position: "absolute",
      top: 52,
      right: 0,
      width: 226,
      padding: 8,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      zIndex: 100,
      elevation: 14,
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 7 },
      shadowOpacity: 0.14,
      shadowRadius: 15,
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
      gap: 10,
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
    logoutText: {
      flex: 1,
      color: colors.danger,
      fontSize: 12,
      fontWeight: "800",
    },
    actionButton: {
      minHeight: 45,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      paddingHorizontal: isCompact ? 12 : 16,
      borderRadius: 13,
      backgroundColor: colors.primary,
    },
    actionButtonText: {
      color: colors.textOnDark,
      fontSize: 11,
      fontWeight: "900",
    },
    pageHeading: {
      paddingTop: 22,
      paddingHorizontal: 3,
    },
    eyebrow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginBottom: 9,
    },
    eyebrowIcon: {
      width: 24,
      height: 24,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentBackground,
    },
    eyebrowText: {
      color: colors.primary,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.5,
    },
    title: {
      color: colors.text,
      fontSize: isCompact ? 27 : 34,
      fontWeight: "900",
      letterSpacing: -1.1,
      flexShrink: 1,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 20,
      marginTop: 6,
      maxWidth: 560,
    },
    titleAccent: {
      width: 43,
      height: 4,
      borderRadius: 4,
      backgroundColor: colors.accentDark,
      marginTop: 14,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <View style={styles.brandMarkInner}>
              <Shirt size={22} color={colors.primary} strokeWidth={2.1} />
            </View>
          </View>
          <View>
            <Text style={styles.brandName}>THREADSTOCK</Text>
            <View style={styles.brandMeta}>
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
                <View style={styles.accountCopy}>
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
                  <Text style={styles.dropdownName} numberOfLines={1}>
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
                  <Check size={14} color={colors.textMuted} />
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
                  <Check size={14} color={colors.textMuted} />
                </Pressable>

                <View style={styles.menuDivider} />

                <Pressable
                  style={styles.menuItem}
                  onPress={handleLogout}
                  disabled={isLoggingOut}
                  accessibilityRole="button"
                >
                  {isLoggingOut ? (
                    <ActivityIndicator size="small" color={colors.danger} />
                  ) : (
                    <LogOut size={17} color={colors.danger} />
                  )}
                  <Text style={styles.logoutText}>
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
              <Plus size={16} color={colors.textOnDark} strokeWidth={2.5} />
              {!isSmall && (
                <Text style={styles.actionButtonText}>{actionLabel}</Text>
              )}
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.pageHeading}>
        <View style={styles.eyebrow}>
          <View style={styles.eyebrowIcon}>
            <Sparkles size={13} color={colors.primary} />
          </View>
          <Text style={styles.eyebrowText}>THREADSTOCK WORKSPACE</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <View style={styles.titleAccent} />
      </View>
    </View>
  );
}
