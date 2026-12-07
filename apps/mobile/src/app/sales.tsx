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
  ArrowRight,
  X,
  CreditCard,
  ClipboardList,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useInventory } from "../context/InventoryContext";
import { useSales } from "../context/SalesContext";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

import type { SaleCartItem } from "../types/sale";

const formatPrice = (amount: number) => `Rs. ${amount.toLocaleString("en-PK")}`;

const cartKey = (productId: number, variantId: number) =>
  `${productId}-${variantId}`;

const INDIGO = "#5B4BC4";
const INDIGO_DARK = "#40338F";
const LAVENDER = "#CDBBF5";
const LAVENDER_SOFT = "#F1ECFC";
const INK = "#28243B";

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

export default function SalesScreen() {
  const { width } = useWindowDimensions();

  // Keep the server render and first browser render consistent.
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
        return INDIGO;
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

  function completeSale() {
    if (cart.length === 0) return;

    const result = recordSale(cart);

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

        {!isWide && <Sidebar activePage="Sales" isWide={isWide} />}

        {/* Sales workspace heading */}
        <View style={styles.pageIntro}>
          <View style={styles.introCopy}>
            <View style={styles.introEyebrow}>
              <View style={styles.introEyebrowDot} />
              <Text style={styles.introEyebrowText}>SALES COUNTER</Text>
            </View>

            <Text style={styles.pageTitle}>Create a new sale</Text>
            <Text style={styles.pageDescription}>
              Follow the steps below to add products and check out your order.
            </Text>
          </View>

          <View style={styles.orderStatus}>
            <View
              style={[
                styles.statusDot,
                lastInvoice && styles.statusDotComplete,
              ]}
            />
            <Text style={styles.orderStatusText}>
              {lastInvoice ? "COMPLETED" : "NEW ORDER"}
            </Text>
          </View>
        </View>

        {/* Three clear checkout steps */}
        <View style={styles.stepsCard}>
          <StepItem
            number="01"
            label="Select products"
            active={currentStep === 1}
            complete={currentStep > 1}
            styles={styles}
          />

          <View style={styles.stepConnector} />

          <StepItem
            number="02"
            label="Review basket"
            active={currentStep === 2}
            complete={currentStep === 3}
            styles={styles}
          />

          <View style={styles.stepConnector} />

          <StepItem
            number="03"
            label="Complete sale"
            active={currentStep === 3}
            complete={false}
            styles={styles}
          />
        </View>

        {/* Main workspace */}
        <View style={styles.workspace}>
          {/* Product selection */}
          <View style={styles.catalogue}>
            <View style={styles.sectionHeading}>
              <View style={styles.sectionHeadingIcon}>
                <Package size={19} color={INDIGO} />
              </View>

              <View style={styles.sectionHeadingCopy}>
                <Text style={styles.stepLabel}>STEP 01</Text>
                <Text style={styles.sectionTitle}>Select products</Text>
                <Text style={styles.sectionDescription}>
                  Search for a garment, then choose its size and colour.
                </Text>
              </View>

              <View style={styles.countBadge}>
                <Text style={styles.countNumber}>
                  {filteredProducts.length}
                </Text>
                <Text style={styles.countLabel}>FOUND</Text>
              </View>
            </View>

            {/* Search */}
            <View style={styles.searchBox}>
              <Search size={19} color={colors.textMuted} />

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search product, size or colour..."
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />

              {search.length > 0 && (
                <Pressable onPress={() => setSearch("")} hitSlop={8}>
                  <X size={17} color={colors.textMuted} />
                </Pressable>
              )}
            </View>

            <View style={styles.catalogueInfo}>
              <Text style={styles.catalogueInfoText}>
                {search
                  ? `SEARCH RESULTS (${filteredProducts.length})`
                  : "AVAILABLE PRODUCTS"}
              </Text>
              <Text style={styles.catalogueInfoHint}>
                Tap an option to add it
              </Text>
            </View>

            {filteredProducts.length === 0 ? (
              <View style={styles.emptyProducts}>
                <View style={styles.emptyIcon}>
                  <Shirt size={27} color={INDIGO} />
                </View>
                <Text style={styles.emptyTitle}>No products found</Text>
                <Text style={styles.emptyDescription}>
                  Try another product name, size, or colour.
                </Text>
                {!!search && (
                  <Pressable
                    onPress={() => setSearch("")}
                    style={styles.clearSearchButton}
                  >
                    <Text style={styles.clearSearchText}>Clear search</Text>
                  </Pressable>
                )}
              </View>
            ) : (
              <View style={styles.productList}>
                {filteredProducts.map((product) => {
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
                      <View style={styles.productHeader}>
                        <View
                          style={[
                            styles.productIcon,
                            { backgroundColor: `${tone}18` },
                          ]}
                        >
                          <Shirt size={22} color={tone} />
                        </View>

                        <View style={styles.productIdentity}>
                          <View style={styles.productNameRow}>
                            <Text style={styles.productName}>
                              {product.name}
                            </Text>
                            {productCartQuantity > 0 && (
                              <View style={styles.selectedBadge}>
                                <CheckCircle2 size={11} color={INDIGO} />
                                <Text style={styles.selectedBadgeText}>
                                  {productCartQuantity} added
                                </Text>
                              </View>
                            )}
                          </View>

                          <Text style={styles.productCategory}>
                            {product.category}
                          </Text>
                        </View>

                        <View style={styles.productPriceBlock}>
                          <Text style={styles.priceCaption}>UNIT PRICE</Text>
                          <Text style={styles.productPrice}>
                            {formatPrice(product.price)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.variantHeading}>
                        <Text style={styles.variantHeadingText}>
                          CHOOSE SIZE & COLOUR
                        </Text>
                        <Text style={styles.variantHeadingHint}>
                          {availableUnits} available
                        </Text>
                      </View>

                      {product.variants.length === 0 ? (
                        <Text style={styles.noVariants}>
                          No variants available for this product.
                        </Text>
                      ) : (
                        <View style={styles.variantList}>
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
                                  !!inCart && styles.variantSelected,
                                  unavailable && styles.variantUnavailable,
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

                                <View style={styles.variantInfo}>
                                  <Text style={styles.variantSize}>
                                    Size {variant.size}
                                  </Text>
                                  <Text style={styles.variantColor}>
                                    {variant.color}
                                  </Text>
                                </View>

                                <View style={styles.variantAction}>
                                  {inCart ? (
                                    <Text style={styles.variantQuantity}>
                                      {inCart.quantity}
                                    </Text>
                                  ) : (
                                    <Plus size={15} color={INDIGO} />
                                  )}
                                </View>
                              </Pressable>
                            );
                          })}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* Basket and checkout */}
          <View style={styles.checkoutColumn}>
            <View style={styles.sectionHeading}>
              <View style={styles.sectionHeadingIcon}>
                <ShoppingCart size={19} color={INDIGO} />
              </View>

              <View style={styles.sectionHeadingCopy}>
                <Text style={styles.stepLabel}>STEP 02</Text>
                <Text style={styles.sectionTitle}>Review basket</Text>
                <Text style={styles.sectionDescription}>
                  Check quantities and order total before payment.
                </Text>
              </View>
            </View>

            <View style={styles.checkoutCard}>
              <View style={styles.basketHeader}>
                <View>
                  <Text style={styles.basketTitle}>Your order</Text>
                  <Text style={styles.basketSubtitle}>
                    {cartDetails.length}{" "}
                    {cartDetails.length === 1 ? "selection" : "selections"}
                  </Text>
                </View>

                <View style={styles.basketIcon}>
                  <ShoppingCart size={19} color={INDIGO} />
                  <View style={styles.basketIconCount}>
                    <Text style={styles.basketIconCountText}>{totalItems}</Text>
                  </View>
                </View>
              </View>

              {cartDetails.length === 0 ? (
                <View style={styles.emptyCart}>
                  <View style={styles.emptyCartIcon}>
                    <ClipboardList size={25} color={INDIGO} />
                  </View>
                  <Text style={styles.emptyCartTitle}>
                    Your basket is empty
                  </Text>
                  <Text style={styles.emptyCartDescription}>
                    Start by selecting a product and tapping one of its size and
                    colour options.
                  </Text>
                  <View style={styles.emptyCartHint}>
                    <ArrowRight size={13} color={INDIGO} />
                    <Text style={styles.emptyCartHintText}>
                      Your selections will appear here
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.cartItems}>
                  {cartDetails.map((item) => (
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

                          <View style={styles.cartItemInfo}>
                            <Text style={styles.cartProductName}>
                              {item.productName}
                            </Text>
                            <Text style={styles.cartVariant}>
                              Size {item.size} · {item.color}
                            </Text>
                            <Text style={styles.cartUnitPrice}>
                              {formatPrice(item.unitPrice)} each
                            </Text>
                          </View>
                        </View>

                        <Text style={styles.cartSubtotal}>
                          {formatPrice(item.subtotal)}
                        </Text>
                      </View>

                      <View style={styles.cartItemBottom}>
                        <View style={styles.quantityControls}>
                          <Pressable
                            onPress={() =>
                              changeQuantity(item.productId, item.variantId, -1)
                            }
                            style={styles.quantityButton}
                          >
                            <Minus size={13} color={colors.text} />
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
                            <Plus size={13} color={colors.text} />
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

              <View style={styles.orderSummary}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Total pieces</Text>
                  <Text style={styles.summaryValue}>{totalItems}</Text>
                </View>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Selected options</Text>
                  <Text style={styles.summaryValue}>{cartDetails.length}</Text>
                </View>
              </View>

              {/* Payment */}
              <View style={styles.paymentBlock}>
                <View style={styles.paymentHeader}>
                  <View>
                    <Text style={styles.paymentEyebrow}>AMOUNT TO COLLECT</Text>
                    <Text style={styles.paymentCaption}>Order total</Text>
                  </View>

                  <View style={styles.paymentIcon}>
                    <CreditCard size={19} color="#FFFFFF" />
                  </View>
                </View>

                <Text
                  style={styles.paymentAmount}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatPrice(cartTotal)}
                </Text>

                <View style={styles.paymentDivider} />

                <View style={styles.paymentFooter}>
                  <Text style={styles.paymentFooterText}>
                    {totalItems} {totalItems === 1 ? "item" : "items"} in order
                  </Text>
                  <Text style={styles.paymentCurrency}>PKR</Text>
                </View>
              </View>

              {/* Complete sale */}
              <View style={styles.completeSection}>
                <Text style={styles.completeStepLabel}>STEP 03</Text>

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
                    <ArrowRight size={18} color={INDIGO_DARK} />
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
                        {
                          color: lastInvoice ? colors.success : colors.danger,
                        },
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
                Stock quantities update automatically after a successful sale.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>INVENTORYPRO</Text>
          <Text style={styles.footerText}>SALES MANAGEMENT</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function StepItem({
  number,
  label,
  active,
  complete,
  styles,
}: {
  number: string;
  label: string;
  active: boolean;
  complete: boolean;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.stepItem}>
      <View
        style={[
          styles.stepNumber,
          active && styles.stepNumberActive,
          complete && styles.stepNumberComplete,
        ]}
      >
        {complete ? (
          <CheckCircle2 size={16} color="#FFFFFF" />
        ) : (
          <Text
            style={[
              styles.stepNumberText,
              active && styles.stepNumberTextActive,
            ]}
          >
            {number}
          </Text>
        )}
      </View>

      <Text
        style={[
          styles.stepText,
          active && styles.stepTextActive,
          complete && styles.stepTextComplete,
        ]}
      >
        {label}
      </Text>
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
      paddingTop: 25,
      paddingBottom: 55,
      paddingHorizontal: isWide ? 42 : 18,
      width: "100%",
      maxWidth: 1480,
      alignSelf: "center",
    },

    // Page introduction
    pageIntro: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 14,
    },
    introCopy: {
      flex: 1,
      minWidth: 220,
    },
    introEyebrow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginBottom: 7,
    },
    introEyebrowDot: {
      width: 7,
      height: 7,
      borderRadius: 5,
      backgroundColor: INDIGO,
    },
    introEyebrowText: {
      color: INDIGO,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.6,
    },
    pageTitle: {
      color: colors.text,
      fontSize: isWide ? 27 : 23,
      fontWeight: "900",
      letterSpacing: -0.8,
    },
    pageDescription: {
      color: colors.textSecondary,
      fontSize: 11,
      lineHeight: 17,
      marginTop: 5,
    },
    orderStatus: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 30,
      backgroundColor: colors.surface,
    },
    statusDot: {
      width: 7,
      height: 7,
      borderRadius: 5,
      backgroundColor: "#A58ADE",
    },
    statusDotComplete: {
      backgroundColor: colors.success,
    },
    orderStatusText: {
      color: colors.textSecondary,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 0.8,
    },

    // Progress steps
    stepsCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      paddingHorizontal: isWide ? 22 : 12,
      paddingVertical: 15,
      gap: isWide ? 15 : 7,
    },
    stepItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      flexShrink: 1,
      minWidth: 0,
    },
    stepNumber: {
      width: 29,
      height: 29,
      borderRadius: 10,
      backgroundColor: colors.background,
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
    stepText: {
      color: colors.textMuted,
      fontSize: isWide ? 10 : 8,
      fontWeight: "700",
      flexShrink: 1,
    },
    stepTextActive: {
      color: INDIGO,
      fontWeight: "900",
    },
    stepTextComplete: {
      color: colors.success,
    },
    stepConnector: {
      flex: 1,
      minWidth: 8,
      height: 1,
      backgroundColor: colors.border,
    },

    // Main layout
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
      width: isWide ? 365 : "100%",
      minWidth: 0,
    },

    // Section headings
    sectionHeading: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      marginBottom: 17,
    },
    sectionHeadingIcon: {
      width: 43,
      height: 43,
      borderRadius: 13,
      backgroundColor: LAVENDER_SOFT,
      alignItems: "center",
      justifyContent: "center",
    },
    sectionHeadingCopy: {
      flex: 1,
      minWidth: 0,
    },
    stepLabel: {
      color: INDIGO,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.4,
      marginBottom: 4,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 19,
      fontWeight: "900",
      letterSpacing: -0.5,
    },
    sectionDescription: {
      color: colors.textSecondary,
      fontSize: 10,
      lineHeight: 15,
      marginTop: 3,
    },
    countBadge: {
      minWidth: 49,
      height: 47,
      borderRadius: 12,
      backgroundColor: LAVENDER_SOFT,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 7,
    },
    countNumber: {
      color: INDIGO_DARK,
      fontSize: 17,
      fontWeight: "900",
    },
    countLabel: {
      color: INDIGO,
      fontSize: 7,
      fontWeight: "900",
      letterSpacing: 0.8,
    },

    // Search and catalogue labels
    searchBox: {
      minHeight: 51,
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      paddingHorizontal: 14,
      borderRadius: 12,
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
    catalogueInfo: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 8,
      marginTop: 21,
      marginBottom: 11,
    },
    catalogueInfoText: {
      color: colors.text,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.2,
    },
    catalogueInfoHint: {
      color: colors.textMuted,
      fontSize: 9,
    },

    // Product cards
    productList: {
      gap: 12,
    },
    productCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      padding: 15,
    },
    productHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
    },
    productIcon: {
      width: 43,
      height: 43,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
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
      fontSize: 13,
      fontWeight: "900",
    },
    selectedBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 6,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: LAVENDER_SOFT,
    },
    selectedBadgeText: {
      color: INDIGO,
      fontSize: 8,
      fontWeight: "800",
    },
    productCategory: {
      color: colors.textMuted,
      fontSize: 9,
      marginTop: 5,
    },
    productPriceBlock: {
      alignItems: "flex-end",
      maxWidth: 125,
    },
    priceCaption: {
      color: colors.textMuted,
      fontSize: 7,
      fontWeight: "900",
      letterSpacing: 0.8,
      marginBottom: 4,
    },
    productPrice: {
      color: INDIGO_DARK,
      fontSize: 11,
      fontWeight: "900",
    },
    variantHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 15,
      marginBottom: 9,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    variantHeadingText: {
      color: colors.textSecondary,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1,
    },
    variantHeadingHint: {
      color: colors.textMuted,
      fontSize: 9,
    },
    variantList: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 7,
    },
    variantOption: {
      width: isWide ? "48%" : "100%",
      flexGrow: 1,
      minWidth: 125,
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      backgroundColor: colors.background,
    },
    variantSelected: {
      backgroundColor: LAVENDER_SOFT,
      borderColor: LAVENDER,
    },
    variantUnavailable: {
      opacity: 0.38,
    },
    variantSwatch: {
      width: 19,
      height: 19,
      borderRadius: 7,
      borderWidth: 1,
      borderColor: colors.border,
    },
    variantInfo: {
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
      backgroundColor: "#FFFFFF",
      alignItems: "center",
      justifyContent: "center",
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

    // Empty states
    emptyProducts: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      paddingVertical: 43,
      paddingHorizontal: 20,
    },
    emptyIcon: {
      width: 58,
      height: 58,
      borderRadius: 18,
      backgroundColor: LAVENDER_SOFT,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 13,
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "900",
    },
    emptyDescription: {
      color: colors.textSecondary,
      fontSize: 10,
      textAlign: "center",
      marginTop: 6,
    },
    clearSearchButton: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      backgroundColor: LAVENDER_SOFT,
      borderRadius: 8,
      marginTop: 15,
    },
    clearSearchText: {
      color: INDIGO,
      fontSize: 10,
      fontWeight: "800",
    },

    // Checkout card
    checkoutCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 17,
      padding: 16,
    },
    basketHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    basketTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "900",
    },
    basketSubtitle: {
      color: colors.textMuted,
      fontSize: 9,
      marginTop: 4,
    },
    basketIcon: {
      width: 39,
      height: 39,
      borderRadius: 12,
      backgroundColor: LAVENDER_SOFT,
      alignItems: "center",
      justifyContent: "center",
    },
    basketIconCount: {
      position: "absolute",
      right: -5,
      top: -5,
      minWidth: 17,
      height: 17,
      paddingHorizontal: 3,
      borderRadius: 9,
      backgroundColor: INDIGO,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.surface,
    },
    basketIconCountText: {
      color: "#FFFFFF",
      fontSize: 8,
      fontWeight: "900",
    },
    emptyCart: {
      alignItems: "center",
      paddingHorizontal: 10,
      paddingVertical: 27,
    },
    emptyCartIcon: {
      width: 56,
      height: 56,
      borderRadius: 18,
      backgroundColor: LAVENDER_SOFT,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
    },
    emptyCartTitle: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "900",
      textAlign: "center",
    },
    emptyCartDescription: {
      color: colors.textMuted,
      fontSize: 10,
      lineHeight: 16,
      textAlign: "center",
      marginTop: 7,
      maxWidth: 255,
    },
    emptyCartHint: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 14,
    },
    emptyCartHintText: {
      color: INDIGO,
      fontSize: 9,
      fontWeight: "800",
    },

    // Cart entries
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
      width: 16,
      height: 16,
      borderRadius: 5,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 2,
    },
    cartItemInfo: {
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
    },
    cartUnitPrice: {
      color: colors.textMuted,
      fontSize: 9,
      marginTop: 4,
    },
    cartSubtotal: {
      color: INDIGO_DARK,
      fontSize: 10,
      fontWeight: "900",
    },
    cartItemBottom: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 10,
      paddingLeft: 25,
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
      width: 25,
      height: 25,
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

    // Order summary
    orderSummary: {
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

    // Payment
    paymentBlock: {
      backgroundColor: INDIGO_DARK,
      borderRadius: 14,
      padding: 16,
      marginTop: 18,
    },
    paymentHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    paymentEyebrow: {
      color: "#DCD2FA",
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.1,
    },
    paymentCaption: {
      color: "#BDB1E9",
      fontSize: 9,
      marginTop: 4,
    },
    paymentIcon: {
      width: 35,
      height: 35,
      borderRadius: 10,
      backgroundColor: "#FFFFFF24",
      alignItems: "center",
      justifyContent: "center",
    },
    paymentAmount: {
      color: "#FFFFFF",
      fontSize: 27,
      fontWeight: "900",
      letterSpacing: -1,
      marginTop: 15,
    },
    paymentDivider: {
      height: 1,
      backgroundColor: "#FFFFFF35",
      marginVertical: 13,
    },
    paymentFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    paymentFooterText: {
      color: "#DCD2FA",
      fontSize: 9,
      fontWeight: "700",
    },
    paymentCurrency: {
      color: "#DCD2FA",
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1,
    },

    // Sale action
    completeSection: {
      marginTop: 18,
    },
    completeStepLabel: {
      color: INDIGO,
      fontSize: 8,
      fontWeight: "900",
      letterSpacing: 1.1,
      marginBottom: 8,
    },
    completeButton: {
      minHeight: 61,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingLeft: 15,
      paddingRight: 9,
      borderRadius: 12,
      backgroundColor: LAVENDER,
    },
    completeButtonDisabled: {
      opacity: 0.42,
    },
    completeButtonPressed: {
      opacity: 0.82,
    },
    completeButtonCopy: {
      flex: 1,
    },
    completeButtonText: {
      color: INDIGO_DARK,
      fontSize: 12,
      fontWeight: "900",
    },
    completeButtonHint: {
      color: "#65558E",
      fontSize: 8,
      marginTop: 4,
    },
    completeButtonIcon: {
      width: 39,
      height: 39,
      borderRadius: 11,
      backgroundColor: "#FFFFFF",
      alignItems: "center",
      justifyContent: "center",
    },

    // Messages and stock note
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
      gap: 8,
      paddingTop: 15,
      borderTopWidth: 1,
      borderTopColor: colors.border,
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
