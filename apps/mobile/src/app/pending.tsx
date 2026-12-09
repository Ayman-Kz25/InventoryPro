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

export default function PendingScreen() {
  const { colors } = useAppTheme();
  const { user, refreshUser, logout } = useAuth();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const isRejected = user?.approvalStatus === "rejected";

  async function checkStatus() {
    try {
      setLoading(true);
      setMessage("");

      await refreshUser();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to check account status.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    setLoading(true);
    await logout();
    setLoading(false);
  }

  const styles = createStyles(colors);

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.title}>
          {isRejected ? "Account Rejected" : "Approval Pending"}
        </Text>

        <Text style={styles.description}>Hello, {user?.name}.</Text>

        <Text style={styles.description}>
          {isRejected
            ? "Your registration was rejected by the administrator. Please contact the shop administrator for assistance."
            : "Your registration has been received. An administrator must approve your account before you can access InventoryPro."}
        </Text>

        <Text style={styles.role}>
          Requested role: {user?.requestedRole ?? user?.role}
        </Text>

        {message ? <Text style={styles.error}>{message}</Text> : null}

        {!isRejected && (
          <Pressable
            style={styles.button}
            onPress={checkStatus}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Check Approval Status</Text>
            )}
          </Pressable>
        )}

        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loading}
        >
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>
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
      padding: 24,
    },
    card: {
      width: "100%",
      maxWidth: 440,
      padding: 28,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 16,
    },
    title: {
      fontSize: 24,
      fontWeight: "800",
      color: colors.text,
      textAlign: "center",
    },
    description: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.textSecondary,
      textAlign: "center",
    },
    role: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.primary,
      textAlign: "center",
    },
    error: {
      fontSize: 13,
      color: colors.danger,
      textAlign: "center",
    },
    button: {
      minHeight: 50,
      backgroundColor: colors.primary,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "700",
    },
    logoutButton: {
      minHeight: 46,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    logoutText: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "600",
    },
  });
}
