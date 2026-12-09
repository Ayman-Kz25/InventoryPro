import React, { useEffect, useMemo, useState } from "react";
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
  Shirt,
  ArrowUpRight,
  X,
  CreditCard,
  ShoppingBag,
  Sparkles,
  ScanLine,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useInventory } from "../context/InventoryContext";
import { useSales } from "../context/SalesContext";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

import type { SaleCartItem } from "../types/sale";

const INDIGO = "#5141A5";
const DEEP = "#292044";
const PURPLE = "#8873D5";
const LILAC = "#E9E1FF";
const PALE = "#F6F3FF";
const INK = "#29243A";
const MUTED = "#89849A";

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
  green: "#4F9B72",
  brown: "#936B4B",
  orange: "#E58B3D",
};

const formatPrice = (amount: number) => `Rs. ${amount.toLocaleString("en-PK")}`;

const cartKey = (productId: number, variantId: number) =>
  `${productId}-${variantId}`;

export default function SalesScreen() {
  const { width } = useWindowDimensions();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const isWide = hasMounted && width >= 950;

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

  const cartDetails = useMemo(
    () =>
      cart.flatMap((cartItem) => {
        const product = products.find((item) => item.id === cartItem.productId);

        const variant = product?.variants.find(
          (item) => item.id === cartItem.variantId,
        );

        if (!product || !variant) return [];

        return [
          {
            ...cartItem,
            productName: product.name,
            size: variant.size,
            color: variant.color,
            unitPrice: product.price,
            available: variant.quantity,
            subtotal: product.price * cartItem.quantity,
          },
        ];
      }),
    [cart, products],
  );

  const cartTotal = cartDetails.reduce(
    (total, item) => total + item.subtotal,
    0,
  );

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const currentStep = lastInvoice ? 3 : cart.length > 0 ? 2 : 1;

  function categoryTone(category: string) {
    switch (String(category).trim().toLowerCase()) {
      case "newborn":
        return colors.accentDark;
      case "boys":
        return colors.primary;
      case "girls":
        return colors.warning;
      default:
        return PURPLE;
    }
  }

  function swatchColor(name: string) {
    return SWATCHES[String(name).trim().toLowerCase()] ?? colors.textMuted;
  }

  function addToCart(productId: number, variantId: number) {
    const product = products.find((item) => item.id === productId);
    const variant = product?.variants.find((item) => item.id === variantId);

    if (!product || !variant || variant.quantity <= 0) return;

    setMessage("");
    setLastInvoice("");

    setCart((previous) => {
      const existing = previous.find(
        (item) => item.productId === productId && item.variantId === variantId,
      );

      if (existing) {
        if (existing.quantity >= variant.quantity) return previous;

        return previous.map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...previous, { productId, variantId, quantity: 1 }];
    });
  }

  function changeQuantity(
    productId: number,
    variantId: number,
    adjustment: number,
  ) {
    setMessage("");
    setLastInvoice("");

    setCart((previous) =>
      previous
        .map((item) => {
          if (item.productId !== productId || item.variantId !== variantId) {
            return item;
          }

          const product = products.find((entry) => entry.id === productId);
          const variant = product?.variants.find(
            (entry) => entry.id === variantId,
          );

          const nextQuantity = item.quantity + adjustment;

          if (nextQuantity <= 0) return null;
          if (!variant || nextQuantity > variant.quantity) return item;

          return { ...item, quantity: nextQuantity };
        })
        .filter((item): item is SaleCartItem => item !== null),
    );
  }

  function removeFromCart(productId: number, variantId: number) {
    setCart((previous) =>
      previous.filter(
        (item) => item.productId !== productId || item.variantId !== variantId,
      ),
    );

    setMessage("");
    setLastInvoice("");
  }

  async function completeSale() {
    if (cart.length === 0) return;

    const result = await recordSale(cart);

    if (!result.success) {
      setMessage(result.error);
      setLastInvoice("");
      return;
    }

    setLastInvoice(result.sale.invoiceNumber);
    setMessage("Sale completed successfully. Inventory has been updated.");
    setCart([]);
  }

  const styles = createStyles(colors, isWide);

  return (
    <View style={styles.app}>
      {isWide && <Sidebar activePage="Sales" isWide={isWide} />}

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Sales"
          subtitle="Create a sale, manage your basket, and complete checkout."
        />

        {!isWide && <Sidebar activePage="Sales" isWide={false} />}

        {/* Transaction hero */}
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={styles.heroEyebrow}>
              <View style={styles.liveDot} />
              <Text style={styles.heroEyebrowText}>
                INVENTORYPRO / POINT OF SALE
              </Text>
            </View>

            <View style={styles.heroBadge}>
              <ScanLine size={13} color="#E5DFFF" />
              <Text style={styles.heroBadgeText}>
                {lastInvoice ? "ORDER COMPLETE" : "NEW TRANSACTION"}
              </Text>
            </View>
          </View>

          <View style={styles.heroMain}>
            <View style={styles.heroCopy}>
              <Text style={styles.heroKicker}>THE SALES STUDIO</Text>
              <Text style={styles.heroTitle}>
                {lastInvoice ? "Sale completed." : "Make it a sale."}
              </Text>
              <Text style={styles.heroDescription}>
                Build your customer's order, one garment at a time.
              </Text>
            </View>

            <View style={styles.heroGraphic}>
              <View style={styles.graphicCircleLarge} />
              <View style={styles.graphicCircleSmall} />
              <ShoppingBag size={43} color="#FFFFFF" strokeWidth={1.25} />
              <Text style={styles.graphicNumber}>01</Text>
            </View>
          </View>

          <View style={styles.heroBottom}>
            <Text style={styles.heroBottomLabel}>CURRENT ORDER</Text>
            <View style={styles.heroBottomRight}>
              <Text style={styles.heroBottomValue}>
                {totalItems.toString().padStart(2, "0")}
              </Text>
              <Text style={styles.heroBottomUnit}>PIECES</Text>
              <View style={styles.heroBottomDivider} />
              <Text style={styles.heroBottomValue}>
                {formatPrice(cartTotal)}
              </Text>
            </View>
          </View>
        </View>

        {/* Step navigation */}
        <View style={styles.stepBar}>
          {[
            { number: "01", label: "Select garments" },
            { number: "02", label: "Review basket" },
            { number: "03", label: "Complete sale" },
          ].map((step, index) => {
            const active = currentStep === index + 1;
            const complete = currentStep > index + 1;

            return (
              <View key={step.number} style={styles.stepItem}>
                <View
                  style={[
                    styles.stepNumber,
                    active && styles.stepNumberActive,
                    complete && styles.stepNumberComplete,
                  ]}
                >
                  {complete ? (
                    <CheckCircle2 size={15} color="#FFFFFF" />
                  ) : (
                    <Text
                      style={[
                        styles.stepNumberText,
                        active && styles.stepNumberTextActive,
                      ]}
                    >
                      {step.number}
                    </Text>
                  )}
                </View>

                <Text
                  style={[
                    styles.stepLabel,
                    active && styles.stepLabelActive,
                    complete && styles.stepLabelComplete,
                  ]}
                >
                  {step.label}
                </Text>

                {index !== 2 && <View style={styles.stepConnector} />}
              </View>
            );
          })}
        </View>

        {/* Main workspace */}
        <View style={styles.workspace}>
          {/* Catalogue */}
          <View style={styles.catalogue}>
            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.sectionOverline}>01 / THE COLLECTION</Text>
                <Text style={styles.sectionTitle}>Choose your pieces</Text>
                <Text style={styles.sectionDescription}>
                  Find a garment, then select its size and colour.
                </Text>
              </View>

              <View style={styles.catalogueCount}>
                <Text style={styles.catalogueCountNumber}>
                  {filteredProducts.length.toString().padStart(2, "0")}
                </Text>
                <Text style={styles.catalogueCountLabel}>ITEMS</Text>
              </View>
            </View>

            <View style={styles.searchBox}>
              <Search size={18} color={PURPLE} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search garments, sizes, colours..."
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
              {!!search && (
                <Pressable
                  onPress={() => setSearch("")}
                  hitSlop={10}
                  style={styles.searchClear}
                >
                  <X size={16} color={colors.textMuted} />
                </Pressable>
              )}
            </View>

            <View style={styles.catalogueToolbar}>
              <Text style={styles.catalogueToolbarTitle}>
                {search ? "MATCHING RESULTS" : "IN YOUR INVENTORY"}
              </Text>
              <Text style={styles.catalogueToolbarHint}>
                Tap a variant to add
              </Text>
            </View>

            {filteredProducts.length === 0 ? (
              <View style={styles.emptyProducts}>
                <View style={styles.emptyIllustration}>
                  <Shirt size={32} color={PURPLE} strokeWidth={1.3} />
                </View>
                <Text style={styles.emptyTitle}>Nothing on this rack.</Text>
                <Text style={styles.emptyDescription}>
                  Try another product name, size, or colour.
                </Text>
                {!!search && (
                  <Pressable
                    onPress={() => setSearch("")}
                    style={styles.clearSearchButton}
                  >
                    <Text style={styles.clearSearchText}>Reset search</Text>
                  </Pressable>
                )}
              </View>
            ) : (
              <View style={styles.productList}>
                {filteredProducts.map((product, index) => {
                  const tone = categoryTone(product.category);

                  const availableUnits = product.variants.reduce(
                    (sum, variant) => sum + variant.quantity,
                    0,
                  );

                  const productCartQuantity = cart
                    .filter((item) => item.productId === product.id)
                    .reduce((sum, item) => sum + item.quantity, 0);

                  return (
                    <View key={product.id} style={styles.productCard}>
                      <View
                        style={[
                          styles.productAccent,
                          { backgroundColor: tone },
                        ]}
                      />

                      <View style={styles.productCardContent}>
                        <View style={styles.productTop}>
                          <View
                            style={[
                              styles.productIndex,
                              { backgroundColor: `${tone}16` },
                            ]}
                          >
                            <Text
                              style={[styles.productIndexText, { color: tone }]}
                            >
                              {(index + 1).toString().padStart(2, "0")}
                            </Text>
                          </View>

                          <View style={styles.productIdentity}>
                            <View style={styles.productNameRow}>
                              <Text style={styles.productName}>
                                {product.name}
                              </Text>
                              {productCartQuantity > 0 && (
                                <View style={styles.addedBadge}>
                                  <CheckCircle2 size={11} color={INDIGO} />
                                  <Text style={styles.addedBadgeText}>
                                    {productCartQuantity} in order
                                  </Text>
                                </View>
                              )}
                            </View>
                            <Text style={styles.productCategory}>
                              {product.category}
                            </Text>
                          </View>

                          <View style={styles.productPrice}>
                            <Text style={styles.productPriceLabel}>PRICE</Text>
                            <Text style={styles.productPriceValue}>
                              {formatPrice(product.price)}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.variantHeading}>
                          <Text style={styles.variantHeadingLabel}>
                            AVAILABLE VARIANTS
                          </Text>
                          <Text style={styles.variantStock}>
                            {availableUnits} in stock
                          </Text>
                        </View>

                        {product.variants.length === 0 ? (
                          <Text style={styles.noVariants}>
                            No variants available for this product.
                          </Text>
                        ) : (
                          <View style={styles.variantGrid}>
                            {product.variants.map((variant) => {
                              const inCart = cart.find(
                                (item) =>
                                  item.productId === product.id &&
                                  item.variantId === variant.id,
                              );

                              const unavailable =
                                variant.quantity <= 0 ||
                                (inCart?.quantity ?? 0) >= variant.quantity;

                              return (
                                <Pressable
                                  key={cartKey(product.id, variant.id)}
                                  disabled={unavailable}
                                  onPress={() =>
                                    addToCart(product.id, variant.id)
                                  }
                                  style={[
                                    styles.variantOption,
                                    !!inCart && styles.variantOptionSelected,
                                    unavailable && styles.variantOptionDisabled,
                                  ]}
                                >
                                  <View
                                    style={[
                                      styles.variantSwatch,
                                      {
                                        backgroundColor: swatchColor(
                                          variant.color,
                                        ),
                                      },
                                    ]}
                                  />
                                  <View style={styles.variantCopy}>
                                    <Text style={styles.variantSize}>
                                      {variant.size}
                                    </Text>
                                    <Text style={styles.variantColor}>
                                      {variant.color}
                                    </Text>
                                  </View>
                                  <View
                                    style={[
                                      styles.variantAction,
                                      !!inCart && styles.variantActionSelected,
                                    ]}
                                  >
                                    {inCart ? (
                                      <Text style={styles.variantQuantity}>
                                        {inCart.quantity}
                                      </Text>
                                    ) : (
                                      <Plus size={14} color={INDIGO} />
                                    )}
                                  </View>
                                </Pressable>
                              );
                            })}
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* Checkout */}
          <View style={styles.checkoutColumn}>
            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.sectionOverline}>02 / YOUR ORDER</Text>
                <Text style={styles.sectionTitle}>The basket</Text>
                <Text style={styles.sectionDescription}>
                  Your selected garments, ready for checkout.
                </Text>
              </View>

              <View style={styles.basketCount}>
                <ShoppingCart size={16} color={INDIGO} />
                <Text style={styles.basketCountText}>{totalItems}</Text>
              </View>
            </View>

            <View style={styles.checkoutCard}>
              <View style={styles.checkoutCardTop}>
                <View>
                  <Text style={styles.checkoutCardOverline}>ORDER DETAILS</Text>
                  <Text style={styles.checkoutCardTitle}>Your selection</Text>
                </View>
                <View style={styles.checkoutCardIcon}>
                  <ShoppingBag size={20} color={INDIGO} />
                </View>
              </View>

              <View style={styles.checkoutMeta}>
                <Text style={styles.checkoutMetaLabel}>SELECTED VARIANTS</Text>
                <Text style={styles.checkoutMetaValue}>
                  {cartDetails.length.toString().padStart(2, "0")}
                </Text>
              </View>

              {cartDetails.length === 0 ? (
                <View style={styles.emptyCart}>
                  <View style={styles.emptyCartGraphic}>
                    <ShoppingCart size={27} color={PURPLE} strokeWidth={1.3} />
                  </View>
                  <Text style={styles.emptyCartTitle}>A fresh start.</Text>
                  <Text style={styles.emptyCartDescription}>
                    Your basket is waiting. Add a garment from the collection to
                    begin.
                  </Text>
                  <View style={styles.emptyCartHint}>
                    <ArrowUpRight size={14} color={PURPLE} />
                    <Text style={styles.emptyCartHintText}>
                      Pick a size to get started
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.cartItems}>
                  {cartDetails.map((item, index) => (
                    <View
                      key={cartKey(item.productId, item.variantId)}
                      style={styles.cartItem}
                    >
                      <View style={styles.cartItemTop}>
                        <View style={styles.cartItemIdentity}>
                          <View
                            style={[
                              styles.cartItemSwatch,
                              { backgroundColor: swatchColor(item.color) },
                            ]}
                          />
                          <View style={styles.cartItemCopy}>
                            <Text style={styles.cartProductName}>
                              {item.productName}
                            </Text>
                            <Text style={styles.cartVariant}>
                              Size {item.size} · {item.color}
                            </Text>
                            <Text style={styles.cartUnitPrice}>
                              {formatPrice(item.unitPrice)} per piece
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.cartSubtotal}>
                          {formatPrice(item.subtotal)}
                        </Text>
                      </View>

                      <View style={styles.cartItemControls}>
                        <View style={styles.quantityControls}>
                          <Pressable
                            onPress={() =>
                              changeQuantity(item.productId, item.variantId, -1)
                            }
                            style={styles.quantityButton}
                          >
                            <Minus size={13} color={INK} />
                          </Pressable>
                          <Text style={styles.quantityValue}>
                            {item.quantity}
                          </Text>
                          <Pressable
                            disabled={item.quantity >= item.available}
                            onPress={() =>
                              changeQuantity(item.productId, item.variantId, 1)
                            }
                            style={[
                              styles.quantityButton,
                              item.quantity >= item.available &&
                                styles.disabledControl,
                            ]}
                          >
                            <Plus size={13} color={INK} />
                          </Pressable>
                        </View>

                        <Pressable
                          onPress={() =>
                            removeFromCart(item.productId, item.variantId)
                          }
                          style={styles.removeButton}
                        >
                          <Trash2 size={13} color={colors.danger} />
                          <Text style={styles.removeText}>Remove</Text>
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.summary}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Total pieces</Text>
                  <Text style={styles.summaryValue}>{totalItems}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Different variants</Text>
                  <Text style={styles.summaryValue}>{cartDetails.length}</Text>
                </View>
              </View>

              {/* Total panel */}
              <View style={styles.totalPanel}>
                <View style={styles.totalPanelTop}>
                  <View>
                    <Text style={styles.totalOverline}>TOTAL TO COLLECT</Text>
                    <Text style={styles.totalCaption}>Order amount</Text>
                  </View>
                  <View style={styles.totalIcon}>
                    <CreditCard size={19} color="#FFFFFF" />
                  </View>
                </View>

                <Text
                  style={styles.totalAmount}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatPrice(cartTotal)}
                </Text>

                <View style={styles.totalRule} />

                <View style={styles.totalFooter}>
                  <Text style={styles.totalFooterText}>
                    {totalItems} {totalItems === 1 ? "piece" : "pieces"} in this
                    order
                  </Text>
                  <Text style={styles.totalCurrency}>PKR</Text>
                </View>
              </View>

              {/* Complete sale */}
              <View style={styles.completeSection}>
                <View style={styles.completeHeading}>
                  <View>
                    <Text style={styles.completeOverline}>03 / FINAL STEP</Text>
                    <Text style={styles.completeTitle}>Ready to close?</Text>
                  </View>
                  <Sparkles size={18} color={PURPLE} />
                </View>

                <Pressable
                  disabled={cart.length === 0}
                  onPress={completeSale}
                  style={({ pressed }) => [
                    styles.completeButton,
                    cart.length === 0 && styles.completeButtonDisabled,
                    pressed && cart.length > 0 && styles.completeButtonPressed,
                  ]}
                >
                  <View style={styles.completeButtonCopy}>
                    <Text style={styles.completeButtonText}>Complete sale</Text>
                    <Text style={styles.completeButtonHint}>
                      Confirm order and update stock
                    </Text>
                  </View>
                  <View style={styles.completeButtonIcon}>
                    <ArrowUpRight size={20} color={DEEP} />
                  </View>
                </Pressable>
              </View>

              {!!message && (
                <View
                  style={[
                    styles.messageBox,
                    lastInvoice ? styles.messageSuccess : styles.messageError,
                  ]}
                >
                  {lastInvoice ? (
                    <CheckCircle2 size={19} color={colors.success} />
                  ) : (
                    <Package size={19} color={colors.danger} />
                  )}
                  <View style={styles.messageContent}>
                    <Text
                      style={[
                        styles.messageText,
                        { color: lastInvoice ? colors.success : colors.danger },
                      ]}
                    >
                      {message}
                    </Text>
                    {!!lastInvoice && (
                      <Text style={styles.invoiceNumber}>
                        Invoice: {lastInvoice}
                      </Text>
                    )}
                  </View>
                </View>
              )}
            </View>

            <View style={styles.stockNote}>
              <CheckCircle2 size={15} color={colors.success} />
              <Text style={styles.stockNoteText}>
                Inventory updates automatically after a successful sale.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerBrandRow}>
            <View style={styles.footerMark}>
              <Shirt size={13} color={PURPLE} />
            </View>
            <Text style={styles.footerBrand}>INVENTORYPRO</Text>
          </View>
          <Text style={styles.footerText}>THE SALES STUDIO · 01</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function createStyles(
  colors: ReturnType<typeof useAppTheme>["colors"],
  isWide: boolean,
) {
  return StyleSheet.create({
    app: {
      flex: 1,
      flexDirection: "row",
      backgroundColor: colors.background,
    },
    main: {
      flex: 1,
      minWidth: 0,
    },
    content: {
      paddingTop: 24,
      paddingBottom: 55,
      paddingHorizontal: isWide ? 34 : 16,
      width: "100%",
      maxWidth: 1550,
      alignSelf: "center",
      gap: 23,
    },

    // Hero
    hero: {
      backgroundColor: DEEP,
      borderRadius: 22,
      padding: isWide ? 27 : 20,
      overflow: "hidden",
    },
    heroTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 10,
    },
    heroEyebrow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    liveDot: {
      width: 7,
      height: 7,
      borderRadius: 5,
      backgroundColor: "#B9A6FF",
    },
    heroEyebrowText: {
      color: "#BFB4E8",
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.5,
    },
    heroBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      borderWidth: 1,
      borderColor: "#FFFFFF30",
      backgroundColor: "#FFFFFF10",
      paddingHorizontal: 11,
      paddingVertical: 8,
      borderRadius: 20,
    },
    heroBadgeText: {
      color: "#E5DFFF",
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 0.8,
    },
    heroMain: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      minHeight: isWide ? 155 : 140,
      gap: 12,
    },
    heroCopy: {
      flex: 1,
      minWidth: 0,
      paddingVertical: 18,
    },
    heroKicker: {
      color: "#B9A6FF",
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 2,
      marginBottom: 9,
    },
    heroTitle: {
      color: "#FFFFFF",
      fontSize: isWide ? 36 : 28,
      fontWeight: "900",
      letterSpacing: -1.4,
      lineHeight: isWide ? 43 : 35,
    },
    heroDescription: {
      color: "#C4BED8",
      fontSize: 11,
      lineHeight: 17,
      marginTop: 8,
    },
    heroGraphic: {
      width: isWide ? 145 : 100,
      height: isWide ? 130 : 105,
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
    },
    graphicCircleLarge: {
      position: "absolute",
      width: isWide ? 116 : 88,
      height: isWide ? 116 : 88,
      borderRadius: 70,
      borderWidth: 1,
      borderColor: "#B9A6FF55",
      backgroundColor: "#FFFFFF0A",
    },
    graphicCircleSmall: {
      position: "absolute",
      width: isWide ? 85 : 65,
      height: isWide ? 85 : 65,
      borderRadius: 50,
      backgroundColor: "#8B75D52B",
    },
    graphicNumber: {
      position: "absolute",
      bottom: 0,
      right: 0,
      color: "#B9A6FF",
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 1,
    },
    heroBottom: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 9,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: "#FFFFFF24",
    },
    heroBottomLabel: {
      color: "#AFA5D1",
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.3,
    },
    heroBottomRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    heroBottomValue: {
      color: "#FFFFFF",
      fontSize: 11,
      fontWeight: "900",
    },
    heroBottomUnit: {
      color: "#AFA5D1",
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 0.8,
    },
    heroBottomDivider: {
      width: 1,
      height: 15,
      backgroundColor: "#FFFFFF45",
      marginHorizontal: 5,
    },

    // Steps
    stepBar: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 5,
      gap: isWide ? 14 : 5,
    },
    stepItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: isWide ? 9 : 6,
      flex: 1,
      minWidth: 0,
    },
    stepNumber: {
      width: 31,
      height: 31,
      borderRadius: 11,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    stepNumberActive: {
      backgroundColor: INDIGO,
      borderColor: INDIGO,
    },
    stepNumberComplete: {
      backgroundColor: "#378A69",
      borderColor: "#378A69",
    },
    stepNumberText: {
      color: colors.textMuted,
      fontSize: 9,
      fontWeight: "900",
    },
    stepNumberTextActive: {
      color: "#FFFFFF",
    },
    stepLabel: {
      color: colors.textMuted,
      fontSize: isWide ? 10 : 8,
      fontWeight: "700",
      flexShrink: 1,
    },
    stepLabelActive: {
      color: INDIGO,
      fontWeight: "900",
    },
    stepLabelComplete: {
      color: colors.success,
    },
    stepConnector: {
      flex: 1,
      minWidth: 5,
      height: 1,
      backgroundColor: colors.border,
      marginLeft: 3,
    },

    // Workspace
    workspace: {
      flexDirection: isWide ? "row" : "column",
      alignItems: "flex-start",
      gap: 27,
    },
    catalogue: {
      flex: 1,
      minWidth: 0,
      width: isWide ? undefined : "100%",
    },
    checkoutColumn: {
      width: isWide ? 370 : "100%",
      minWidth: 0,
    },

    // Section headings
    sectionHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 17,
    },
    sectionOverline: {
      color: PURPLE,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.6,
      marginBottom: 5,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: isWide ? 21 : 19,
      fontWeight: "900",
      letterSpacing: -0.7,
    },
    sectionDescription: {
      color: colors.textSecondary,
      fontSize: 10,
      lineHeight: 16,
      marginTop: 5,
    },
    catalogueCount: {
      width: 54,
      height: 54,
      borderRadius: 16,
      backgroundColor: LILAC,
      alignItems: "center",
      justifyContent: "center",
    },
    catalogueCountNumber: {
      color: DEEP,
      fontSize: 19,
      fontWeight: "900",
    },
    catalogueCountLabel: {
      color: INDIGO,
      fontSize: 7,
      fontWeight: "900",
      letterSpacing: 1,
    },
    basketCount: {
      minWidth: 44,
      height: 42,
      borderRadius: 13,
      paddingHorizontal: 10,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      backgroundColor: LILAC,
    },
    basketCountText: {
      color: DEEP,
      fontSize: 12,
      fontWeight: "900",
    },

    // Search
    searchBox: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      paddingHorizontal: 15,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      minWidth: 0,
      color: colors.text,
      fontSize: 11,
      paddingVertical: 12,
      outlineStyle: "none",
    } as any,
    searchClear: {
      padding: 4,
    },
    catalogueToolbar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      marginTop: 21,
      marginBottom: 11,
    },
    catalogueToolbarTitle: {
      color: colors.textSecondary,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.4,
    },
    catalogueToolbarHint: {
      color: colors.textMuted,
      fontSize: 9,
    },

    // Product cards
    productList: {
      gap: 13,
    },
    productCard: {
      flexDirection: "row",
      borderRadius: 17,
      overflow: "hidden",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    productAccent: {
      width: 4,
    },
    productCardContent: {
      flex: 1,
      minWidth: 0,
      padding: 15,
    },
    productTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    productIndex: {
      width: 39,
      height: 42,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    productIndexText: {
      fontSize: 12,
      fontWeight: "900",
    },
    productIdentity: {
      flex: 1,
      minWidth: 0,
    },
    productNameRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 6,
    },
    productName: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "900",
    },
    productCategory: {
      color: colors.textMuted,
      fontSize: 9,
      marginTop: 5,
      textTransform: "capitalize",
    },
    addedBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 6,
      paddingVertical: 4,
      borderRadius: 6,
      backgroundColor: PALE,
    },
    addedBadgeText: {
      color: INDIGO,
      fontSize: 8,
      fontWeight: "800",
    },
    productPrice: {
      alignItems: "flex-end",
      maxWidth: 125,
    },
    productPriceLabel: {
      color: colors.textMuted,
      fontSize: 7,
      fontWeight: "900",
      letterSpacing: 1,
      marginBottom: 4,
    },
    productPriceValue: {
      color: INDIGO,
      fontSize: 10,
      fontWeight: "900",
    },
    variantHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      paddingTop: 13,
      marginTop: 14,
      marginBottom: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    variantHeadingLabel: {
      color: colors.textSecondary,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.1,
    },
    variantStock: {
      color: colors.textMuted,
      fontSize: 9,
    },
    variantGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    variantOption: {
      width: isWide ? "48%" : "47%",
      flexGrow: 1,
      minWidth: 125,
      minHeight: 51,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 11,
      backgroundColor: colors.background,
    },
    variantOptionSelected: {
      backgroundColor: PALE,
      borderColor: PURPLE,
    },
    variantOptionDisabled: {
      opacity: 0.35,
    },
    variantSwatch: {
      width: 19,
      height: 19,
      borderRadius: 7,
      borderWidth: 1,
      borderColor: colors.border,
    },
    variantCopy: {
      flex: 1,
      minWidth: 0,
    },
    variantSize: {
      color: colors.text,
      fontSize: 10,
      fontWeight: "900",
    },
    variantColor: {
      color: colors.textMuted,
      fontSize: 9,
      marginTop: 3,
      textTransform: "capitalize",
    },
    variantAction: {
      width: 25,
      height: 25,
      borderRadius: 8,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    variantActionSelected: {
      backgroundColor: LILAC,
    },
    variantQuantity: {
      color: INDIGO,
      fontSize: 10,
      fontWeight: "900",
    },
    noVariants: {
      color: colors.textMuted,
      fontSize: 10,
      paddingVertical: 10,
    },

    // Empty catalogue
    emptyProducts: {
      alignItems: "center",
      paddingVertical: 48,
      paddingHorizontal: 20,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    emptyIllustration: {
      width: 67,
      height: 67,
      borderRadius: 22,
      backgroundColor: LILAC,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 15,
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "900",
    },
    emptyDescription: {
      color: colors.textSecondary,
      fontSize: 10,
      textAlign: "center",
      marginTop: 7,
      lineHeight: 16,
    },
    clearSearchButton: {
      paddingHorizontal: 15,
      paddingVertical: 10,
      backgroundColor: PALE,
      borderRadius: 9,
      marginTop: 15,
    },
    clearSearchText: {
      color: INDIGO,
      fontSize: 10,
      fontWeight: "900",
    },

    // Checkout card
    checkoutCard: {
      padding: 17,
      borderRadius: 19,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    checkoutCardTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingBottom: 15,
    },
    checkoutCardOverline: {
      color: PURPLE,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.4,
      marginBottom: 5,
    },
    checkoutCardTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "900",
      letterSpacing: -0.4,
    },
    checkoutCardIcon: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: LILAC,
      alignItems: "center",
      justifyContent: "center",
    },
    checkoutMeta: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 11,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    checkoutMetaLabel: {
      color: colors.textMuted,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1,
    },
    checkoutMetaValue: {
      color: INDIGO,
      fontSize: 11,
      fontWeight: "900",
    },

    // Empty basket
    emptyCart: {
      alignItems: "center",
      paddingHorizontal: 10,
      paddingVertical: 28,
    },
    emptyCartGraphic: {
      width: 61,
      height: 61,
      borderRadius: 20,
      backgroundColor: PALE,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 13,
    },
    emptyCartTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "900",
    },
    emptyCartDescription: {
      color: colors.textMuted,
      fontSize: 10,
      lineHeight: 16,
      textAlign: "center",
      marginTop: 7,
      maxWidth: 250,
    },
    emptyCartHint: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginTop: 14,
    },
    emptyCartHintText: {
      color: INDIGO,
      fontSize: 9,
      fontWeight: "800",
    },

    // Cart items
    cartItems: {
      gap: 0,
    },
    cartItem: {
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    cartItemTop: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 8,
    },
    cartItemIdentity: {
      flex: 1,
      minWidth: 0,
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 9,
    },
    cartItemSwatch: {
      width: 17,
      height: 17,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 2,
    },
    cartItemCopy: {
      flex: 1,
      minWidth: 0,
    },
    cartProductName: {
      color: colors.text,
      fontSize: 10,
      fontWeight: "900",
    },
    cartVariant: {
      color: colors.textSecondary,
      fontSize: 9,
      marginTop: 4,
      textTransform: "capitalize",
    },
    cartUnitPrice: {
      color: colors.textMuted,
      fontSize: 9,
      marginTop: 4,
    },
    cartSubtotal: {
      color: INDIGO,
      fontSize: 10,
      fontWeight: "900",
    },
    cartItemControls: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 11,
      paddingLeft: 26,
    },
    quantityControls: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 3,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    quantityButton: {
      width: 26,
      height: 26,
      borderRadius: 7,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    quantityValue: {
      minWidth: 18,
      color: colors.text,
      textAlign: "center",
      fontSize: 11,
      fontWeight: "900",
    },
    disabledControl: {
      opacity: 0.35,
    },
    removeButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      padding: 5,
    },
    removeText: {
      color: colors.danger,
      fontSize: 9,
      fontWeight: "700",
    },

    // Summary
    summary: {
      gap: 11,
      paddingTop: 15,
      marginTop: 3,
    },
    summaryRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    summaryLabel: {
      color: colors.textSecondary,
      fontSize: 10,
    },
    summaryValue: {
      color: colors.text,
      fontSize: 10,
      fontWeight: "900",
    },

    // Total
    totalPanel: {
      padding: 17,
      marginTop: 18,
      borderRadius: 16,
      backgroundColor: DEEP,
      overflow: "hidden",
    },
    totalPanelTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    totalOverline: {
      color: "#C5B8F3",
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.3,
    },
    totalCaption: {
      color: "#AFA5CC",
      fontSize: 9,
      marginTop: 5,
    },
    totalIcon: {
      width: 37,
      height: 37,
      borderRadius: 12,
      backgroundColor: "#FFFFFF20",
      alignItems: "center",
      justifyContent: "center",
    },
    totalAmount: {
      color: "#FFFFFF",
      fontSize: 27,
      fontWeight: "900",
      letterSpacing: -1,
      marginTop: 15,
    },
    totalRule: {
      height: 1,
      backgroundColor: "#FFFFFF30",
      marginVertical: 13,
    },
    totalFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    totalFooterText: {
      color: "#C5B8F3",
      fontSize: 9,
      fontWeight: "700",
    },
    totalCurrency: {
      color: "#C5B8F3",
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1,
    },

    // Complete sale
    completeSection: {
      marginTop: 19,
    },
    completeHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 11,
    },
    completeOverline: {
      color: PURPLE,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.2,
    },
    completeTitle: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "900",
      marginTop: 5,
    },
    completeButton: {
      minHeight: 65,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingLeft: 16,
      paddingRight: 10,
      borderRadius: 14,
      backgroundColor: "#DCCFFF",
    },
    completeButtonDisabled: {
      opacity: 0.42,
    },
    completeButtonPressed: {
      opacity: 0.8,
    },
    completeButtonCopy: {
      flex: 1,
    },
    completeButtonText: {
      color: DEEP,
      fontSize: 13,
      fontWeight: "900",
    },
    completeButtonHint: {
      color: "#65558E",
      fontSize: 8,
      marginTop: 4,
    },
    completeButtonIcon: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: "#FFFFFF",
      alignItems: "center",
      justifyContent: "center",
    },

    // Feedback
    messageBox: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 9,
      padding: 12,
      borderRadius: 10,
      marginTop: 13,
    },
    messageSuccess: {
      backgroundColor: colors.successBackground,
    },
    messageError: {
      backgroundColor: colors.dangerBackground,
    },
    messageContent: {
      flex: 1,
    },
    messageText: {
      fontSize: 10,
      lineHeight: 16,
      fontWeight: "700",
    },
    invoiceNumber: {
      color: colors.success,
      fontSize: 10,
      fontWeight: "900",
      marginTop: 5,
    },
    stockNote: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      paddingHorizontal: 4,
      marginTop: 13,
    },
    stockNoteText: {
      flex: 1,
      color: colors.textMuted,
      fontSize: 9,
      lineHeight: 15,
    },

    // Footer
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
    footerBrandRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    footerMark: {
      width: 25,
      height: 25,
      borderRadius: 8,
      backgroundColor: LILAC,
      alignItems: "center",
      justifyContent: "center",
    },
    footerBrand: {
      color: colors.textSecondary,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.3,
    },
    footerText: {
      color: colors.textMuted,
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 1,
    },
  });
}
