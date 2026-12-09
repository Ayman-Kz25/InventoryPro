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
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Scissors,
  Shirt,
  Tag,
  UserRound,
  UserRoundCog,
  AtSign,
  Package,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useAppTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

type RequestedRole = "manager" | "salesman";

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
  lemonStrong: "#8A7431",
  redSoft: "#FCE8E8",
  red: "#B94D59",
  greenSoft: "#E3F3E8",
  green: "#32764A",
};

export default function RegisterScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [requestedRole, setRequestedRole] = useState<RequestedRole>("salesman");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRegister() {
    setError("");

    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    const cleanUsername = username.trim().toLowerCase();

    if (!/^[a-z0-9._-]{3,30}$/.test(cleanUsername)) {
      setError(
        "Username must be 3-30 characters using letters, numbers, dots, underscores or hyphens.",
      );
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setError("Password must contain 8-128 characters.");
      return;
    }

    try {
      setIsSubmitting(true);
      const message = await register(
        name.trim(),
        cleanUsername,
        password,
        requestedRole,
      );
      setSuccess(message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration could not be completed.",
      );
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
              <Shirt size={21} color={palette.ink} strokeWidth={1.9} />
            </View>
            <View>
              <Text style={styles.brandName}>THREADSTOCK</Text>
              <Text style={styles.brandCaption}>GARMENT INVENTORY</Text>
            </View>
            <View style={styles.brandTag}>
              <Tag size={13} color={palette.pinkStrong} />
              <Text style={styles.brandTagText}>TEAM ACCESS</Text>
            </View>
          </View>

          <View style={styles.hero}>
            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>YOUR WORKROOM STARTS HERE</Text>
              <Text style={styles.heroTitle}>
                A better fit for{"\n"}
                <Text style={styles.heroTitleAccent}>your team.</Text>
              </Text>
              <Text style={styles.heroDescription}>
                Create your account to manage garments, sizes and stock with
                your team.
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

          <View style={styles.stepLine}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>01</Text>
            </View>
            <Text style={styles.stepLabel}>CREATE YOUR TEAM PROFILE</Text>
            <View style={styles.stepRule} />
            <Text style={styles.stepHint}>ABOUT 1 MIN</Text>
          </View>

          <View style={styles.formPanel}>
            {success ? (
              <View style={styles.successWrap}>
                <View style={styles.successIcon}>
                  <Check size={28} color={palette.green} strokeWidth={2.6} />
                </View>
                <Text style={styles.successEyebrow}>REQUEST RECEIVED</Text>
                <Text style={styles.successTitle}>You're on the list.</Text>
                <Text style={styles.successMessage}>{success}</Text>
                <View style={styles.pendingNote}>
                  <Package size={17} color={palette.lilacStrong} />
                  <Text style={styles.pendingText}>
                    Your account will stay pending until an administrator
                    approves it. You can sign in once it is approved.
                  </Text>
                </View>
                <Pressable
                  style={styles.primaryButton}
                  onPress={() => router.replace("/login")}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryButtonText}>Go to sign in</Text>
                  <ArrowRight size={18} color={palette.white} />
                </Pressable>
              </View>
            ) : (
              <>
                <View style={styles.panelHeading}>
                  <View>
                    <Text style={styles.panelTitle}>Create your account</Text>
                    <Text style={styles.panelSubtitle}>
                      Enter your details to request access.
                    </Text>
                  </View>
                  <View style={styles.panelIcon}>
                    <UserRound size={20} color={palette.lilacStrong} />
                  </View>
                </View>

                <View style={styles.fields}>
                  <Field
                    label="FULL NAME"
                    icon={<UserRound size={17} color={palette.muted} />}
                    value={name}
                    onChangeText={setName}
                    placeholder="e.g. Ayesha Khan"
                    editable={!isSubmitting}
                    autoCapitalize="words"
                    colors={colors}
                    styles={styles}
                  />
                  <Field
                    label="USERNAME"
                    icon={<AtSign size={17} color={palette.muted} />}
                    value={username}
                    onChangeText={setUsername}
                    placeholder="Choose a username"
                    editable={!isSubmitting}
                    autoCapitalize="none"
                    autoCorrect={false}
                    colors={colors}
                    styles={styles}
                  />
                  <Field
                    label="PASSWORD"
                    icon={<LockKeyhole size={17} color={palette.muted} />}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="At least 8 characters"
                    editable={!isSubmitting}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    rightAccessory={
                      <Pressable
                        style={styles.passwordVisibilityButton}
                        onPress={() => setShowPassword((visible) => !visible)}
                        disabled={isSubmitting}
                        accessibilityRole="button"
                        accessibilityLabel={
                          showPassword ? "Hide password" : "Show password"
                        }
                        accessibilityState={{ disabled: isSubmitting }}
                        hitSlop={8}
                      >
                        {showPassword ? (
                          <EyeOff size={19} color={palette.muted} />
                        ) : (
                          <Eye size={19} color={palette.muted} />
                        )}
                      </Pressable>
                    }
                    colors={colors}
                    styles={styles}
                  />
                </View>

                <View style={styles.roleHeading}>
                  <Text style={styles.label}>CHOOSE YOUR ROLE</Text>
                  <Text style={styles.roleCaption}>
                    Access is reviewed by admin
                  </Text>
                </View>

                <View style={styles.roleRow}>
                  <RoleOption
                    title="Manager"
                    description="Stock, team & reports"
                    selected={requestedRole === "manager"}
                    onPress={() => setRequestedRole("manager")}
                    disabled={isSubmitting}
                    tone="lilac"
                    icon={
                      <UserRoundCog size={20} color={palette.lilacStrong} />
                    }
                    styles={styles}
                  />
                  <RoleOption
                    title="Salesman"
                    description="Sales & customer orders"
                    selected={requestedRole === "salesman"}
                    onPress={() => setRequestedRole("salesman")}
                    disabled={isSubmitting}
                    tone="pink"
                    icon={<Tag size={20} color={palette.pinkStrong} />}
                    styles={styles}
                  />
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
                  onPress={handleRegister}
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
                        Submit registration
                      </Text>
                      <ArrowRight size={18} color={palette.white} />
                    </>
                  )}
                </Pressable>
                <Text style={styles.reviewCaption}>
                  New accounts require administrator approval before sign-in.
                </Text>
              </>
            )}
          </View>

          {!success && (
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already part of the team?</Text>
              <Pressable
                onPress={() => router.replace("/login")}
                accessibilityRole="link"
                hitSlop={8}
              >
                <Text style={styles.footerLink}>Sign in</Text>
              </Pressable>
            </View>
          )}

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

type FieldProps = {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  editable: boolean;
  colors: ReturnType<typeof useAppTheme>["colors"];
  styles: ReturnType<typeof createStyles>;
  rightAccessory?: React.ReactNode;
  [key: string]: any;
};

function Field({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  editable,
  colors,
  styles,
  rightAccessory,
  ...inputProps
}: FieldProps) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputShell}>
        <View style={styles.inputIcon}>{icon}</View>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          editable={editable}
          selectionColor={palette.lilacStrong}
          {...inputProps}
        />
        {rightAccessory}
      </View>
    </View>
  );
}

type RoleOptionProps = {
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
  disabled: boolean;
  tone: "lilac" | "pink";
  icon: React.ReactNode;
  styles: ReturnType<typeof createStyles>;
};

function RoleOption({
  title,
  description,
  selected,
  onPress,
  disabled,
  tone,
  icon,
  styles,
}: RoleOptionProps) {
  return (
    <Pressable
      style={[
        styles.roleCard,
        tone === "lilac" ? styles.roleLilac : styles.rolePink,
        selected && styles.roleCardSelected,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled }}
    >
      <View style={styles.roleCardTop}>
        <View
          style={[
            styles.roleIcon,
            tone === "lilac" ? styles.roleIconLilac : styles.roleIconPink,
          ]}
        >
          {icon}
        </View>
        <View
          style={[styles.radioOuter, selected && styles.radioOuterSelected]}
        >
          {selected ? <View style={styles.radioInner} /> : null}
        </View>
      </View>
      <Text style={styles.roleTitle}>{title}</Text>
      <Text style={styles.roleDescription}>{description}</Text>
    </Pressable>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>["colors"]) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: palette.paper,
    },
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
    },
    brandRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 25,
    },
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
    heroCopy: {
      flex: 1,
      zIndex: 2,
    },
    eyebrow: {
      color: palette.lilacStrong,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.5,
      marginBottom: 10,
    },
    heroTitle: {
      color: palette.ink,
      fontSize: 30,
      lineHeight: 34,
      fontWeight: "900",
      letterSpacing: -1,
    },
    heroTitleAccent: {
      color: palette.lilacStrong,
    },
    heroDescription: {
      color: "#625A6D",
      fontSize: 11,
      lineHeight: 17,
      marginTop: 9,
      maxWidth: 225,
    },
    fabricArt: {
      width: 130,
      height: 145,
      position: "relative",
      marginLeft: -3,
    },
    artBackFold: {
      position: "absolute",
      width: 91,
      height: 102,
      right: 2,
      top: 24,
      borderRadius: 18,
      backgroundColor: palette.blue,
      transform: [{ rotate: "12deg" }],
    },
    artFoldOne: {
      position: "absolute",
      width: 82,
      height: 108,
      right: 19,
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
      width: 82,
      height: 88,
      right: 12,
      top: 46,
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
      width: 44,
      height: 54,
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
    artTagLineShort: {
      width: 12,
    },
    artDot: {
      position: "absolute",
      width: 11,
      height: 11,
      borderRadius: 6,
      backgroundColor: palette.blueStrong,
      left: 6,
      bottom: 11,
      borderWidth: 2,
      borderColor: palette.lilac,
    },
    stepLine: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 13,
      gap: 9,
    },
    stepNumber: {
      width: 28,
      height: 28,
      borderRadius: 9,
      backgroundColor: palette.ink,
      alignItems: "center",
      justifyContent: "center",
    },
    stepNumberText: {
      color: palette.white,
      fontSize: 10,
      fontWeight: "800",
    },
    stepLabel: {
      color: palette.ink,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.1,
    },
    stepRule: {
      flex: 1,
      height: 1,
      backgroundColor: palette.line,
    },
    stepHint: {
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
    panelSubtitle: {
      color: palette.muted,
      fontSize: 11,
      marginTop: 5,
    },
    panelIcon: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: palette.lilac,
      alignItems: "center",
      justifyContent: "center",
    },
    fields: {
      gap: 13,
    },
    fieldGroup: {
      gap: 7,
    },
    label: {
      color: "#62596D",
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.1,
    },
    inputShell: {
      minHeight: 49,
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
    passwordVisibilityButton: {
      width: 36,
      height: 40,
      alignItems: "center",
      justifyContent: "center",
      marginLeft: 6,
    },
    input: {
      flex: 1,
      minHeight: 47,
      paddingVertical: 9,
      paddingHorizontal: 0,
      color: palette.ink,
      fontSize: 13,
      outlineStyle: "solid",
      outlineWidth: 0,
      outlineColor: "transparent",
    },
    roleHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 20,
      marginBottom: 9,
    },
    roleCaption: {
      color: palette.muted,
      fontSize: 9,
    },
    roleRow: {
      flexDirection: "row",
      gap: 10,
    },
    roleCard: {
      flex: 1,
      minHeight: 117,
      borderRadius: 15,
      padding: 12,
      borderWidth: 1.5,
    },
    roleLilac: {
      backgroundColor: "#F4F0FA",
      borderColor: "#E9E0F4",
    },
    rolePink: {
      backgroundColor: "#FCF1F5",
      borderColor: "#F5E2EA",
    },
    roleCardSelected: {
      borderColor: palette.lilacStrong,
      borderWidth: 2,
    },
    roleCardTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },
    roleIcon: {
      width: 34,
      height: 34,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
    },
    roleIconLilac: {
      backgroundColor: "#E7DDF4",
    },
    roleIconPink: {
      backgroundColor: "#F6DCE7",
    },
    radioOuter: {
      width: 17,
      height: 17,
      borderRadius: 9,
      borderWidth: 1.5,
      borderColor: "#B9AFBF",
      alignItems: "center",
      justifyContent: "center",
    },
    radioOuterSelected: {
      borderColor: palette.lilacStrong,
    },
    radioInner: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: palette.lilacStrong,
    },
    roleTitle: {
      color: palette.ink,
      fontSize: 13,
      fontWeight: "800",
    },
    roleDescription: {
      color: palette.muted,
      fontSize: 9,
      lineHeight: 13,
      marginTop: 4,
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
    errorText: {
      flex: 1,
      color: palette.red,
      fontSize: 11,
      lineHeight: 16,
    },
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
    buttonDisabled: {
      opacity: 0.65,
    },
    primaryButtonText: {
      color: palette.white,
      fontSize: 13,
      fontWeight: "800",
      letterSpacing: 0.2,
    },
    reviewCaption: {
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
    footerText: {
      color: palette.muted,
      fontSize: 11,
    },
    footerLink: {
      color: palette.lilacStrong,
      fontSize: 11,
      fontWeight: "900",
    },
    bottomMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginTop: 24,
      marginBottom: 5,
    },
    bottomMetaLine: {
      flex: 1,
      height: 1,
      backgroundColor: "#EAE4EA",
    },
    bottomMetaText: {
      color: "#A49BA9",
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 1.6,
    },
    successWrap: {
      alignItems: "center",
      paddingVertical: 12,
    },
    successIcon: {
      width: 62,
      height: 62,
      borderRadius: 21,
      backgroundColor: palette.greenSoft,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 15,
    },
    successEyebrow: {
      color: palette.green,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.6,
    },
    successTitle: {
      color: palette.ink,
      fontSize: 24,
      fontWeight: "900",
      marginTop: 7,
    },
    successMessage: {
      color: "#625A6D",
      fontSize: 12,
      lineHeight: 19,
      textAlign: "center",
      marginTop: 9,
    },
    pendingNote: {
      width: "100%",
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 9,
      backgroundColor: "#F4F0FA",
      borderRadius: 13,
      padding: 13,
      marginTop: 18,
    },
    pendingText: {
      flex: 1,
      color: "#625A6D",
      fontSize: 11,
      lineHeight: 17,
    },
  });
}
