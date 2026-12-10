import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  UserRound,
  AtSign,
  ShieldCheck,
  Save,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

type ProfileResponse = {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      name: string;
      username: string;
      role: "admin" | "manager" | "salesman";
      approvalStatus: "pending" | "approved" | "rejected";
    };
  };
};

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, refreshUser } = useAuth();
  const { width } = useWindowDimensions();

  const [name, setName] = useState(user?.name ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const isCompact = width < 600;

  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      width: "100%",
      maxWidth: 760,
      alignSelf: "center",
      paddingHorizontal: isCompact ? 17 : 30,
      paddingTop: 25,
      paddingBottom: 50,
    },
    backButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      alignSelf: "flex-start",
      paddingVertical: 10,
      paddingHorizontal: 13,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 25,
    },
    backText: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
    heading: {
      color: colors.text,
      fontSize: isCompact ? 29 : 35,
      fontWeight: "900",
      letterSpacing: -1,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 20,
      marginTop: 7,
      marginBottom: 25,
    },
    profileCard: {
      padding: isCompact ? 19 : 25,
      borderRadius: 23,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    avatar: {
      width: 76,
      height: 76,
      borderRadius: 25,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentBackground,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 16,
    },
    displayName: {
      color: colors.text,
      fontSize: 21,
      fontWeight: "900",
    },
    displayUsername: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 5,
    },
    rolePill: {
      alignSelf: "flex-start",
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: 9,
      backgroundColor: colors.accentBackground,
      marginTop: 13,
    },
    roleText: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: "900",
      textTransform: "uppercase",
      letterSpacing: 1,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 23,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "900",
      marginBottom: 5,
    },
    sectionDescription: {
      color: colors.textMuted,
      fontSize: 12,
      lineHeight: 18,
      marginBottom: 20,
    },
    fieldLabel: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "800",
      marginBottom: 8,
    },
    inputWrapper: {
      minHeight: 49,
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      paddingHorizontal: 13,
      borderRadius: 12,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 17,
    },
    input: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
      paddingVertical: 12,
      outlineStyle: "none",
    } as any,
    saveButton: {
      minHeight: 49,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      borderRadius: 13,
      backgroundColor: colors.primary,
      marginTop: 8,
      opacity: isSaving ? 0.65 : 1,
    },
    saveText: {
      color: colors.textOnDark,
      fontSize: 13,
      fontWeight: "900",
    },
    message: {
      fontSize: 12,
      fontWeight: "700",
      lineHeight: 18,
      marginTop: 14,
    },
    accountInfo: {
      padding: 17,
      borderRadius: 17,
      backgroundColor: colors.surfaceSecondary,
      marginTop: 18,
    },
    accountInfoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    accountInfoText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 11,
      lineHeight: 18,
    },
  });

  async function handleSave() {
    if (isSaving) return;

    const cleanName = name.trim();
    const cleanUsername = username.trim().toLowerCase();

    setMessage("");
    setError(false);

    if (cleanName.length < 2 || cleanName.length > 80) {
      setMessage("Name must be between 2 and 80 characters.");
      setError(true);
      return;
    }

    if (!/^[a-z0-9._-]{3,30}$/.test(cleanUsername)) {
      setMessage(
        "Username must be 3-30 characters using letters, numbers, dots, underscores or hyphens.",
      );
      setError(true);
      return;
    }

    try {
      setIsSaving(true);

      const response = await apiRequest<ProfileResponse>("/auth/me/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: cleanName,
          username: cleanUsername,
        }),
      });

      await refreshUser();

      setName(response.data.user.name);
      setUsername(response.data.user.username);
      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(true);
      setMessage(
        err instanceof Error ? err.message : "Unable to update your profile.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (!user) return null;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        style={styles.backButton}
        onPress={() => router.replace("/")}
        accessibilityRole="button"
      >
        <ArrowLeft size={16} color={colors.text} />
        <Text style={styles.backText}>Back to dashboard</Text>
      </Pressable>

      <Text style={styles.heading}>My Profile</Text>
      <Text style={styles.subtitle}>
        Manage your personal information and account details.
      </Text>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <UserRound size={37} color={colors.primary} />
        </View>

        <Text style={styles.displayName}>{user.name}</Text>
        <Text style={styles.displayUsername}>@{user.username}</Text>

        <View style={styles.rolePill}>
          <Text style={styles.roleText}>{user.role}</Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Personal information</Text>
        <Text style={styles.sectionDescription}>
          Update the name and username associated with your account.
        </Text>

        <Text style={styles.fieldLabel}>FULL NAME</Text>
        <View style={styles.inputWrapper}>
          <UserRound size={17} color={colors.textMuted} />
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name"
            placeholderTextColor={colors.textMuted}
            maxLength={80}
            autoCapitalize="words"
          />
        </View>

        <Text style={styles.fieldLabel}>USERNAME</Text>
        <View style={styles.inputWrapper}>
          <AtSign size={17} color={colors.textMuted} />
          <TextInput
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            placeholder="Enter your username"
            placeholderTextColor={colors.textMuted}
            maxLength={30}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <Pressable
          style={styles.saveButton}
          onPress={handleSave}
          disabled={isSaving}
          accessibilityRole="button"
        >
          {isSaving ? (
            <ActivityIndicator color={colors.textOnDark} size="small" />
          ) : (
            <>
              <Save size={16} color={colors.textOnDark} />
              <Text style={styles.saveText}>Save changes</Text>
            </>
          )}
        </Pressable>

        {!!message && (
          <Text
            style={[
              styles.message,
              { color: error ? colors.danger : colors.success },
            ]}
          >
            {message}
          </Text>
        )}
      </View>

      <View style={styles.accountInfo}>
        <View style={styles.accountInfoRow}>
          <ShieldCheck size={20} color={colors.primary} />
          <Text style={styles.accountInfoText}>
            Your account role and approval status are managed by the admin. You
            cannot change these settings from your profile.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
