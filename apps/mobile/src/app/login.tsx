import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  ArrowRight,
  AtSign,
  Eye,
  EyeOff,
  LockKeyhole,
  Scissors,
  Shirt,
  Tag,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { useAppTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

const palette = {
  ink: "#30283B",
  muted: "#81798A",
  paper: "#FBF9F7",
  white: "#FFFFFF",
  line: "#E9E3EB",
  lilac: "#EAE2F6",
  lilacStrong: "#79638F",
  pink: "#F7E0E9",
  pinkStrong: "#A95F7C",
  blue: "#DFEFF8",
  blueStrong: "#527D98",
  lemon: "#F8F0C9",
  redSoft: "#FCE8E8",
  red: "#B94D59",
};

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin() {
    if (!username.trim() || !password) {
      setError("Please enter your username and password.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      await login(username.trim().toLowerCase(), password);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to log in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const styles = createStyles(colors);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.page}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <Shirt size={22} color={palette.ink} strokeWidth={1.9} />
            </View>
            <View>
              <Text style={styles.brandName}>THREADSTOCK</Text>
              <Text style={styles.brandCaption}>GARMENT INVENTORY</Text>
            </View>
            <View style={styles.brandTag}>
              <Tag size={13} color={palette.pinkStrong} />
              <Text style={styles.brandTagText}>TEAM LOGIN</Text>
            </View>
          </View>

          <View style={styles.hero}>
            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>WELCOME BACK</Text>
              <Text style={styles.heroTitle}>
                Your workroom,{"\n"}
                <Text style={styles.heroTitleAccent}>ready when you are.</Text>
              </Text>
              <Text style={styles.heroDescription}>
                Sign in to keep garments, sizes and stock moving smoothly.
              </Text>
            </View>
            <View style={styles.fabricArt} accessibilityElementsHidden>
              <View style={styles.artBackFold} />
              <View style={styles.artFoldOne}>
                <View style={styles.artSeam} />
              </View>
              <View style={styles.artFoldTwo}>
                <View style={styles.artSeamLight} />
              </View>
              <View style={styles.artTag}>
                <Scissors size={15} color={palette.ink} />
                <View style={styles.artTagLine} />
                <View style={[styles.artTagLine, styles.artTagLineShort]} />
              </View>
              <View style={styles.artDot} />
            </View>
          </View>

          <View style={styles.sectionLine}>
            <View style={styles.sectionDot} />
            <Text style={styles.sectionLabel}>TEAM MEMBER SIGN IN</Text>
            <View style={styles.sectionRule} />
            <Text style={styles.sectionHint}>SECURE ACCESS</Text>
          </View>

          <View style={styles.formPanel}>
            <View style={styles.panelHeading}>
              <View>
                <Text style={styles.panelTitle}>Welcome back</Text>
                <Text style={styles.panelSubtitle}>
                  Enter your account details below.
                </Text>
              </View>
              <View style={styles.panelIcon}>
                <LockKeyhole size={20} color={palette.lilacStrong} />
              </View>
            </View>

            <View style={styles.fields}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>USERNAME</Text>
                <View style={styles.inputShell}>
                  <View style={styles.inputIcon}>
                    <AtSign size={17} color={palette.muted} />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your username"
                    placeholderTextColor={colors.textMuted}
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isSubmitting}
                    selectionColor={palette.lilacStrong}
                    returnKeyType="next"
                    accessibilityLabel="Username"
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>PASSWORD</Text>
                <View style={styles.inputShell}>
                  <View style={styles.inputIcon}>
                    <LockKeyhole size={17} color={palette.muted} />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your password"
                    placeholderTextColor={colors.textMuted}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!isPasswordVisible}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isSubmitting}
                    selectionColor={palette.lilacStrong}
                    onSubmitEditing={handleLogin}
                    returnKeyType="go"
                    accessibilityLabel="Password"
                  />
                  <Pressable
                    style={styles.visibilityButton}
                    onPress={() => setIsPasswordVisible((visible) => !visible)}
                    disabled={isSubmitting}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isPasswordVisible ? "Hide password" : "Show password"
                    }
                    accessibilityState={{ disabled: isSubmitting }}
                  >
                    {isPasswordVisible ? (
                      <EyeOff size={19} color={palette.muted} />
                    ) : (
                      <Eye size={19} color={palette.muted} />
                    )}
                  </Pressable>
                </View>
              </View>
            </View>

            {error ? (
              <View style={styles.errorNotice} accessibilityRole="alert">
                <View style={styles.errorDot} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable
              style={[
                styles.primaryButton,
                isSubmitting && styles.buttonDisabled,
              ]}
              onPress={handleLogin}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityState={{
                disabled: isSubmitting,
                busy: isSubmitting,
              }}
            >
              {isSubmitting ? (
                <ActivityIndicator color={palette.white} />
              ) : (
                <>
                  <Text style={styles.primaryButtonText}>
                    Sign in to your account
                  </Text>
                  <ArrowRight size={18} color={palette.white} />
                </>
              )}
            </Pressable>
            <Text style={styles.secureCaption}>
              Your account access is managed by your administrator.
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New to the team?</Text>
            <Pressable
              onPress={() => router.push("/register")}
              accessibilityRole="link"
              hitSlop={8}
            >
              <Text style={styles.footerLink}>Request an account</Text>
            </Pressable>
          </View>

          <View style={styles.bottomMeta}>
            <View style={styles.bottomMetaLine} />
            <Text style={styles.bottomMetaText}>CUT • COUNT • CONTROL</Text>
            <View style={styles.bottomMetaLine} />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>["colors"]) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: palette.paper },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingTop: Platform.OS === "ios" ? 22 : 18,
      paddingBottom: 30,
    },
    page: {
      width: "100%",
      maxWidth: 520,
      alignSelf: "center",
      justifyContent: "center",
      flexGrow: 1,
    },
    brandRow: { flexDirection: "row", alignItems: "center", marginBottom: 25 },
    brandMark: {
      width: 43,
      height: 43,
      borderRadius: 14,
      backgroundColor: palette.lemon,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 10,
    },
    brandName: {
      color: palette.ink,
      fontSize: 13,
      fontWeight: "900",
      letterSpacing: 2,
    },
    brandCaption: {
      color: palette.muted,
      fontSize: 8,
      fontWeight: "700",
      letterSpacing: 1.8,
      marginTop: 3,
    },
    brandTag: {
      marginLeft: "auto",
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: palette.pink,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 20,
    },
    brandTagText: {
      color: palette.pinkStrong,
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 0.8,
    },
    hero: {
      minHeight: 190,
      borderRadius: 25,
      backgroundColor: palette.lilac,
      paddingVertical: 23,
      paddingLeft: 22,
      paddingRight: 8,
      flexDirection: "row",
      alignItems: "center",
      overflow: "hidden",
      marginBottom: 22,
    },
    heroCopy: { flex: 1, zIndex: 2 },
    eyebrow: {
      color: palette.lilacStrong,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.5,
      marginBottom: 10,
    },
    heroTitle: {
      color: palette.ink,
      fontSize: 27,
      lineHeight: 32,
      fontWeight: "900",
      letterSpacing: -0.8,
    },
    heroTitleAccent: { color: palette.lilacStrong },
    heroDescription: {
      color: "#625A6D",
      fontSize: 11,
      lineHeight: 17,
      marginTop: 9,
      maxWidth: 225,
    },
    fabricArt: {
      width: 122,
      height: 145,
      position: "relative",
      marginLeft: -2,
    },
    artBackFold: {
      position: "absolute",
      width: 87,
      height: 100,
      right: 1,
      top: 25,
      borderRadius: 18,
      backgroundColor: palette.blue,
      transform: [{ rotate: "12deg" }],
    },
    artFoldOne: {
      position: "absolute",
      width: 78,
      height: 105,
      right: 17,
      top: 13,
      borderRadius: 17,
      backgroundColor: palette.pink,
      transform: [{ rotate: "-12deg" }],
      overflow: "hidden",
    },
    artSeam: {
      position: "absolute",
      top: 12,
      left: 13,
      right: 13,
      height: 1,
      borderTopWidth: 1,
      borderColor: "#D9AFC0",
      borderStyle: "dashed",
    },
    artFoldTwo: {
      position: "absolute",
      width: 78,
      height: 84,
      right: 10,
      top: 48,
      borderRadius: 16,
      backgroundColor: palette.lemon,
      transform: [{ rotate: "9deg" }],
      overflow: "hidden",
    },
    artSeamLight: {
      position: "absolute",
      left: 12,
      right: 12,
      top: 12,
      borderTopWidth: 1,
      borderStyle: "dashed",
      borderColor: "#D9C982",
    },
    artTag: {
      position: "absolute",
      right: 0,
      top: 3,
      width: 42,
      height: 52,
      borderRadius: 7,
      backgroundColor: "#FFFDF9",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      transform: [{ rotate: "9deg" }],
      shadowColor: "#51445E",
      shadowOpacity: 0.12,
      shadowRadius: 7,
      shadowOffset: { width: 0, height: 3 },
      elevation: 3,
    },
    artTagLine: {
      width: 19,
      height: 2,
      borderRadius: 2,
      backgroundColor: "#D8D0DD",
    },
    artTagLineShort: { width: 12 },
    artDot: {
      position: "absolute",
      width: 11,
      height: 11,
      borderRadius: 6,
      backgroundColor: palette.blueStrong,
      left: 5,
      bottom: 11,
      borderWidth: 2,
      borderColor: palette.lilac,
    },
    sectionLine: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 13,
      gap: 9,
    },
    sectionDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: palette.pinkStrong,
    },
    sectionLabel: {
      color: palette.ink,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.1,
    },
    sectionRule: { flex: 1, height: 1, backgroundColor: palette.line },
    sectionHint: {
      color: palette.muted,
      fontSize: 8,
      fontWeight: "700",
      letterSpacing: 0.7,
    },
    formPanel: {
      backgroundColor: palette.white,
      borderWidth: 1,
      borderColor: "#EEE9EF",
      borderRadius: 23,
      padding: 21,
      shadowColor: "#42364D",
      shadowOpacity: 0.055,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
      elevation: 2,
    },
    panelHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 20,
    },
    panelTitle: {
      color: palette.ink,
      fontSize: 20,
      fontWeight: "900",
      letterSpacing: -0.5,
    },
    panelSubtitle: { color: palette.muted, fontSize: 11, marginTop: 5 },
    panelIcon: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: palette.lilac,
      alignItems: "center",
      justifyContent: "center",
    },
    fields: { gap: 14 },
    fieldGroup: { gap: 7 },
    label: {
      color: "#62596D",
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.1,
    },
    inputShell: {
      minHeight: 51,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: "#E8E2EA",
      borderRadius: 13,
      backgroundColor: "#FDFCFD",
      paddingHorizontal: 12,
    },
    inputIcon: {
      width: 28,
      alignItems: "flex-start",
      justifyContent: "center",
    },
    input: {
      flex: 1,
      minHeight: 49,
      paddingVertical: 9,
      paddingHorizontal: 0,
      color: palette.ink,
      fontSize: 13,
      outlineStyle: "solid",
      outlineWidth: 0,
      outlineColor: "transparent",
    },
    visibilityButton: {
      minWidth: 36,
      minHeight: 40,
      alignItems: "center",
      justifyContent: "center",
      marginLeft: 5,
    },
    errorNotice: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      backgroundColor: palette.redSoft,
      borderRadius: 11,
      padding: 11,
      marginTop: 14,
    },
    errorDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: palette.red,
      marginTop: 4,
    },
    errorText: { flex: 1, color: palette.red, fontSize: 11, lineHeight: 16 },
    primaryButton: {
      minHeight: 51,
      backgroundColor: palette.ink,
      borderRadius: 13,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      marginTop: 18,
      paddingHorizontal: 16,
    },
    buttonDisabled: { opacity: 0.65 },
    primaryButtonText: {
      color: palette.white,
      fontSize: 13,
      fontWeight: "800",
      letterSpacing: 0.2,
    },
    secureCaption: {
      color: palette.muted,
      fontSize: 9,
      textAlign: "center",
      lineHeight: 14,
      marginTop: 11,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
      marginTop: 19,
    },
    footerText: { color: palette.muted, fontSize: 11 },
    footerLink: { color: palette.lilacStrong, fontSize: 11, fontWeight: "900" },
    bottomMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginTop: 24,
      marginBottom: 5,
    },
    bottomMetaLine: { flex: 1, height: 1, backgroundColor: "#EAE4EA" },
    bottomMetaText: {
      color: "#A49BA9",
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 1.6,
    },
  });
}
