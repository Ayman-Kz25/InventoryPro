import React, { useCallback, useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { X, PackagePlus, Shirt, AlertTriangle } from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";

export type ProductCategory = "Newborn" | "Boys" | "Girls";

export type ProductDraft = {
  name: string;
  category: ProductCategory;
  size: string;
  color: string;
  price: number;
  quantity: number;
};

type AddProductModalProps = {
  visible: boolean;
  onClose: () => void;
  onSave: (product: ProductDraft) => void;
};

const categories: ProductCategory[] = ["Newborn", "Boys", "Girls"];

const SWATCHES: Record<string, string> = {
  white: "#FFFFFF",
  black: "#1F1F24",
  blue: "#3B73D9",
  navy: "#1F2F66",
  pink: "#F28DB2",
  red: "#D83A4E",
  purple: "#8B5CC8",
  grey: "#9A9AA5",
  gray: "#9A9AA5",
  yellow: "#F2D24B",
  cream: "#F5EBD8",
  beige: "#E5D3B3",
};

export default function AddProductModal({
  visible,
  onClose,
  onSave,
}: AddProductModalProps) {
  const { colors } = useAppTheme();

  const [name, setName] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Newborn");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");
  const [focused, setFocused] = useState<string | null>(null);

  const resetForm = useCallback(() => {
    setName("");
    setCategory("Newborn");
    setSize("");
    setColor("");
    setPrice("");
    setQuantity("");
    setError("");
    setFocused(null);
  }, []);

  useEffect(() => {
    if (!visible) {
      resetForm();
    }
  }, [visible, resetForm]);

  function handleSave() {
    if (
      !name.trim() ||
      !size.trim() ||
      !color.trim() ||
      !price.trim() ||
      !quantity.trim()
    ) {
      setError("Please complete all fields before saving.");
      return;
    }

    const numericPrice = Number(price);
    const numericQuantity = Number(quantity);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Enter a valid selling price greater than zero.");
      return;
    }

    if (!Number.isInteger(numericQuantity) || numericQuantity < 0) {
      setError("Quantity must be a whole number of zero or more.");
      return;
    }

    onSave({
      name: name.trim(),
      category,
      size: size.trim(),
      color: color.trim(),
      price: numericPrice,
      quantity: numericQuantity,
    });

    resetForm();
  }

  function categoryTone(item: ProductCategory): string {
    switch (item) {
      case "Newborn":
        return colors.accentDark;
      case "Boys":
        return colors.primary;
      default:
        return colors.warning;
    }
  }

  const swatch = SWATCHES[color.trim().toLowerCase()];
  const previewTone = categoryTone(category);

  const previewPrice =
    Number.isFinite(Number(price)) && Number(price) > 0
      ? `Rs. ${Number(price).toLocaleString("en-PK")}`
      : "Rs. 0";

  const styles = StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(19, 17, 26, 0.62)",
      justifyContent: "center",
      alignItems: "center",
      padding: 16,
    },
    modal: {
      width: "100%",
      maxWidth: 620,
      maxHeight: "92%",
      backgroundColor: colors.surface,
      borderRadius: 30,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.border,
    },
    headerBand: {
      backgroundColor: colors.accentBackground,
      paddingHorizontal: 24,
      paddingVertical: 22,
      borderBottomWidth: 1,
      borderBottomColor: colors.accent,
      overflow: "hidden",
    },
    buttonOuter: {
      position: "absolute",
      right: -46,
      top: -46,
      width: 150,
      height: 150,
      borderRadius: 75,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonRim: {
      width: 110,
      height: 110,
      borderRadius: 55,
      borderWidth: 2,
      borderColor: "rgba(255,255,255,0.55)",
    },
    buttonHole: {
      position: "absolute",
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.accentBackground,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    headingGroup: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      flex: 1,
    },
    headingIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    title: {
      color: colors.text,
      fontSize: 22,
      fontWeight: "800",
      letterSpacing: -0.6,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 3,
    },
    closeButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    modalContent: {
      padding: 24,
    },
    sectionLabel: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "800",
      letterSpacing: -0.3,
      marginBottom: 14,
    },
    fieldGroup: {
      gap: 16,
    },
    field: {
      flex: 1,
      minWidth: 0,
    },
    fieldLabel: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
      marginBottom: 10,
      marginTop: 22,
    },
    inputWrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      height: 50,
      backgroundColor: colors.background,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 16,
      paddingHorizontal: 16,
    },
    inputWrapFocused: {
      borderWidth: 2,
      borderColor: colors.primary,
      backgroundColor: colors.surface,
      shadowColor: colors.primary,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.13,
      shadowRadius: 5,
      elevation: 2,
    },
    input: {
      flex: 1,
      height: 48,
      paddingVertical: 0,
      color: colors.text,
      fontSize: 15,
      textAlignVertical: "center",
      outlineStyle: "solid",
      outlineWidth: 0,
      outlineColor: "transparent",
      borderWidth: 0,
    },
    inputPrefix: {
      color: colors.textMuted,
      fontSize: 14,
      fontWeight: "700",
    },
    inputSwatch: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: colors.border,
    },
    row: {
      flexDirection: "row",
      gap: 12,
    },
    categoryOptions: {
      flexDirection: "row",
      gap: 10,
    },
    categoryButton: {
      flex: 1,
      paddingVertical: 14,
      alignItems: "center",
      gap: 8,
      borderRadius: 18,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    categoryButtonSelected: {
      borderWidth: 2,
    },
    categoryIconWrap: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
    },
    categoryText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
    },
    selectedCategoryText: {
      color: colors.text,
      fontWeight: "800",
    },
    previewLabel: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
      marginTop: 4,
      marginBottom: 10,
    },
    preview: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
      borderRadius: 20,
      borderWidth: 1.5,
      borderStyle: "dashed",
      borderColor: colors.accent,
      backgroundColor: colors.surfaceSecondary,
    },
    previewMark: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
    },
    previewInfo: {
      flex: 1,
      minWidth: 0,
    },
    previewName: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "800",
    },
    previewMeta: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 3,
    },
    previewPrice: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "800",
    },
    error: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 16,
      padding: 12,
      borderRadius: 14,
      backgroundColor: colors.dangerBackground,
    },
    errorText: {
      flex: 1,
      color: colors.danger,
      fontSize: 13,
      fontWeight: "600",
    },
    divider: {
      height: 1,
      borderTopWidth: 1,
      borderStyle: "dashed",
      borderTopColor: colors.border,
      marginTop: 22,
      marginBottom: 20,
    },
    actions: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: 10,
    },
    cancelButton: {
      height: 48,
      paddingHorizontal: 22,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 999,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    cancelText: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: "700",
    },
    saveButton: {
      height: 48,
      paddingHorizontal: 24,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: 999,
      backgroundColor: colors.primary,
    },
    saveText: {
      color: colors.textOnDark,
      fontSize: 14,
      fontWeight: "800",
    },
  });

  const wrapStyle = (key: string) => [
    styles.inputWrap,
    focused === key && styles.inputWrapFocused,
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.modal}>
          <View style={styles.headerBand}>
            <View style={styles.buttonOuter}>
              <View style={styles.buttonRim} />
              <View style={[styles.buttonHole, { top: 58, left: 58 }]} />
              <View style={[styles.buttonHole, { top: 58, left: 82 }]} />
              <View style={[styles.buttonHole, { top: 82, left: 58 }]} />
              <View style={[styles.buttonHole, { top: 82, left: 82 }]} />
            </View>

            <View style={styles.header}>
              <View style={styles.headingGroup}>
                <View style={styles.headingIcon}>
                  <PackagePlus size={22} color={colors.textOnDark} />
                </View>

                <View>
                  <Text style={styles.title}>Add a product</Text>
                  <Text style={styles.subtitle}>
                    Add a new garment to your inventory
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={onClose}
                style={styles.closeButton}
                accessibilityRole="button"
                accessibilityLabel="Close add product form"
              >
                <X size={18} color={colors.textSecondary} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.modalContent}>
              <Text style={styles.sectionLabel}>Product details</Text>

              <View style={styles.fieldGroup}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Product name</Text>
                  <View style={wrapStyle("name")}>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. Cotton Baby Suit"
                      placeholderTextColor={colors.textMuted}
                      selectionColor={colors.primary}
                      value={name}
                      onChangeText={setName}
                      onFocus={() => setFocused("name")}
                      onBlur={() => setFocused(null)}
                      autoCapitalize="words"
                    />
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Category</Text>

                  <View style={styles.categoryOptions}>
                    {categories.map((item) => {
                      const selected = category === item;
                      const tone = categoryTone(item);

                      return (
                        <Pressable
                          key={item}
                          onPress={() => setCategory(item)}
                          accessibilityRole="button"
                          accessibilityState={{ selected }}
                          style={[
                            styles.categoryButton,
                            selected && styles.categoryButtonSelected,
                            selected && {
                              borderColor: tone,
                              backgroundColor: `${tone}1A`,
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.categoryIconWrap,
                              { backgroundColor: `${tone}26` },
                            ]}
                          >
                            <Shirt size={18} color={tone} />
                          </View>

                          <Text
                            style={[
                              styles.categoryText,
                              selected && styles.selectedCategoryText,
                            ]}
                          >
                            {item}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.row}>
                  <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Size / Age</Text>
                    <View style={wrapStyle("size")}>
                      <TextInput
                        style={styles.input}
                        placeholder="e.g. 8 Years"
                        placeholderTextColor={colors.textMuted}
                        selectionColor={colors.primary}
                        value={size}
                        onChangeText={setSize}
                        onFocus={() => setFocused("size")}
                        onBlur={() => setFocused(null)}
                      />
                    </View>
                  </View>

                  <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Color</Text>
                    <View style={wrapStyle("color")}>
                      <TextInput
                        style={styles.input}
                        placeholder="e.g. Blue"
                        placeholderTextColor={colors.textMuted}
                        selectionColor={colors.primary}
                        value={color}
                        onChangeText={setColor}
                        onFocus={() => setFocused("color")}
                        onBlur={() => setFocused(null)}
                        autoCapitalize="words"
                      />

                      {swatch && (
                        <View
                          style={[
                            styles.inputSwatch,
                            { backgroundColor: swatch },
                          ]}
                        />
                      )}
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.divider} />

              <Text style={styles.sectionLabel}>Pricing & stock</Text>

              <View style={styles.row}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Selling price (Rs.)</Text>
                  <View style={wrapStyle("price")}>
                    <Text style={styles.inputPrefix}>Rs.</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. 2500"
                      placeholderTextColor={colors.textMuted}
                      selectionColor={colors.primary}
                      value={price}
                      onChangeText={setPrice}
                      onFocus={() => setFocused("price")}
                      onBlur={() => setFocused(null)}
                      keyboardType="decimal-pad"
                    />
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Opening quantity</Text>
                  <View style={wrapStyle("quantity")}>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. 20"
                      placeholderTextColor={colors.textMuted}
                      selectionColor={colors.primary}
                      value={quantity}
                      onChangeText={setQuantity}
                      onFocus={() => setFocused("quantity")}
                      onBlur={() => setFocused(null)}
                      keyboardType="number-pad"
                    />
                  </View>
                </View>
              </View>

              <View style={styles.divider} />

              <Text style={styles.previewLabel}>
                How it will look in your list
              </Text>

              <View style={styles.preview}>
                <View
                  style={[
                    styles.previewMark,
                    { backgroundColor: `${previewTone}22` },
                  ]}
                >
                  <Shirt size={20} color={previewTone} />
                </View>

                <View style={styles.previewInfo}>
                  <Text style={styles.previewName} numberOfLines={1}>
                    {name.trim() || "Product name"}
                  </Text>

                  <Text style={styles.previewMeta} numberOfLines={1}>
                    {category} {"  ·  "} Size {size.trim() || "-"} {"  ·  "}
                    {color.trim() || "Color"}
                  </Text>
                </View>

                <Text style={styles.previewPrice}>{previewPrice}</Text>
              </View>

              {error !== "" && (
                <View style={styles.error}>
                  <AlertTriangle size={16} color={colors.danger} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <View style={styles.divider} />

              <View style={styles.actions}>
                <Pressable onPress={onClose} style={styles.cancelButton}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>

                <Pressable
                  onPress={handleSave}
                  style={styles.saveButton}
                  accessibilityRole="button"
                >
                  <PackagePlus size={16} color={colors.textOnDark} />
                  <Text style={styles.saveText}>Save product</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
