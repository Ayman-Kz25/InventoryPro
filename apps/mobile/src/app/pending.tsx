import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAppTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import {
  CheckCircle2,
  Clock3,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Shirt,
  XCircle,
} from "lucide-react-native";

export default function PendingScreen() {
  const { colors } = useAppTheme();
  const { user, refreshUser, logout } = useAuth();
  const [checking, setChecking] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [message, setMessage] = useState("");

  const isRejected = user?.approvalStatus === "rejected";
  const styles = createStyles(colors);

  async function checkStatus() {
    try {
      setChecking(true);
      setMessage("");
      await refreshUser();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to check account status. Please try again.",
      );
    } finally {
      setChecking(false);
    }
  }

  async function handleLogout() {
    try {
      setLoggingOut(true);
      await logout();
    } finally {
      setLoggingOut(false);
    }
  }

  const accent = isRejected ? colors.danger : colors.primary;
  const accentBackground = isRejected
    ? colors.dangerBackground
    : colors.accentBackground;

  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={styles.topAccent} />
      <View style={styles.content}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Shirt size={22} color="#FFFFFF" strokeWidth={2.1} />
          </View>
          <View>
            <Text style={styles.brandName}>THREADSTOCK</Text>
            <Text style={styles.brandCaption}>GARMENT INVENTORY</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View
            style={[
              styles.statusArtwork,
              { backgroundColor: accentBackground },
            ]}
          >
            <View
              style={[styles.statusIconCircle, { borderColor: colors.surface }]}
            >
              {isRejected ? (
                <XCircle size={34} color={accent} strokeWidth={1.9} />
              ) : (
                <Clock3 size={34} color={accent} strokeWidth={1.9} />
              )}
            </View>
            <View
              style={[styles.artworkDot, { backgroundColor: colors.accent }]}
            />
            <View
              style={[
                styles.artworkSmallDot,
                { backgroundColor: colors.warningBackground },
              ]}
            />
          </View>

          <View style={styles.statusPill}>
            {isRejected ? (
              <XCircle size={13} color={colors.danger} />
            ) : (
              <Clock3 size={13} color={colors.warning} />
            )}
            <Text
              style={[
                styles.statusPillText,
                { color: isRejected ? colors.danger : colors.warning },
              ]}
            >
              {isRejected ? "ACTION REQUIRED" : "AWAITING APPROVAL"}
            </Text>
          </View>

          <Text style={styles.title}>
            {isRejected
              ? "Registration not approved"
              : "Your account is under review"}
          </Text>
          <Text style={styles.greeting}>Hello, {user?.name || "there"}.</Text>
          <Text style={styles.description}>
            {isRejected
              ? "The shop administrator has declined your registration. Please contact the administrator if you need more information or would like to discuss the decision."
              : "Your registration has been submitted successfully. An administrator needs to approve your account before you can access your workspace."}
          </Text>

          <View style={styles.detailsPanel}>
            <View style={styles.detailIcon}>
              <ShieldCheck size={17} color={colors.primary} />
            </View>
            <View style={styles.detailCopy}>
              <Text style={styles.detailLabel}>REQUESTED ACCOUNT ROLE</Text>
              <Text style={styles.detailValue}>
                {user?.requestedRole ?? user?.role ?? "Not specified"}
              </Text>
            </View>
            <View style={styles.detailTag}>
              <Text style={styles.detailTagText}>
                {isRejected ? "Declined" : "In review"}
              </Text>
            </View>
          </View>

          {message ? (
            <View style={styles.errorPanel}>
              <XCircle size={16} color={colors.danger} />
              <Text style={styles.errorText}>{message}</Text>
            </View>
          ) : null}

          {!isRejected && (
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                checking && styles.buttonDisabled,
                pressed && !checking && styles.buttonPressed,
              ]}
              onPress={checkStatus}
              disabled={checking || loggingOut}
              accessibilityRole="button"
            >
              {checking ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <RefreshCw size={17} color="#FFFFFF" strokeWidth={2.2} />
                  <Text style={styles.primaryButtonText}>
                    Check approval status
                  </Text>
                </>
              )}
            </Pressable>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && styles.logoutPressed,
              loggingOut && styles.buttonDisabled,
            ]}
            onPress={handleLogout}
            disabled={checking || loggingOut}
            accessibilityRole="button"
          >
            {loggingOut ? (
              <ActivityIndicator color={colors.textSecondary} />
            ) : (
              <>
                <LogOut size={16} color={colors.textSecondary} />
                <Text style={styles.logoutText}>Log out</Text>
              </>
            )}
          </Pressable>
        </View>

        <View style={styles.footer}>
          <CheckCircle2 size={14} color={colors.success} />
          <Text style={styles.footerText}>
            Your registration details are securely saved.
          </Text>
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>["colors"]) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 22,
      paddingVertical: 30,
      overflow: "hidden",
    },
    topAccent: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 7,
      backgroundColor: colors.primary,
    },
    content: {
      width: "100%",
      maxWidth: 460,
      alignItems: "center",
      gap: 22,
    },
    brandRow: {
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 11,
    },
    brandMark: {
      width: 46,
      height: 46,
      borderRadius: 15,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    brandName: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "900",
      letterSpacing: 1.1,
    },
    brandCaption: {
      color: colors.textMuted,
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 2,
      marginTop: 3,
    },
    card: {
      width: "100%",
      backgroundColor: colors.surface,
      borderRadius: 25,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 25,
      paddingTop: 25,
      paddingBottom: 22,
      alignItems: "center",
      gap: 15,
      shadowColor: colors.navy,
      shadowOpacity: 0.07,
      shadowRadius: 22,
      shadowOffset: { width: 0, height: 10 },
      elevation: 3,
    },
    statusArtwork: {
      width: 104,
      height: 104,
      borderRadius: 34,
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      marginBottom: 1,
    },
    statusIconCircle: {
      width: 70,
      height: 70,
      borderRadius: 24,
      backgroundColor: colors.surface,
      borderWidth: 5,
      alignItems: "center",
      justifyContent: "center",
    },
    artworkDot: {
      position: "absolute",
      width: 13,
      height: 13,
      borderRadius: 7,
      top: 10,
      right: 7,
    },
    artworkSmallDot: {
      position: "absolute",
      width: 9,
      height: 9,
      borderRadius: 5,
      bottom: 10,
      left: 8,
    },
    statusPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: 30,
      backgroundColor: colors.surfaceSecondary,
    },
    statusPillText: {
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.1,
    },
    title: {
      color: colors.text,
      fontSize: 23,
      lineHeight: 29,
      fontWeight: "900",
      letterSpacing: -0.6,
      textAlign: "center",
    },
    greeting: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "800",
      marginTop: -7,
    },
    description: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 21,
      textAlign: "center",
      marginTop: -5,
    },
    detailsPanel: {
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      padding: 12,
      borderRadius: 15,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 2,
    },
    detailIcon: {
      width: 36,
      height: 36,
      borderRadius: 11,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    detailCopy: { flex: 1, gap: 3 },
    detailLabel: {
      color: colors.textMuted,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1,
    },
    detailValue: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "800",
      textTransform: "capitalize",
    },
    detailTag: {
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 9,
      backgroundColor: colors.surface,
    },
    detailTagText: {
      color: colors.textSecondary,
      fontSize: 9,
      fontWeight: "800",
    },
    errorPanel: {
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 11,
      borderRadius: 12,
      backgroundColor: colors.dangerBackground,
    },
    errorText: {
      flex: 1,
      color: colors.danger,
      fontSize: 12,
      lineHeight: 17,
      fontWeight: "600",
    },
    primaryButton: {
      width: "100%",
      minHeight: 51,
      borderRadius: 14,
      backgroundColor: colors.primary,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      marginTop: 2,
    },
    primaryButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "800",
    },
    buttonDisabled: { opacity: 0.65 },
    buttonPressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
    logoutButton: {
      width: "100%",
      minHeight: 45,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    logoutPressed: { backgroundColor: colors.surfaceSecondary },
    logoutText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
    },
    footerText: {
      color: colors.textMuted,
      fontSize: 10,
      fontWeight: "600",
    },
  });
}
