import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Modal,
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
  X,
  CreditCard,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useInventory } from "../context/InventoryContext";
import { useSales } from "../context/SalesContext";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import type { SaleCartItem } from "../types/sale";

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

type ThemeColors = ReturnType<typeof useAppTheme>["colors"];

export default function SalesScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 980;
  const { colors } = useAppTheme();
  const { products } = useInventory();
  const { recordSale, bargainingRequests, createBargainingRequest } =
    useSales();

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<SaleCartItem[]>([]);
  const [message, setMessage] = useState("");
  const [lastInvoice, setLastInvoice] = useState("");

  const [selectedBargainingItem, setSelectedBargainingItem] =
    useState<SaleCartItem | null>(null);
  const [requestedPrice, setRequestedPrice] = useState("");
  const [bargainingReason, setBargainingReason] = useState("");
  const [submittingBargaining, setSubmittingBargaining] = useState(false);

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

        const approvedRequest = cartItem.bargainingRequestId
          ? bargainingRequests.find(
              (request) =>
                request._id === cartItem.bargainingRequestId &&
                request.status === "approved" &&
                !request.usedAt &&
                request.productId === cartItem.productId &&
                request.variantId === cartItem.variantId &&
                request.quantity === cartItem.quantity,
            )
          : undefined;

        const unitPrice = approvedRequest?.requestedUnitPrice ?? product.price;

        return [
          {
            ...cartItem,
            productName: product.name,
            size: variant.size,
            color: variant.color,
            unitPrice,
            originalUnitPrice: product.price,
            approvedRequest,
            available: variant.quantity,
            subtotal: unitPrice * cartItem.quantity,
          },
        ];
      }),
    [cart, products, bargainingRequests],
  );

  const cartTotal = cartDetails.reduce(
    (total, item) => total + item.subtotal,
    0,
  );
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const currentStep = lastInvoice ? 3 : cart.length > 0 ? 2 : 1;
  const styles = createStyles(colors, isWide);

  function categoryTone(category: string) {
    switch (String(category).trim().toLowerCase()) {
      case "newborn":
        return colors.accentDark;
      case "boys":
        return colors.primary;
      case "girls":
        return colors.warning;
      default:
        return colors.primaryDark;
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
          if (item.productId !== productId || item.variantId !== variantId)
            return item;
          const product = products.find((entry) => entry.id === productId);
          const variant = product?.variants.find(
            (entry) => entry.id === variantId,
          );
          const nextQuantity = item.quantity + adjustment;
          if (nextQuantity <= 0) return null;
          if (!variant || nextQuantity > variant.quantity) return item;
          return {
            ...item,
            quantity: nextQuantity,
            bargainingRequestId: undefined,
          };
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

  function openBargainingForm(item: SaleCartItem) {
    const product = products.find((entry) => entry.id === item.productId);

    if (!product) return;

    setSelectedBargainingItem(item);
    setRequestedPrice("");
    setBargainingReason("");
  }

  function closeBargainingForm() {
    if (submittingBargaining) return;

    setSelectedBargainingItem(null);
    setRequestedPrice("");
    setBargainingReason("");
  }

  async function submitBargainingRequest() {
    if (!selectedBargainingItem) return;

    const product = products.find(
      (entry) => entry.id === selectedBargainingItem.productId,
    );

    const price = Number(requestedPrice);
    const reason = bargainingReason.trim();

    if (!product) {
      setMessage("Product not found.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0 || price >= product.price) {
      setMessage(`Enter a price below ${formatPrice(product.price)}.`);
      return;
    }

    if (!reason) {
      setMessage("Please enter the customer's bargaining reason.");
      return;
    }

    setSubmittingBargaining(true);

    const result = await createBargainingRequest({
      productId: selectedBargainingItem.productId,
      variantId: selectedBargainingItem.variantId,
      quantity: selectedBargainingItem.quantity,
      requestedUnitPrice: price,
      reason,
    });

    setSubmittingBargaining(false);

    if (!result.success) {
      setMessage(result.error || "Unable to submit the request.");
      return;
    }

    setMessage("Bargaining request submitted for admin approval.");
    closeBargainingForm();
  }

  function applyApprovedPrice(requestId: string) {
    setCart((previous) =>
      previous.map((item) => {
        const request = bargainingRequests.find(
          (entry) => entry._id === requestId,
        );

        if (
          !request ||
          request.status !== "approved" ||
          request.usedAt ||
          request.productId !== item.productId ||
          request.variantId !== item.variantId ||
          request.quantity !== item.quantity
        ) {
          return item;
        }

        return {
          ...item,
          bargainingRequestId: requestId,
        };
      }),
    );

    setMessage("");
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
          subtitle="Create a sale, manage your basket, and complete checkout."
        />
        {!isWide && <Sidebar activePage="Sales" isWide={false} />}

        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <View style={styles.eyebrowRow}>
              <View style={styles.eyebrowDot} />
              <Text style={styles.eyebrow}>THREADSTOCK / POINT OF SALE</Text>
            </View>
            <Text style={styles.heroTitle}>
              {lastInvoice ? "Sale completed" : "Create a new sale"}
            </Text>
            <Text style={styles.heroDescription}>
              Select garment variants, review the order, and complete checkout.
            </Text>
          </View>
          <View style={styles.heroSummary}>
            <Text style={styles.heroSummaryLabel}>CURRENT ORDER</Text>
            <Text style={styles.heroSummaryValue}>
              {formatPrice(cartTotal)}
            </Text>
            <View style={styles.heroSummaryMeta}>
              <ShoppingBag size={14} color="#E9DDF5" />
              <Text style={styles.heroSummaryMetaText}>
                {totalItems} {totalItems === 1 ? "piece" : "pieces"} in basket
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.progressCard}>
          {[
            { number: "01", label: "Select garments" },
            { number: "02", label: "Review basket" },
            { number: "03", label: "Complete sale" },
          ].map((step, index) => {
            const active = currentStep === index + 1;
            const complete = currentStep > index + 1;
            return (
              <View key={step.number} style={styles.progressItem}>
                <View
                  style={[
                    styles.progressNumber,
                    active && styles.progressNumberActive,
                    complete && styles.progressNumberComplete,
                  ]}
                >
                  {complete ? (
                    <CheckCircle2 size={15} color="#FFFFFF" />
                  ) : (
                    <Text
                      style={[
                        styles.progressNumberText,
                        active && styles.progressNumberTextActive,
                      ]}
                    >
                      {step.number}
                    </Text>
                  )}
                </View>
                <Text
                  style={[
                    styles.progressLabel,
                    active && styles.progressLabelActive,
                    complete && styles.progressLabelComplete,
                  ]}
                >
                  {step.label}
                </Text>
                {index !== 2 && <View style={styles.progressLine} />}
              </View>
            );
          })}
        </View>

        <View style={styles.workspace}>
          <View style={styles.catalogue}>
            <View style={styles.sectionHeading}>
              <View style={styles.sectionCopy}>
                <Text style={styles.sectionKicker}>01 / COLLECTION</Text>
                <Text style={styles.sectionTitle}>Choose garments</Text>
                <Text style={styles.sectionDescription}>
                  Select a size and colour to add it to the basket.
                </Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countNumber}>
                  {filteredProducts.length}
                </Text>
                <Text style={styles.countLabel}>PRODUCTS</Text>
              </View>
            </View>

            <View style={styles.searchBox}>
              <Search size={18} color={colors.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search garments, sizes or colours"
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
              {!!search && (
                <Pressable
                  onPress={() => setSearch("")}
                  hitSlop={10}
                  style={styles.clearSearch}
                >
                  <X size={16} color={colors.textMuted} />
                </Pressable>
              )}
            </View>

            <View style={styles.listHeading}>
              <Text style={styles.listHeadingTitle}>
                {search ? "SEARCH RESULTS" : "AVAILABLE PRODUCTS"}
              </Text>
              <Text style={styles.listHeadingHint}>
                Choose a variant to add
              </Text>
            </View>

            {filteredProducts.length === 0 ? (
              <View style={styles.emptyProducts}>
                <View style={styles.emptyIcon}>
                  <Shirt size={27} color={colors.primary} />
                </View>
                <Text style={styles.emptyTitle}>No products found</Text>
                <Text style={styles.emptyDescription}>
                  Try a different product name, size, or colour.
                </Text>
                {!!search && (
                  <Pressable
                    onPress={() => setSearch("")}
                    style={styles.resetButton}
                  >
                    <Text style={styles.resetButtonText}>Clear search</Text>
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
                      <View
                        style={[
                          styles.productTopLine,
                          { backgroundColor: tone },
                        ]}
                      />
                      <View style={styles.productBody}>
                        <View style={styles.productHeader}>
                          <View style={styles.productIdentity}>
                            <Text style={styles.productName}>
                              {product.name}
                            </Text>
                            <Text style={styles.productCategory}>
                              {product.category}
                            </Text>
                          </View>
                          <View style={styles.priceBlock}>
                            <Text style={styles.priceLabel}>UNIT PRICE</Text>
                            <Text style={styles.priceValue}>
                              {formatPrice(product.price)}
                            </Text>
                          </View>
                        </View>
                        <View style={styles.variantHeader}>
                          <Text style={styles.variantHeaderTitle}>
                            VARIANTS
                          </Text>
                          <View style={styles.stockPill}>
                            <Package size={12} color={colors.textSecondary} />
                            <Text style={styles.stockPillText}>
                              {availableUnits} in stock
                            </Text>
                          </View>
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
                                      <Plus size={14} color={colors.primary} />
                                    )}
                                  </View>
                                </Pressable>
                              );
                            })}
                          </View>
                        )}
                        {productCartQuantity > 0 && (
                          <View style={styles.addedNotice}>
                            <CheckCircle2 size={13} color={colors.success} />
                            <Text style={styles.addedNoticeText}>
                              {productCartQuantity}{" "}
                              {productCartQuantity === 1 ? "piece" : "pieces"}{" "}
                              added to this order
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.checkoutColumn}>
            <View style={styles.sectionHeading}>
              <View style={styles.sectionCopy}>
                <Text style={styles.sectionKicker}>02 / CHECKOUT</Text>
                <Text style={styles.sectionTitle}>Your basket</Text>
                <Text style={styles.sectionDescription}>
                  Review quantities and confirm the sale.
                </Text>
              </View>
              <View style={styles.basketBadge}>
                <ShoppingCart size={16} color={colors.primary} />
                <Text style={styles.basketBadgeText}>{totalItems}</Text>
              </View>
            </View>

            <View style={styles.checkoutCard}>
              <View style={styles.checkoutHeader}>
                <View>
                  <Text style={styles.checkoutKicker}>ORDER SUMMARY</Text>
                  <Text style={styles.checkoutTitle}>Selected items</Text>
                </View>
                <View style={styles.checkoutIcon}>
                  <ShoppingBag size={19} color={colors.primary} />
                </View>
              </View>
              <View style={styles.checkoutMeta}>
                <Text style={styles.checkoutMetaLabel}>UNIQUE VARIANTS</Text>
                <Text style={styles.checkoutMetaValue}>
                  {cartDetails.length}
                </Text>
              </View>

              {cartDetails.length === 0 ? (
                <View style={styles.emptyCart}>
                  <View style={styles.emptyCartIcon}>
                    <ShoppingCart size={25} color={colors.primary} />
                  </View>
                  <Text style={styles.emptyCartTitle}>
                    Your basket is empty
                  </Text>
                  <Text style={styles.emptyCartDescription}>
                    Choose a garment variant from the collection to start an
                    order.
                  </Text>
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
                              styles.cartSwatch,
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
                      <View style={styles.cartControls}>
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

                      {(() => {
                        const relatedRequests = bargainingRequests
                          .filter(
                            (request) =>
                              request.productId === item.productId &&
                              request.variantId === item.variantId &&
                              request.quantity === item.quantity,
                          )
                          .sort(
                            (a, b) =>
                              new Date(b.createdAt).getTime() -
                              new Date(a.createdAt).getTime(),
                          );

                        const availableApproval = relatedRequests.find(
                          (request) =>
                            request.status === "approved" && !request.usedAt,
                        );

                        return (
                          <View style={styles.bargainingArea}>
                            {item.approvedRequest ? (
                              <View style={styles.appliedApproval}>
                                <CheckCircle2
                                  size={14}
                                  color={colors.success}
                                />
                                <View style={{ flex: 1 }}>
                                  <Text style={styles.appliedApprovalText}>
                                    Approved price applied:{" "}
                                    {formatPrice(item.unitPrice)}
                                  </Text>
                                  <Text style={styles.appliedApprovalHint}>
                                    Regular price:{" "}
                                    {formatPrice(item.originalUnitPrice)}
                                  </Text>
                                </View>
                                <Pressable
                                  onPress={() =>
                                    setCart((previous) =>
                                      previous.map((entry) =>
                                        entry.productId === item.productId &&
                                        entry.variantId === item.variantId
                                          ? {
                                              ...entry,
                                              bargainingRequestId: undefined,
                                            }
                                          : entry,
                                      ),
                                    )
                                  }
                                >
                                  <Text style={styles.clearApprovalText}>
                                    Remove
                                  </Text>
                                </Pressable>
                              </View>
                            ) : availableApproval ? (
                              <Pressable
                                onPress={() =>
                                  applyApprovedPrice(availableApproval._id)
                                }
                                style={styles.applyApprovalButton}
                              >
                                <CheckCircle2
                                  size={14}
                                  color={colors.success}
                                />
                                <Text style={styles.applyApprovalText}>
                                  Apply approved price:{" "}
                                  {formatPrice(
                                    availableApproval.requestedUnitPrice,
                                  )}
                                </Text>
                              </Pressable>
                            ) : (
                              <Pressable
                                onPress={() =>
                                  openBargainingForm({
                                    productId: item.productId,
                                    variantId: item.variantId,
                                    quantity: item.quantity,
                                  })
                                }
                                style={styles.requestBargainingButton}
                              >
                                <Text style={styles.requestBargainingText}>
                                  Request lower price
                                </Text>
                              </Pressable>
                            )}

                            {relatedRequests.slice(0, 2).map((request) => (
                              <View
                                key={request._id}
                                style={styles.requestStatusRow}
                              >
                                <Text style={styles.requestStatusLabel}>
                                  Bargaining request
                                </Text>
                                <Text
                                  style={[
                                    styles.requestStatusValue,
                                    request.status === "approved" && {
                                      color: colors.success,
                                    },
                                    request.status === "rejected" && {
                                      color: colors.danger,
                                    },
                                  ]}
                                >
                                  {request.status.toUpperCase()}
                                </Text>
                              </View>
                            ))}
                          </View>
                        );
                      })()}
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.summaryRows}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Total pieces</Text>
                  <Text style={styles.summaryValue}>{totalItems}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Different variants</Text>
                  <Text style={styles.summaryValue}>{cartDetails.length}</Text>
                </View>
              </View>

              <View style={styles.totalPanel}>
                <View style={styles.totalHeader}>
                  <View>
                    <Text style={styles.totalLabel}>TOTAL TO COLLECT</Text>
                    <Text style={styles.totalCaption}>Order amount · PKR</Text>
                  </View>
                  <View style={styles.totalIcon}>
                    <CreditCard size={18} color="#FFFFFF" />
                  </View>
                </View>
                <Text
                  style={styles.totalAmount}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatPrice(cartTotal)}
                </Text>
                <View style={styles.totalFooter}>
                  <Text style={styles.totalFooterText}>
                    {totalItems} {totalItems === 1 ? "piece" : "pieces"} in this
                    order
                  </Text>
                  <Text style={styles.totalCurrency}>PKR</Text>
                </View>
              </View>

              <View style={styles.completeSection}>
                <Text style={styles.completeTitle}>Ready to complete?</Text>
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
                    <ArrowUpRight size={19} color={colors.primaryDark} />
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
                    <CheckCircle2 size={18} color={colors.success} />
                  ) : (
                    <Package size={18} color={colors.danger} />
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
          <View style={styles.footerBrand}>
            <View style={styles.footerMark}>
              <Shirt size={13} color={colors.primary} />
            </View>
            <Text style={styles.footerBrandText}>THREADSTOCK</Text>
          </View>
          <Text style={styles.footerCaption}>GARMENT INVENTORY</Text>
        </View>
      </ScrollView>
      <Modal
        visible={!!selectedBargainingItem}
        transparent
        animationType="fade"
        onRequestClose={closeBargainingForm}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bargainingModal}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalKicker}>ADMIN APPROVAL REQUIRED</Text>
                <Text style={styles.modalTitle}>Request lower price</Text>
              </View>

              <Pressable
                onPress={closeBargainingForm}
                disabled={submittingBargaining}
                style={styles.modalClose}
              >
                <X size={19} color={colors.text} />
              </Pressable>
            </View>

            {selectedBargainingItem &&
              (() => {
                const product = products.find(
                  (entry) => entry.id === selectedBargainingItem.productId,
                );

                const variant = product?.variants.find(
                  (entry) => entry.id === selectedBargainingItem.variantId,
                );

                if (!product || !variant) return null;

                return (
                  <>
                    <View style={styles.modalProduct}>
                      <Text style={styles.modalProductName}>
                        {product.name}
                      </Text>
                      <Text style={styles.modalProductDetails}>
                        Size {variant.size} · {variant.color} ·{" "}
                        {selectedBargainingItem.quantity} pieces
                      </Text>
                      <Text style={styles.modalRegularPrice}>
                        Regular price: {formatPrice(product.price)}
                      </Text>
                    </View>

                    <Text style={styles.modalFieldLabel}>
                      CUSTOMER'S REQUESTED PRICE PER PIECE
                    </Text>
                    <TextInput
                      value={requestedPrice}
                      onChangeText={setRequestedPrice}
                      placeholder="Enter requested price"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="decimal-pad"
                      style={styles.modalInput}
                    />

                    <Text style={styles.modalFieldLabel}>
                      REASON FOR BARGAINING
                    </Text>
                    <TextInput
                      value={bargainingReason}
                      onChangeText={setBargainingReason}
                      placeholder="Enter customer's reason"
                      placeholderTextColor={colors.textMuted}
                      multiline
                      maxLength={300}
                      style={[styles.modalInput, styles.modalReasonInput]}
                    />

                    <Text style={styles.modalHint}>
                      The normal product price will remain unchanged. The
                      requested price can only be used after admin approval.
                    </Text>

                    <View style={styles.modalActions}>
                      <Pressable
                        onPress={closeBargainingForm}
                        disabled={submittingBargaining}
                        style={styles.modalCancelButton}
                      >
                        <Text style={styles.modalCancelText}>Cancel</Text>
                      </Pressable>

                      <Pressable
                        onPress={submitBargainingRequest}
                        disabled={submittingBargaining}
                        style={[
                          styles.modalSubmitButton,
                          submittingBargaining && { opacity: 0.6 },
                        ]}
                      >
                        <Text style={styles.modalSubmitText}>
                          {submittingBargaining
                            ? "Submitting..."
                            : "Submit request"}
                        </Text>
                      </Pressable>
                    </View>
                  </>
                );
              })()}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function createStyles(colors: ThemeColors, isWide: boolean) {
  return StyleSheet.create({
    app: { flex: 1, flexDirection: "row", backgroundColor: colors.background },
    main: { flex: 1, minWidth: 0 },
    content: {
      width: "100%",
      maxWidth: 1500,
      alignSelf: "center",
      paddingHorizontal: isWide ? 38 : 17,
      paddingTop: isWide ? 25 : 15,
      paddingBottom: 48,
      gap: 20,
    },
    hero: {
      flexDirection: isWide ? "row" : "column",
      alignItems: isWide ? "center" : "stretch",
      justifyContent: "space-between",
      gap: 20,
      padding: isWide ? 28 : 21,
      borderRadius: 22,
      backgroundColor: colors.navy,
      overflow: "hidden",
    },
    heroCopy: { flex: 1, minWidth: 0 },
    eyebrowRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    eyebrowDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.accentDark,
    },
    eyebrow: {
      color: "#D8CDE8",
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.5,
    },
    heroTitle: {
      color: "#FFFFFF",
      fontSize: isWide ? 31 : 26,
      fontWeight: "800",
      letterSpacing: -0.8,
      marginTop: 13,
    },
    heroDescription: {
      color: "#D0C8DA",
      fontSize: 12,
      lineHeight: 19,
      marginTop: 7,
      maxWidth: 480,
    },
    heroSummary: {
      width: isWide ? 245 : "100%",
      padding: 17,
      borderRadius: 16,
      backgroundColor: "#FFFFFF12",
      borderWidth: 1,
      borderColor: "#FFFFFF24",
    },
    heroSummaryLabel: {
      color: "#D4C9E2",
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.2,
    },
    heroSummaryValue: {
      color: "#FFFFFF",
      fontSize: isWide ? 25 : 23,
      fontWeight: "800",
      marginTop: 7,
    },
    heroSummaryMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginTop: 9,
    },
    heroSummaryMetaText: { color: "#E9DDF5", fontSize: 10, fontWeight: "600" },
    progressCard: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      paddingHorizontal: isWide ? 20 : 11,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    progressItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: isWide ? 9 : 5,
      flex: 1,
      minWidth: 0,
    },
    progressNumber: {
      width: 29,
      height: 29,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    progressNumberActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    progressNumberComplete: {
      backgroundColor: colors.success,
      borderColor: colors.success,
    },
    progressNumberText: {
      color: colors.textMuted,
      fontSize: 8,
      fontWeight: "800",
    },
    progressNumberTextActive: { color: "#FFFFFF" },
    progressLabel: {
      color: colors.textMuted,
      fontSize: isWide ? 10 : 8,
      fontWeight: "700",
      flexShrink: 1,
    },
    progressLabelActive: { color: colors.primary, fontWeight: "800" },
    progressLabelComplete: { color: colors.success },
    progressLine: {
      flex: 1,
      minWidth: 4,
      height: 1,
      backgroundColor: colors.border,
      marginLeft: 3,
    },
    workspace: {
      flexDirection: isWide ? "row" : "column",
      alignItems: "flex-start",
      gap: 26,
    },
    catalogue: { flex: 1, minWidth: 0, width: isWide ? undefined : "100%" },
    checkoutColumn: { width: isWide ? 370 : "100%", minWidth: 0 },
    sectionHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 15,
    },
    sectionCopy: { flex: 1, minWidth: 0 },
    sectionKicker: {
      color: colors.primary,
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.4,
      marginBottom: 5,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: isWide ? 21 : 19,
      fontWeight: "800",
      letterSpacing: -0.5,
    },
    sectionDescription: {
      color: colors.textSecondary,
      fontSize: 11,
      lineHeight: 16,
      marginTop: 5,
    },
    countBadge: {
      minWidth: 55,
      height: 52,
      paddingHorizontal: 8,
      borderRadius: 14,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    countNumber: { color: colors.primaryDark, fontSize: 19, fontWeight: "800" },
    countLabel: {
      color: colors.primary,
      fontSize: 7,
      fontWeight: "800",
      letterSpacing: 0.8,
      marginTop: 1,
    },
    basketBadge: {
      minWidth: 48,
      height: 42,
      paddingHorizontal: 10,
      borderRadius: 13,
      backgroundColor: colors.accentBackground,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
    },
    basketBadgeText: {
      color: colors.primaryDark,
      fontSize: 12,
      fontWeight: "800",
    },
    searchBox: {
      minHeight: 49,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 14,
      borderRadius: 13,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      minWidth: 0,
      color: colors.text,
      fontSize: 12,
      paddingVertical: 11,
    },
    clearSearch: { padding: 4 },
    listHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      marginTop: 20,
      marginBottom: 10,
    },
    listHeadingTitle: {
      color: colors.textSecondary,
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 1.1,
    },
    listHeadingHint: { color: colors.textMuted, fontSize: 10 },
    productList: { gap: 12 },
    productCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    productTopLine: { height: 3, width: "100%" },
    productBody: { padding: 15 },
    productHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
    },
    productIdentity: { flex: 1, minWidth: 0 },
    productName: { color: colors.text, fontSize: 13, fontWeight: "800" },
    productCategory: {
      color: colors.textMuted,
      fontSize: 10,
      marginTop: 5,
      textTransform: "capitalize",
    },
    priceBlock: { alignItems: "flex-end", maxWidth: 140 },
    priceLabel: {
      color: colors.textMuted,
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 0.8,
    },
    priceValue: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "800",
      marginTop: 4,
    },
    variantHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      paddingTop: 13,
      marginTop: 13,
      marginBottom: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    variantHeaderTitle: {
      color: colors.textSecondary,
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 1,
    },
    stockPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 20,
      backgroundColor: colors.surfaceSecondary,
    },
    stockPillText: {
      color: colors.textSecondary,
      fontSize: 9,
      fontWeight: "600",
    },
    variantGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    variantOption: {
      width: isWide ? "48%" : "47%",
      flexGrow: 1,
      minWidth: 125,
      minHeight: 49,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 9,
      paddingVertical: 7,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 11,
      backgroundColor: colors.background,
    },
    variantOptionSelected: {
      backgroundColor: colors.accentBackground,
      borderColor: colors.accentDark,
    },
    variantOptionDisabled: { opacity: 0.38 },
    variantSwatch: {
      width: 19,
      height: 19,
      borderRadius: 7,
      borderWidth: 1,
      borderColor: colors.border,
    },
    variantCopy: { flex: 1, minWidth: 0 },
    variantSize: { color: colors.text, fontSize: 10, fontWeight: "800" },
    variantColor: {
      color: colors.textMuted,
      fontSize: 9,
      marginTop: 2,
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
    variantActionSelected: { backgroundColor: colors.accent },
    variantQuantity: {
      color: colors.primaryDark,
      fontSize: 10,
      fontWeight: "800",
    },
    addedNotice: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 11,
    },
    addedNoticeText: { color: colors.success, fontSize: 9, fontWeight: "700" },
    noVariants: { color: colors.textMuted, fontSize: 10, paddingVertical: 8 },
    emptyProducts: {
      alignItems: "center",
      paddingVertical: 42,
      paddingHorizontal: 20,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    emptyIcon: {
      width: 58,
      height: 58,
      borderRadius: 18,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 13,
    },
    emptyTitle: { color: colors.text, fontSize: 15, fontWeight: "800" },
    emptyDescription: {
      color: colors.textSecondary,
      fontSize: 11,
      textAlign: "center",
      marginTop: 6,
      lineHeight: 17,
    },
    resetButton: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      backgroundColor: colors.accentBackground,
      borderRadius: 9,
      marginTop: 14,
    },
    resetButtonText: { color: colors.primary, fontSize: 10, fontWeight: "800" },
    checkoutCard: {
      padding: 16,
      borderRadius: 17,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    checkoutHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingBottom: 14,
    },
    checkoutKicker: {
      color: colors.primary,
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 1.1,
      marginBottom: 5,
    },
    checkoutTitle: { color: colors.text, fontSize: 16, fontWeight: "800" },
    checkoutIcon: {
      width: 39,
      height: 39,
      borderRadius: 12,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    checkoutMeta: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 10,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    checkoutMetaLabel: {
      color: colors.textMuted,
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 0.8,
    },
    checkoutMetaValue: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "800",
    },
    emptyCart: {
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 28,
    },
    emptyCartIcon: {
      width: 57,
      height: 57,
      borderRadius: 18,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
    },
    emptyCartTitle: { color: colors.text, fontSize: 13, fontWeight: "800" },
    emptyCartDescription: {
      color: colors.textMuted,
      fontSize: 10,
      lineHeight: 16,
      textAlign: "center",
      marginTop: 6,
      maxWidth: 250,
    },
    cartItems: { gap: 0 },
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
    cartItemIdentity: {
      flex: 1,
      minWidth: 0,
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 9,
    },
    cartSwatch: {
      width: 17,
      height: 17,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 2,
    },
    cartItemCopy: { flex: 1, minWidth: 0 },
    cartProductName: { color: colors.text, fontSize: 10, fontWeight: "800" },
    cartVariant: {
      color: colors.textSecondary,
      fontSize: 9,
      marginTop: 4,
      textTransform: "capitalize",
    },
    cartUnitPrice: { color: colors.textMuted, fontSize: 9, marginTop: 4 },
    cartSubtotal: { color: colors.primary, fontSize: 10, fontWeight: "800" },
    cartControls: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 10,
      paddingLeft: 26,
    },
    quantityControls: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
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
      fontWeight: "800",
    },
    disabledControl: { opacity: 0.35 },
    removeButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      padding: 5,
    },
    removeText: { color: colors.danger, fontSize: 9, fontWeight: "700" },
    summaryRows: { gap: 10, paddingTop: 14, marginTop: 3 },
    summaryRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    summaryLabel: { color: colors.textSecondary, fontSize: 10 },
    summaryValue: { color: colors.text, fontSize: 10, fontWeight: "800" },
    totalPanel: {
      padding: 16,
      marginTop: 17,
      borderRadius: 15,
      backgroundColor: colors.navy,
    },
    totalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    totalLabel: {
      color: "#E0D5ED",
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 1,
    },
    totalCaption: { color: "#C4B9D0", fontSize: 9, marginTop: 4 },
    totalIcon: {
      width: 35,
      height: 35,
      borderRadius: 11,
      backgroundColor: "#FFFFFF20",
      alignItems: "center",
      justifyContent: "center",
    },
    totalAmount: {
      color: "#FFFFFF",
      fontSize: 25,
      fontWeight: "800",
      letterSpacing: -0.7,
      marginTop: 14,
    },
    totalFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderTopWidth: 1,
      borderTopColor: "#FFFFFF30",
      paddingTop: 11,
      marginTop: 12,
    },
    totalFooterText: { color: "#E0D5ED", fontSize: 9, fontWeight: "600" },
    totalCurrency: {
      color: "#E0D5ED",
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 0.8,
    },
    completeSection: { marginTop: 17 },
    completeTitle: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
      marginBottom: 10,
    },
    completeButton: {
      minHeight: 60,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingLeft: 15,
      paddingRight: 9,
      borderRadius: 13,
      backgroundColor: colors.accent,
    },
    completeButtonDisabled: { opacity: 0.42 },
    completeButtonPressed: { opacity: 0.78 },
    completeButtonCopy: { flex: 1 },
    completeButtonText: {
      color: colors.primaryDark,
      fontSize: 12,
      fontWeight: "800",
    },
    completeButtonHint: {
      color: colors.textSecondary,
      fontSize: 8,
      marginTop: 4,
    },
    completeButtonIcon: {
      width: 39,
      height: 39,
      borderRadius: 11,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    messageBox: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 9,
      padding: 11,
      borderRadius: 10,
      marginTop: 12,
    },
    messageSuccess: { backgroundColor: colors.successBackground },
    messageError: { backgroundColor: colors.dangerBackground },
    messageContent: { flex: 1 },
    messageText: { fontSize: 10, lineHeight: 15, fontWeight: "700" },
    invoiceNumber: {
      color: colors.success,
      fontSize: 10,
      fontWeight: "800",
      marginTop: 5,
    },
    stockNote: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      paddingHorizontal: 4,
      marginTop: 12,
    },
    stockNoteText: {
      flex: 1,
      color: colors.textMuted,
      fontSize: 9,
      lineHeight: 15,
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
    bargainingArea: {
      marginTop: 10,
      marginLeft: 26,
      gap: 8,
    },
    requestBargainingButton: {
      alignSelf: "flex-start",
      paddingVertical: 7,
      paddingHorizontal: 10,
      borderRadius: 8,
      backgroundColor: colors.accentBackground,
    },
    requestBargainingText: {
      color: colors.primary,
      fontSize: 9,
      fontWeight: "800",
    },
    applyApprovalButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      alignSelf: "flex-start",
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 8,
      backgroundColor: colors.successBackground,
    },
    applyApprovalText: {
      color: colors.success,
      fontSize: 9,
      fontWeight: "800",
    },
    appliedApproval: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      padding: 9,
      borderRadius: 9,
      backgroundColor: colors.successBackground,
    },
    appliedApprovalText: {
      color: colors.success,
      fontSize: 9,
      fontWeight: "800",
    },
    appliedApprovalHint: {
      color: colors.textSecondary,
      fontSize: 8,
      marginTop: 3,
    },
    clearApprovalText: {
      color: colors.danger,
      fontSize: 9,
      fontWeight: "700",
    },
    requestStatusRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    requestStatusLabel: {
      color: colors.textMuted,
      fontSize: 8,
    },
    requestStatusValue: {
      color: colors.warning,
      fontSize: 8,
      fontWeight: "800",
    },
    modalOverlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 18,
      backgroundColor: "#00000080",
    },
    bargainingModal: {
      width: "100%",
      maxWidth: 440,
      padding: 20,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 18,
    },
    modalKicker: {
      color: colors.primary,
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 1,
    },
    modalTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: "800",
      marginTop: 5,
    },
    modalClose: {
      padding: 7,
      borderRadius: 9,
      backgroundColor: colors.surfaceSecondary,
    },
    modalProduct: {
      padding: 12,
      borderRadius: 11,
      backgroundColor: colors.surfaceSecondary,
      marginBottom: 17,
    },
    modalProductName: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
    modalProductDetails: {
      color: colors.textSecondary,
      fontSize: 10,
      marginTop: 5,
    },
    modalRegularPrice: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: "800",
      marginTop: 7,
    },
    modalFieldLabel: {
      color: colors.textSecondary,
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 0.8,
      marginBottom: 7,
      marginTop: 10,
    },
    modalInput: {
      minHeight: 44,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      color: colors.text,
      backgroundColor: colors.background,
      fontSize: 12,
    },
    modalReasonInput: {
      minHeight: 85,
      textAlignVertical: "top",
    },
    modalHint: {
      color: colors.textMuted,
      fontSize: 9,
      lineHeight: 15,
      marginTop: 12,
    },
    modalActions: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: 9,
      marginTop: 18,
    },
    modalCancelButton: {
      paddingHorizontal: 15,
      paddingVertical: 11,
      borderRadius: 9,
      backgroundColor: colors.surfaceSecondary,
    },
    modalCancelText: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: "700",
    },
    modalSubmitButton: {
      paddingHorizontal: 16,
      paddingVertical: 11,
      borderRadius: 9,
      backgroundColor: colors.primary,
    },
    modalSubmitText: {
      color: "#FFFFFF",
      fontSize: 10,
      fontWeight: "800",
    },
  });
}
