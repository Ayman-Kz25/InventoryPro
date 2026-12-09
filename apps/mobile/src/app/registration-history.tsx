import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  View,
  Text,
  Pressable,
  TextInput,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import {
  Users,
  Search,
  RefreshCw,
  Clock,
  ShieldCheck,
  UserCheck,
  UserX,
  Hourglass,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

type Status = "all" | "pending" | "approved" | "rejected";

type Reviewer = {
  _id: string;
  name: string;
  username: string;
};

type Registration = {
  _id: string;
  name: string;
  username: string;
  role: "admin" | "manager" | "salesman";
  requestedRole: "manager" | "salesman";
  approvalStatus: "pending" | "approved" | "rejected";
  createdAt: string;
  reviewedBy?: Reviewer | null;
  reviewedAt?: string | null;
  approvedBy?: Reviewer | null;
  approvedAt?: string | null;
};

type HistoryResponse = {
  success: boolean;
  data: {
    registrations: Registration[];
    count: number;
  };
};

const filters: { label: string; value: Status }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

export default function RegistrationHistoryScreen() {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const { user } = useAuth();

  const isWide = width >= 900;

  const [status, setStatus] = useState<Status>("all");
  const [search, setSearch] = useState("");
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadHistory = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const params = new URLSearchParams();
        params.set("status", status);

        if (search.trim()) {
          params.set("search", search.trim());
        }

        const response = await apiRequest<HistoryResponse>(
          `/admin/registrations/history?${params.toString()}`,
        );

        setRegistrations(response.data.registrations);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load registration history.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [status, search],
  );

  useEffect(() => {
    if (user?.role === "admin") {
      const timeout = setTimeout(() => {
        loadHistory();
      }, 300);

      return () => clearTimeout(timeout);
    }
  }, [user?.role, loadHistory]);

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
      marginBottom: 22,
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
    toolbar: {
      gap: 13,
      marginBottom: 17,
    },
    searchBox: {
      minHeight: 46,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 13,
      borderRadius: 11,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      color: colors.text,
      fontSize: 13,
      paddingVertical: 10,
      outlineStyle: "none",
    } as any,
    filterRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    filterButton: {
      paddingHorizontal: 15,
      paddingVertical: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    filterActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    filterActiveText: {
      color: "#FFFFFF",
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
      marginBottom: 14,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 20,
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
    item: {
      paddingVertical: 18,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 13,
    },
    itemTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    avatar: {
      width: 45,
      height: 45,
      borderRadius: 14,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    itemInfo: {
      flex: 1,
      minWidth: 0,
    },
    employeeName: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
    },
    username: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 4,
    },
    statusBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 8,
    },
    statusText: {
      fontSize: 10,
      fontWeight: "800",
      textTransform: "capitalize",
    },
    details: {
      gap: 8,
      padding: 12,
      borderRadius: 11,
      backgroundColor: colors.background,
    },
    detailRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 12,
    },
    detailLabel: {
      color: colors.textMuted,
      fontSize: 11,
      flex: 1,
    },
    detailValue: {
      color: colors.text,
      fontSize: 11,
      fontWeight: "700",
      flex: 1.5,
      textAlign: "right",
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
    empty: {
      alignItems: "center",
      paddingVertical: 45,
      paddingHorizontal: 20,
    },
    emptyIcon: {
      width: 62,
      height: 62,
      borderRadius: 19,
      backgroundColor: colors.accentBackground,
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
    loading: {
      paddingVertical: 45,
      alignItems: "center",
      gap: 12,
    },
    loadingText: {
      color: colors.textSecondary,
      fontSize: 12,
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

  function formatDate(value?: string | null) {
    if (!value) return "Not recorded";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not recorded";

    return date.toLocaleString();
  }

  function getStatusStyle(itemStatus: Registration["approvalStatus"]) {
    if (itemStatus === "approved") {
      return {
        backgroundColor: colors.successBackground,
        color: colors.success,
        Icon: UserCheck,
      };
    }

    if (itemStatus === "rejected") {
      return {
        backgroundColor: colors.dangerBackground,
        color: colors.danger,
        Icon: UserX,
      };
    }

    return {
      backgroundColor: colors.accentBackground,
      color: colors.warning,
      Icon: Hourglass,
    };
  }

  return (
    <View style={styles.app}>
      <Sidebar activePage="Registration History" isWide={isWide} />

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Registration History"
          subtitle="Track employee registration requests and admin decisions"
        />

        {!isWide && (
          <Sidebar activePage="Registration History" isWide={false} />
        )}

        <View style={styles.intro}>
          <Text style={styles.introTitle}>Request history.</Text>
          <Text style={styles.introSubtitle}>
            Review registration activity, assigned roles and decision records.
          </Text>
        </View>

        <View style={styles.summary}>
          <View style={styles.summaryIcon}>
            <Users size={23} color={colors.primary} />
          </View>
          <View>
            <Text style={styles.summaryLabel}>Matching registrations</Text>
            <Text style={styles.summaryValue}>{registrations.length}</Text>
          </View>
        </View>

        <View style={styles.toolbar}>
          <View style={styles.searchBox}>
            <Search size={17} color={colors.textMuted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search employee name or username..."
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.filterRow}>
            {filters.map((filter) => {
              const active = status === filter.value;

              return (
                <Pressable
                  key={filter.value}
                  onPress={() => setStatus(filter.value)}
                  style={[styles.filterButton, active && styles.filterActive]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      active && styles.filterActiveText,
                    ]}
                  >
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {error !== "" && (
          <View style={styles.error}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Registrations</Text>
            <Text style={styles.sectionSubtitle}>
              Latest requests appear first. Maximum 200 records.
            </Text>
          </View>

          <Pressable
            onPress={() => loadHistory(true)}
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
                Loading registration history...
              </Text>
            </View>
          ) : registrations.length === 0 ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Clock size={28} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>No registrations found</Text>
              <Text style={styles.emptyText}>
                Try another status filter or search term.
              </Text>
            </View>
          ) : (
            registrations.map((item) => {
              const statusStyle = getStatusStyle(item.approvalStatus);
              const StatusIcon = statusStyle.Icon;
              const reviewer = item.reviewedBy ?? item.approvedBy;
              const decisionDate = item.reviewedAt ?? item.approvedAt;

              return (
                <View key={item._id} style={styles.item}>
                  <View style={styles.itemTop}>
                    <View style={styles.avatar}>
                      <Users size={21} color={colors.primary} />
                    </View>

                    <View style={styles.itemInfo}>
                      <Text style={styles.employeeName}>{item.name}</Text>
                      <Text style={styles.username}>@{item.username}</Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: statusStyle.backgroundColor },
                      ]}
                    >
                      <StatusIcon size={13} color={statusStyle.color} />
                      <Text
                        style={[
                          styles.statusText,
                          { color: statusStyle.color },
                        ]}
                      >
                        {item.approvalStatus}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.details}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Requested role</Text>
                      <Text style={styles.detailValue}>
                        {item.requestedRole}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Assigned role</Text>
                      <Text style={styles.detailValue}>
                        {item.approvalStatus === "approved"
                          ? item.role
                          : "Not assigned"}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Registration date</Text>
                      <Text style={styles.detailValue}>
                        {formatDate(item.createdAt)}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Decision date</Text>
                      <Text style={styles.detailValue}>
                        {item.approvalStatus === "pending"
                          ? "Awaiting review"
                          : formatDate(decisionDate)}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Reviewed by</Text>
                      <Text style={styles.detailValue}>
                        {item.approvalStatus === "pending"
                          ? "Not reviewed"
                          : reviewer
                            ? `${reviewer.name} (@${reviewer.username})`
                            : "Historical reviewer unavailable"}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}
