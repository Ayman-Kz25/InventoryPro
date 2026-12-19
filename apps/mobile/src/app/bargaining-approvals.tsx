import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import {
  Tag,
  Clock3,
  RefreshCw,
  CheckCircle2,
  XCircle,
  UserRound,
  ShieldCheck,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

type BargainingRequest = {
  _id: string;
  productId: number;
  variantId: number;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  originalUnitPrice: number;
  requestedUnitPrice: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
  requestedBy: {
    _id: string;
    name: string;
    username: string;
    role: string;
  };
  createdAt: string;
};

type RequestsResponse = {
  success: boolean;
  data: {
    requests: BargainingRequest[];
    count: number;
  };
};

type ActionResponse = {
  success: boolean;
  message: string;
};

export default function BargainingApprovalsScreen() {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const { user } = useAuth();

  const isWide = width >= 900;

  const [requests, setRequests] = useState<BargainingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadRequests = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await apiRequest<RequestsResponse>(
        "/admin/bargaining/pending",
      );

      setRequests(response.data.requests);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load bargaining requests.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadRequests();
    }
  }, [user?.role, loadRequests]);

  async function approveRequest(request: BargainingRequest) {
    try {
      setBusyId(request._id);
      setError("");
      setNotice("");

      const response = await apiRequest<ActionResponse>(
        `/admin/bargaining/${request._id}/approve`,
        { method: "PATCH" },
      );

      setRequests((previous) =>
        previous.filter((item) => item._id !== request._id),
      );

      setNotice(`${request.productName} bargaining request approved.`);
      console.log(response.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to approve request.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function rejectRequest(request: BargainingRequest) {
    try {
      setBusyId(request._id);
      setError("");
      setNotice("");

      const response = await apiRequest<ActionResponse>(
        `/admin/bargaining/${request._id}/reject`,
        {
          method: "PATCH",
          body: JSON.stringify({}),
        },
      );

      setRequests((previous) =>
        previous.filter((item) => item._id !== request._id),
      );

      setNotice(`${request.productName} bargaining request rejected.`);
      console.log(response.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to reject request.",
      );
    } finally {
      setBusyId(null);
      setConfirmRejectId(null);
    }
  }

  const money = (amount: number) => `Rs. ${amount.toLocaleString("en-PK")}`;

  const styles = StyleSheet.create({
    app: {
      flex: 1,
      flexDirection: "row",
      backgroundColor: colors.background,
    },
    main: { flex: 1 },
    content: {
      paddingTop: 25,
      paddingBottom: 55,
      paddingHorizontal: isWide ? 42 : 18,
      width: "100%",
      maxWidth: 1480,
      alignSelf: "center",
    },
    intro: {
      marginTop: 24,
      marginBottom: 22,
    },
    introTitle: {
      color: colors.text,
      fontSize: 27,
      fontWeight: "800",
    },
    introSubtitle: {
      color: colors.textSecondary,
      fontSize: 14,
      marginTop: 6,
      lineHeight: 21,
    },
    summary: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 19,
      borderRadius: 17,
      backgroundColor: colors.accentBackground,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 25,
    },
    summaryIcon: {
      width: 46,
      height: 46,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
    },
    summaryLabel: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },
    summaryValue: {
      color: colors.text,
      fontSize: 25,
      fontWeight: "800",
      marginTop: 3,
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
      marginBottom: 15,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 21,
      fontWeight: "800",
    },
    sectionSubtitle: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 5,
    },
    refreshButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      paddingHorizontal: 13,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    refreshText: {
      color: colors.text,
      fontSize: 11,
      fontWeight: "700",
    },
    list: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: isWide ? 19 : 13,
    },
    request: {
      paddingVertical: 19,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 15,
    },
    requestTop: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 12,
    },
    productIcon: {
      width: 45,
      height: 45,
      borderRadius: 13,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    productInfo: {
      flex: 1,
      minWidth: 0,
    },
    productName: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
    },
    productMeta: {
      color: colors.textSecondary,
      fontSize: 11,
      marginTop: 5,
    },
    pendingBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: colors.warningBackground,
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 8,
    },
    pendingText: {
      color: colors.warning,
      fontSize: 9,
      fontWeight: "900",
    },
    employeeRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    employeeText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "600",
    },
    pricePanel: {
      padding: 14,
      borderRadius: 13,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 11,
    },
    priceRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 10,
    },
    priceLabel: {
      color: colors.textSecondary,
      fontSize: 11,
    },
    priceValue: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
    },
    requestedPrice: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "900",
    },
    savingsText: {
      color: colors.success,
      fontSize: 11,
      fontWeight: "800",
    },
    reasonBox: {
      gap: 5,
    },
    reasonLabel: {
      color: colors.textMuted,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1,
    },
    reasonText: {
      color: colors.text,
      fontSize: 12,
      lineHeight: 19,
    },
    dateText: {
      color: colors.textMuted,
      fontSize: 10,
    },
    actions: {
      flexDirection: "row",
      gap: 9,
    },
    actionButton: {
      flex: 1,
      minHeight: 43,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      borderRadius: 10,
    },
    approveButton: {
      backgroundColor: colors.successBackground,
    },
    rejectButton: {
      backgroundColor: colors.dangerBackground,
    },
    approveText: {
      color: colors.success,
      fontSize: 12,
      fontWeight: "800",
    },
    rejectText: {
      color: colors.danger,
      fontSize: 12,
      fontWeight: "800",
    },
    notice: {
      padding: 13,
      borderRadius: 11,
      backgroundColor: colors.successBackground,
      marginBottom: 15,
    },
    noticeText: {
      color: colors.success,
      fontSize: 12,
      fontWeight: "700",
    },
    error: {
      padding: 13,
      borderRadius: 11,
      backgroundColor: colors.dangerBackground,
      marginBottom: 15,
    },
    errorText: {
      color: colors.danger,
      fontSize: 12,
      fontWeight: "700",
    },
    loading: {
      paddingVertical: 45,
      alignItems: "center",
      gap: 12,
    },
    loadingText: {
      color: colors.textSecondary,
      fontSize: 12,
    },
    empty: {
      alignItems: "center",
      paddingVertical: 45,
      paddingHorizontal: 20,
    },
    emptyIcon: {
      width: 62,
      height: 62,
      borderRadius: 19,
      backgroundColor: colors.successBackground,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 14,
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "800",
    },
    emptyText: {
      color: colors.textSecondary,
      fontSize: 12,
      textAlign: "center",
      lineHeight: 19,
      marginTop: 7,
    },
    accessDenied: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 25,
      backgroundColor: colors.background,
    },
    accessDeniedText: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "700",
      marginTop: 12,
    },
  });

  if (user?.role !== "admin") {
    return (
      <View style={styles.accessDenied}>
        <ShieldCheck size={35} color={colors.danger} />
        <Text style={styles.accessDeniedText}>Admin access required.</Text>
      </View>
    );
  }

  return (
    <View style={styles.app}>
      <Sidebar activePage="Bargaining Approvals" isWide={isWide} />

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Bargaining Approvals"
          subtitle="Review employee requests for special customer prices"
        />

        {!isWide && (
          <Sidebar activePage="Bargaining Approvals" isWide={false} />
        )}

        <View style={styles.intro}>
          <Text style={styles.introTitle}>Review price requests.</Text>
          <Text style={styles.introSubtitle}>
            Approve a lower selling price for a specific sale. The product's
            regular price will remain unchanged.
          </Text>
        </View>

        <View style={styles.summary}>
          <View style={styles.summaryIcon}>
            <Tag size={23} color={colors.primary} />
          </View>
          <View>
            <Text style={styles.summaryLabel}>Pending bargaining requests</Text>
            <Text style={styles.summaryValue}>{requests.length}</Text>
          </View>
        </View>

        {notice !== "" && (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        )}

        {error !== "" && (
          <View style={styles.error}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Pending requests</Text>
            <Text style={styles.sectionSubtitle}>
              Review the requested price before taking action.
            </Text>
          </View>

          <Pressable
            onPress={() => loadRequests(true)}
            disabled={refreshing || loading}
            style={styles.refreshButton}
          >
            {refreshing ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <RefreshCw size={15} color={colors.primary} />
            )}
            <Text style={styles.refreshText}>Refresh</Text>
          </Pressable>
        </View>

        <View style={styles.list}>
          {loading ? (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>
                Loading bargaining requests...
              </Text>
            </View>
          ) : requests.length === 0 ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <CheckCircle2 size={29} color={colors.success} />
              </View>
              <Text style={styles.emptyTitle}>No pending requests</Text>
              <Text style={styles.emptyText}>
                New employee bargaining requests will appear here.
              </Text>
            </View>
          ) : (
            requests.map((request) => {
              const isBusy = busyId === request._id;
              const isConfirming = confirmRejectId === request._id;
              const savings =
                request.originalUnitPrice - request.requestedUnitPrice;

              return (
                <View key={request._id} style={styles.request}>
                  <View style={styles.requestTop}>
                    <View style={styles.productIcon}>
                      <Tag size={21} color={colors.primary} />
                    </View>

                    <View style={styles.productInfo}>
                      <Text style={styles.productName}>
                        {request.productName}
                      </Text>
                      <Text style={styles.productMeta}>
                        Product #{request.productId} · Size {request.size} ·{" "}
                        {request.color}
                      </Text>
                      <Text style={styles.productMeta}>
                        Quantity requested: {request.quantity}
                      </Text>
                    </View>

                    <View style={styles.pendingBadge}>
                      <Clock3 size={11} color={colors.warning} />
                      <Text style={styles.pendingText}>PENDING</Text>
                    </View>
                  </View>

                  <View style={styles.employeeRow}>
                    <UserRound size={15} color={colors.textMuted} />
                    <Text style={styles.employeeText}>
                      {request.requestedBy?.name ?? "Unknown employee"} ( @
                      {request.requestedBy?.username ?? "unknown"})
                    </Text>
                  </View>

                  <View style={styles.pricePanel}>
                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>Regular unit price</Text>
                      <Text style={styles.priceValue}>
                        {money(request.originalUnitPrice)}
                      </Text>
                    </View>

                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>
                        Requested unit price
                      </Text>
                      <Text style={styles.requestedPrice}>
                        {money(request.requestedUnitPrice)}
                      </Text>
                    </View>

                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>Reduction per item</Text>
                      <Text style={styles.savingsText}>{money(savings)}</Text>
                    </View>

                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>
                        Total reduction for quantity
                      </Text>
                      <Text style={styles.savingsText}>
                        {money(savings * request.quantity)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.reasonBox}>
                    <Text style={styles.reasonLabel}>
                      REASON FOR BARGAINING
                    </Text>
                    <Text style={styles.reasonText}>{request.reason}</Text>
                  </View>

                  <Text style={styles.dateText}>
                    Submitted: {new Date(request.createdAt).toLocaleString()}
                  </Text>

                  {isConfirming ? (
                    <View style={styles.actions}>
                      <Pressable
                        disabled={isBusy}
                        onPress={() => setConfirmRejectId(null)}
                        style={[styles.actionButton, styles.approveButton]}
                      >
                        <Text style={styles.approveText}>Cancel</Text>
                      </Pressable>

                      <Pressable
                        disabled={isBusy}
                        onPress={() => rejectRequest(request)}
                        style={[styles.actionButton, styles.rejectButton]}
                      >
                        {isBusy ? (
                          <ActivityIndicator
                            size="small"
                            color={colors.danger}
                          />
                        ) : (
                          <>
                            <XCircle size={15} color={colors.danger} />
                            <Text style={styles.rejectText}>
                              Confirm rejection
                            </Text>
                          </>
                        )}
                      </Pressable>
                    </View>
                  ) : (
                    <View style={styles.actions}>
                      <Pressable
                        disabled={isBusy}
                        onPress={() => approveRequest(request)}
                        style={[styles.actionButton, styles.approveButton]}
                      >
                        {isBusy ? (
                          <ActivityIndicator
                            size="small"
                            color={colors.success}
                          />
                        ) : (
                          <>
                            <CheckCircle2 size={15} color={colors.success} />
                            <Text style={styles.approveText}>Approve</Text>
                          </>
                        )}
                      </Pressable>

                      <Pressable
                        disabled={isBusy}
                        onPress={() => setConfirmRejectId(request._id)}
                        style={[styles.actionButton, styles.rejectButton]}
                      >
                        <XCircle size={15} color={colors.danger} />
                        <Text style={styles.rejectText}>Reject</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}
