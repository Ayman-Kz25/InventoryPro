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
  CheckCircle2,
  LockKeyhole,
  Shirt,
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

  const isWide = width >= 980;
  const isCompact = width < 560;

  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      width: "100%",
      maxWidth: 1040,
      alignSelf: "center",
      paddingHorizontal: isWide ? 38 : 17,
      paddingTop: isWide ? 25 : 15,
      paddingBottom: 48,
    },
    topLine: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 25,
    },
    backButton: {
      minHeight: 40,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 13,
      borderRadius: 11,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    backText: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
    brandLabel: {
      color: colors.textMuted,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 1.7,
    },
    pageEyebrow: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 1.8,
      marginBottom: 7,
    },
    heading: {
      color: colors.text,
      fontSize: isCompact ? 29 : 35,
      fontWeight: "900",
      letterSpacing: -1.1,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 20,
      marginTop: 7,
      marginBottom: 23,
    },
    hero: {
      padding: isCompact ? 19 : 25,
      borderRadius: 22,
      backgroundColor: colors.navy,
      overflow: "hidden",
      marginBottom: 17,
    },
    heroTop: {
      flexDirection: isCompact ? "column" : "row",
      alignItems: isCompact ? "flex-start" : "center",
      gap: 16,
    },
    avatar: {
      width: 68,
      height: 68,
      borderRadius: 21,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentBackground,
      borderWidth: 1,
      borderColor: colors.accentDark,
    },
    heroIdentity: {
      flex: 1,
      minWidth: 0,
    },
    heroEyebrow: {
      color: colors.accentDark,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.8,
      marginBottom: 5,
    },
    displayName: {
      color: colors.textOnDark,
      fontSize: isCompact ? 20 : 23,
      fontWeight: "900",
    },
    displayUsername: {
      color: "#D1C8DC",
      fontSize: 12,
      marginTop: 5,
    },
    heroMeta: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 19,
    },
    metaPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 8,
      backgroundColor: colors.navyLight,
      borderWidth: 1,
      borderColor: "#62566F",
    },
    metaText: {
      color: colors.textOnDark,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 0.8,
      textTransform: "uppercase",
    },
    contentGrid: {
      flexDirection: isWide ? "row" : "column",
      alignItems: "stretch",
      gap: 17,
    },
    formCard: {
      flex: 1,
      minWidth: 0,
      padding: isCompact ? 18 : 24,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardEyebrow: {
      color: colors.primary,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.5,
      marginBottom: 7,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: "900",
    },
    sectionDescription: {
      color: colors.textMuted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 6,
      marginBottom: 21,
    },
    fieldLabel: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 0.8,
      marginBottom: 8,
    },
    inputWrapper: {
      minHeight: 50,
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
      borderRadius: 12,
      backgroundColor: colors.primary,
      marginTop: 5,
      opacity: isSaving ? 0.65 : 1,
    },
    saveText: {
      color: colors.textOnDark,
      fontSize: 12,
      fontWeight: "900",
      letterSpacing: 0.3,
    },
    message: {
      fontSize: 12,
      fontWeight: "700",
      lineHeight: 18,
      marginTop: 13,
    },
    sideColumn: {
      width: isWide ? 290 : "100%",
      gap: 14,
    },
    infoCard: {
      padding: 19,
      borderRadius: 18,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    infoIcon: {
      width: 38,
      height: 38,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentBackground,
      marginBottom: 13,
    },
    infoTitle: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "900",
      marginBottom: 6,
    },
    infoText: {
      color: colors.textSecondary,
      fontSize: 11,
      lineHeight: 18,
    },
    securityCard: {
      padding: 18,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    securityHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 9,
    },
    securityTitle: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "900",
    },
    securityText: {
      color: colors.textMuted,
      fontSize: 11,
      lineHeight: 18,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 9,
      paddingTop: 15,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    footerBrand: { flexDirection: "row", alignItems: "center", gap: 8 },
    footerMark: {
      width: 25,
      height: 25,
      borderRadius: 8,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    footerBrandText: {
      color: colors.textSecondary,
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.2,
    },
    footerCaption: {
      color: colors.textMuted,
      fontSize: 8,
      fontWeight: "700",
      letterSpacing: 0.8,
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
      <View style={styles.topLine}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.replace("/")}
          accessibilityRole="button"
        >
          <ArrowLeft size={15} color={colors.text} />
          <Text style={styles.backText}>Dashboard</Text>
        </Pressable>
        <Text style={styles.brandLabel}>THREADSTOCK</Text>
      </View>

      <Text style={styles.pageEyebrow}>ACCOUNT SETTINGS</Text>
      <Text style={styles.heading}>My Profile</Text>
      <Text style={styles.subtitle}>
        Manage your personal information and account details.
      </Text>

      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.avatar}>
            <UserRound size={34} color={colors.primary} />
          </View>
          <View style={styles.heroIdentity}>
            <Text style={styles.heroEyebrow}>YOUR ACCOUNT</Text>
            <Text style={styles.displayName}>{user.name}</Text>
            <Text style={styles.displayUsername}>@{user.username}</Text>
          </View>
        </View>
        <View style={styles.heroMeta}>
          <View style={styles.metaPill}>
            <ShieldCheck size={13} color={colors.accentDark} />
            <Text style={styles.metaText}>{user.role}</Text>
          </View>
          <View style={styles.metaPill}>
            <CheckCircle2
              size={13}
              color={
                user.approvalStatus === "approved"
                  ? colors.success
                  : user.approvalStatus === "rejected"
                    ? colors.danger
                    : colors.warning
              }
            />
            <Text style={styles.metaText}>{user.approvalStatus}</Text>
          </View>
        </View>
      </View>

      <View style={styles.contentGrid}>
        <View style={styles.formCard}>
          <Text style={styles.cardEyebrow}>PERSONAL DETAILS</Text>
          <Text style={styles.sectionTitle}>Edit your information</Text>
          <Text style={styles.sectionDescription}>
            Keep your name and username up to date. Your username must be
            unique.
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
              returnKeyType="next"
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
              returnKeyType="done"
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
                <Save size={15} color={colors.textOnDark} />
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

        <View style={styles.sideColumn}>
          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
              <ShieldCheck size={20} color={colors.primary} />
            </View>
            <Text style={styles.infoTitle}>Account permissions</Text>
            <Text style={styles.infoText}>
              Your role and approval status are managed by the administrator.
              You cannot change these settings from your profile.
            </Text>
          </View>

          <View style={styles.securityCard}>
            <View style={styles.securityHeader}>
              <LockKeyhole size={16} color={colors.primary} />
              <Text style={styles.securityTitle}>Account security</Text>
            </View>
            <Text style={styles.securityText}>
              Profile changes are saved to your THREADSTOCK account. Choose a
              username you can easily recognize and share with your team.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerBrand}>
          <View style={styles.footerMark}>
            <Shirt size={13} color={colors.primary} />
          </View>
          <Text style={styles.footerBrandText}>THREADSTOCK</Text>
        </View>
        <Text style={styles.footerCaption}>GARMENT INVENTORY</Text>
      </View>
    </ScrollView>
  );
}
