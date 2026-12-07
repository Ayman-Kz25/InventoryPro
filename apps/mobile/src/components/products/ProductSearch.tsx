import React from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Search, SlidersHorizontal, X } from "lucide-react-native";

import { useAppTheme } from "../../context/ThemeContext";

export type ProductStockFilter =
  | "all"
  | "in-stock"
  | "low-stock"
  | "out-of-stock";

type ProductSearchProps = {
  value: string;
  onChangeText: (value: string) => void;

  categories?: string[];
  sizes?: string[];
  colors?: string[];

  selectedCategory?: string;
  selectedSize?: string;
  selectedColor?: string;
  stockFilter?: ProductStockFilter;

  onCategoryChange?: (value: string) => void;
  onSizeChange?: (value: string) => void;
  onColorChange?: (value: string) => void;
  onStockFilterChange?: (value: ProductStockFilter) => void;
  onClearFilters?: () => void;
};

export default function ProductSearch({
  value,
  onChangeText,
  categories = [],
  sizes = [],
  colors: colorOptions = [],
  selectedCategory = "All",
  selectedSize = "All",
  selectedColor = "All",
  stockFilter = "all",
  onCategoryChange,
  onSizeChange,
  onColorChange,
  onStockFilterChange,
  onClearFilters,
}: ProductSearchProps) {
  const { colors } = useAppTheme();

  const styles = StyleSheet.create({
    container: {
      marginBottom: 12,
    },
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
      marginBottom: 12,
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
    filterHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 12,
    },
    filterHeading: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
    },
    filterTitle: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
    clearButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingVertical: 5,
      paddingHorizontal: 8,
    },
    clearText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "700",
    },
    filterGroup: {
      marginBottom: 11,
    },
    filterLabel: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
      marginBottom: 7,
    },
    chipList: {
      flexDirection: "row",
      gap: 7,
      paddingBottom: 2,
    },
    chip: {
      paddingHorizontal: 13,
      paddingVertical: 8,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    activeChip: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    chipText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "600",
    },
    activeChipText: {
      color: "#FFFFFF",
      fontWeight: "800",
    },
    filtersPanel: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 13,
    },
  });

  const hasFilterOptions =
    categories.length > 0 ||
    sizes.length > 0 ||
    colorOptions.length > 0 ||
    !!onStockFilterChange;

  const hasActiveFilters =
    selectedCategory !== "All" ||
    selectedSize !== "All" ||
    selectedColor !== "All" ||
    stockFilter !== "all";

  const renderFilterGroup = (
    label: string,
    options: string[],
    selected: string,
    onSelect?: (value: string) => void,
  ) => {
    if (!options.length || !onSelect) return null;

    const uniqueOptions = Array.from(new Set(options)).filter(Boolean);

    return (
      <View style={styles.filterGroup}>
        <Text style={styles.filterLabel}>{label}</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipList}
        >
          {["All", ...uniqueOptions].map((option) => {
            const active = selected === option;

            return (
              <Pressable
                key={option}
                onPress={() => onSelect(option)}
                style={[styles.chip, active && styles.activeChip]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text
                  style={[styles.chipText, active && styles.activeChipText]}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const stockOptions: {
    label: string;
    value: ProductStockFilter;
  }[] = [
    { label: "All", value: "all" },
    { label: "In Stock", value: "in-stock" },
    { label: "Low Stock", value: "low-stock" },
    { label: "Out of Stock", value: "out-of-stock" },
  ];

  return (
    <View style={styles.container}>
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

      {hasFilterOptions && (
        <View style={styles.filtersPanel}>
          <View style={styles.filterHeader}>
            <View style={styles.filterHeading}>
              <SlidersHorizontal size={15} color={colors.primary} />
              <Text style={styles.filterTitle}>FILTER PRODUCTS</Text>
            </View>

            {onClearFilters && (
              <Pressable
                onPress={onClearFilters}
                style={styles.clearButton}
                accessibilityRole="button"
              >
                <X size={13} color={colors.primary} />
                <Text style={styles.clearText}>Clear filters</Text>
              </Pressable>
            )}
          </View>

          {renderFilterGroup(
            "CATEGORY",
            categories,
            selectedCategory,
            onCategoryChange,
          )}

          {renderFilterGroup("SIZE", sizes, selectedSize, onSizeChange)}

          {renderFilterGroup(
            "COLOR",
            colorOptions,
            selectedColor,
            onColorChange,
          )}

          {onStockFilterChange && (
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>STOCK STATUS</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipList}
              >
                {stockOptions.map((option) => {
                  const active = stockFilter === option.value;

                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => onStockFilterChange(option.value)}
                      style={[styles.chip, active && styles.activeChip]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.activeChipText,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {hasActiveFilters && (
            <Text
              style={{
                color: colors.textMuted,
                fontSize: 10,
                marginTop: 2,
              }}
            >
              Filters are currently applied
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
