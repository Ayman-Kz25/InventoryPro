import React from "react";
import { View, TextInput, StyleSheet } from "react-native";
import { Search } from "lucide-react-native";

import { useAppTheme } from "../../context/ThemeContext";

type ProductSearchProps = {
  value: string;
  onChangeText: (value: string) => void;
};

export default function ProductSearch({
  value,
  onChangeText,
}: ProductSearchProps) {
  const { colors } = useAppTheme();

  const styles = StyleSheet.create({
    searchWrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      height: 50,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 999,
      paddingHorizontal: 18,
      backgroundColor: colors.surfaceSecondary,
      marginBottom: 8,
    },
    searchInput: {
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
  });

  return (
    <View style={styles.searchWrap}>
      <Search size={18} color={colors.textMuted} />
      <TextInput
        style={styles.searchInput}
        placeholder="Search by name, category, size or color..."
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}
