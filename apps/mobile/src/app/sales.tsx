import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Package,
  CheckCircle2,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useInventory } from "../context/InventoryContext";
import { useSales } from "../context/SalesContext";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

import type { SaleCartItem } from "../types/sale";

const formatPrice = (amount: number) => `Rs. ${amount.toLocaleString("en-PK")}`;

export default function SalesScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const { colors } = useAppTheme();
  const { products } = useInventory();
  const { recordSale } = useSales();

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<SaleCartItem[]>([]);
  const [message, setMessage] = useState("");
  const [lastInvoice, setLastInvoice] = useState("");

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return products;

    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.variants.some(
          (variant) =>
            variant.size.toLowerCase().includes(query) ||
            variant.color.toLowerCase().includes(query),
        ),
    );
  }, [products, search]);

  const cartDetails = useMemo(() => {
    return cart
      .map((cartItem) => {
        const product = products.find((item) => item.id === cartItem.productId);

        const variant = product?.variants.find(
          (item) => item.id === cartItem.variantId,
        );

        if (!product || !variant) return null;

        return {
          ...cartItem,
          productName: product.name,
          size: variant.size,
          color: variant.color,
          unitPrice: product.price,
          available: variant.quantity,
          subtotal: product.price * cartItem.quantity,
        };
      })
      .filter((item) => item !== null);
  }, [cart, products]);

  const cartTotal = cartDetails.reduce(
    (total, item) => total + item.subtotal,
    0,
  );

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  function addToCart(productId: number, variantId: number) {
    const product = products.find((item) => item.id === productId);
    const variant = product?.variants.find((item) => item.id === variantId);

    if (!product || !variant || variant.quantity <= 0) return;

    setMessage("");
    setLastInvoice("");

    setCart((previous) => {
      const existing = previous.find((item) => item.variantId === variantId);

      if (existing) {
        if (existing.quantity >= variant.quantity) return previous;

        return previous.map((item) =>
          item.variantId === variantId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...previous, { productId, variantId, quantity: 1 }];
    });
  }

  function changeQuantity(variantId: number, adjustment: number) {
    setMessage("");
    setLastInvoice("");

    setCart((previous) =>
      previous
        .map((item) => {
          if (item.variantId !== variantId) return item;

          const product = products.find(
            (productItem) => productItem.id === item.productId,
          );

          const variant = product?.variants.find(
            (variantItem) => variantItem.id === variantId,
          );

          const nextQuantity = item.quantity + adjustment;

          if (nextQuantity <= 0) return null;
          if (!variant || nextQuantity > variant.quantity) return item;

          return { ...item, quantity: nextQuantity };
        })
        .filter((item): item is SaleCartItem => item !== null),
    );
  }

  function removeFromCart(variantId: number) {
    setCart((previous) =>
      previous.filter((item) => item.variantId !== variantId),
    );
    setMessage("");
    setLastInvoice("");
  }

  function completeSale() {
    const result = recordSale(cart);

    if (!result.success) {
      setMessage(result.error);
      return;
    }

    setLastInvoice(result.sale.invoiceNumber);
    setMessage("Sale completed successfully.");
    setCart([]);
  }

  const styles = StyleSheet.create({
    app: {
      flex: 1,
      flexDirection: "row",
      backgroundColor: colors.background,
    },
    main: {
      flex: 1,
    },
    content: {
      paddingTop: 28,
      paddingBottom: 56,
      paddingHorizontal: isWide ? 40 : 18,
      width: "100%",
      maxWidth: 1500,
      alignSelf: "center",
    },
    sectionHeading: {
      marginTop: 25,
      marginBottom: 14,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 21,
      fontWeight: "800",
      letterSpacing: -0.6,
    },
    sectionSubtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 5,
    },
    layout: {
      flexDirection: isWide ? "row" : "column",
      alignItems: "flex-start",
      gap: 20,
    },
    productColumn: {
      flex: 1,
      width: isWide ? undefined : "100%",
      minWidth: 0,
    },
    cartColumn: {
      width: isWide ? 370 : "100%",
    },
    panel: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 18,
      padding: 18,
    },
    searchBox: {
      minHeight: 46,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 13,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      marginBottom: 16,
    },
    searchInput: {
      flex: 1,
      color: colors.text,
      fontSize: 13,
      outlineStyle: "none",
    } as any,
    productCard: {
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    productTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 10,
    },
    productName: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
      fontWeight: "800",
    },
    category: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 4,
    },
    price: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "800",
    },
    variantList: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 13,
    },
    variantButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 9,
      backgroundColor: colors.accentBackground,
      borderWidth: 1,
      borderColor: colors.accent,
    },
    disabledVariant: {
      opacity: 0.45,
    },
    variantText: {
      color: colors.text,
      fontSize: 11,
      fontWeight: "600",
    },
    variantStock: {
      color: colors.textSecondary,
      fontSize: 10,
    },
    cartHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 17,
    },
    cartTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "800",
    },
    countBadge: {
      backgroundColor: colors.accentBackground,
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    countText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "800",
    },
    emptyCart: {
      alignItems: "center",
      paddingVertical: 35,
    },
    emptyCartText: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 12,
      textAlign: "center",
    },
    cartItem: {
      paddingVertical: 13,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    cartItemTop: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 8,
    },
    cartProduct: {
      flex: 1,
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
    cartVariant: {
      color: colors.textSecondary,
      fontSize: 11,
      marginTop: 4,
    },
    cartSubtotal: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
    quantityRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 12,
    },
    quantityControls: {
      flexDirection: "row",
      alignItems: "center",
      gap: 13,
    },
    quantityButton: {
      width: 28,
      height: 28,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    quantityText: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
    removeButton: {
      padding: 5,
    },
    totalSection: {
      marginTop: 18,
      paddingTop: 17,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    totalRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    totalLabel: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
    },
    totalValue: {
      color: colors.text,
      fontSize: 21,
      fontWeight: "900",
    },
    checkoutButton: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      backgroundColor: colors.primary,
      borderRadius: 10,
      marginTop: 18,
    },
    checkoutDisabled: {
      opacity: 0.45,
    },
    checkoutText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "800",
    },
    message: {
      color: colors.danger,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 12,
    },
    successMessage: {
      color: colors.success,
    },
    successInvoice: {
      color: colors.success,
      fontSize: 12,
      fontWeight: "800",
      marginTop: 5,
    },
    emptyProducts: {
      alignItems: "center",
      paddingVertical: 35,
    },
    emptyProductsText: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 10,
    },
  });

  return (
    <View style={styles.app}>
      {isWide && <Sidebar activePage="Sales" isWide />}

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Sales"
          subtitle="Create a sale, manage your cart, and update stock automatically"
        />

        {!isWide && <Sidebar activePage="Sales" isWide={false} />}

        <View style={styles.layout}>
          <View style={styles.productColumn}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Select Products</Text>
              <Text style={styles.sectionSubtitle}>
                Choose a size and color to add it to your cart
              </Text>
            </View>

            <View style={styles.panel}>
              <View style={styles.searchBox}>
                <Search size={18} color={colors.textMuted} />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search products, sizes or colors..."
                  placeholderTextColor={colors.textMuted}
                  style={styles.searchInput}
                />
              </View>

              {filteredProducts.length === 0 ? (
                <View style={styles.emptyProducts}>
                  <Package size={28} color={colors.textMuted} />
                  <Text style={styles.emptyProductsText}>
                    No matching products found.
                  </Text>
                </View>
              ) : (
                filteredProducts.map((product) => (
                  <View key={product.id} style={styles.productCard}>
                    <View style={styles.productTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.productName}>{product.name}</Text>
                        <Text style={styles.category}>{product.category}</Text>
                      </View>

                      <Text style={styles.price}>
                        {formatPrice(product.price)}
                      </Text>
                    </View>

                    <View style={styles.variantList}>
                      {product.variants.map((variant) => {
                        const inCart = cart.find(
                          (item) => item.variantId === variant.id,
                        );

                        const isUnavailable =
                          variant.quantity <= 0 ||
                          (inCart?.quantity ?? 0) >= variant.quantity;

                        return (
                          <Pressable
                            key={variant.id}
                            disabled={isUnavailable}
                            onPress={() => addToCart(product.id, variant.id)}
                            style={[
                              styles.variantButton,
                              isUnavailable && styles.disabledVariant,
                            ]}
                          >
                            <Plus size={13} color={colors.primary} />
                            <View>
                              <Text style={styles.variantText}>
                                {variant.size} / {variant.color}
                              </Text>
                              <Text style={styles.variantStock}>
                                {variant.quantity} in stock
                              </Text>
                            </View>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ))
              )}
            </View>
          </View>

          <View style={styles.cartColumn}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Current Sale</Text>
              <Text style={styles.sectionSubtitle}>
                Review items before checkout
              </Text>
            </View>

            <View style={styles.panel}>
              <View style={styles.cartHeader}>
                <Text style={styles.cartTitle}>Shopping Cart</Text>
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>{totalItems} items</Text>
                </View>
              </View>

              {cartDetails.length === 0 ? (
                <View style={styles.emptyCart}>
                  <ShoppingCart size={30} color={colors.textMuted} />
                  <Text style={styles.emptyCartText}>
                    Your cart is empty. Select a product variant to begin.
                  </Text>
                </View>
              ) : (
                cartDetails.map((item) => (
                  <View key={item.variantId} style={styles.cartItem}>
                    <View style={styles.cartItemTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cartProduct}>
                          {item.productName}
                        </Text>
                        <Text style={styles.cartVariant}>
                          {item.size} / {item.color}
                        </Text>
                      </View>

                      <Text style={styles.cartSubtotal}>
                        {formatPrice(item.subtotal)}
                      </Text>
                    </View>

                    <View style={styles.quantityRow}>
                      <View style={styles.quantityControls}>
                        <Pressable
                          onPress={() => changeQuantity(item.variantId, -1)}
                          style={styles.quantityButton}
                        >
                          <Minus size={13} color={colors.text} />
                        </Pressable>

                        <Text style={styles.quantityText}>{item.quantity}</Text>

                        <Pressable
                          disabled={item.quantity >= item.available}
                          onPress={() => changeQuantity(item.variantId, 1)}
                          style={[
                            styles.quantityButton,
                            item.quantity >= item.available &&
                              styles.disabledVariant,
                          ]}
                        >
                          <Plus size={13} color={colors.text} />
                        </Pressable>
                      </View>

                      <Pressable
                        onPress={() => removeFromCart(item.variantId)}
                        style={styles.removeButton}
                      >
                        <Trash2 size={16} color={colors.danger} />
                      </Pressable>
                    </View>
                  </View>
                ))
              )}

              <View style={styles.totalSection}>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total amount</Text>
                  <Text style={styles.totalValue}>
                    {formatPrice(cartTotal)}
                  </Text>
                </View>

                <Pressable
                  disabled={cart.length === 0}
                  onPress={completeSale}
                  style={[
                    styles.checkoutButton,
                    cart.length === 0 && styles.checkoutDisabled,
                  ]}
                >
                  <CheckCircle2 size={18} color="#FFFFFF" />
                  <Text style={styles.checkoutText}>Complete Sale</Text>
                </Pressable>

                {!!message && (
                  <Text
                    style={[
                      styles.message,
                      lastInvoice && styles.successMessage,
                    ]}
                  >
                    {message}
                  </Text>
                )}

                {!!lastInvoice && (
                  <Text style={styles.successInvoice}>
                    Invoice: {lastInvoice}
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
