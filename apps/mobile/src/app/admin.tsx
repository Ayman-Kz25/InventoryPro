import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  TextInput,
} from "react-native";
import {
  Users,
  UserCheck,
  UserX,
  RefreshCw,
  Clock,
  ShieldCheck,
  Search,
  UserCog,
  Power,
} from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

type Employee = {
  _id: string;
  name: string;
  username: string;
  role: "manager" | "salesman";
  requestedRole?: "manager" | "salesman";
  approvalStatus: "pending" | "approved" | "rejected";
  isActive?: boolean;
  createdAt?: string;
};

type PendingResponse = {
  success: boolean;
  data: {
    registrations: Employee[];
    count: number;
  };
};

type ApprovedEmployeesResponse = {
  success: boolean;
  data: {
    employees: Employee[];
    count: number;
  };
};

type ActionResponse = {
  success: boolean;
  message: string;
};

export default function AdminScreen() {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const { user } = useAuth();

  const [isWide, setIsWide] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<
    Record<string, "manager" | "salesman">
  >({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [approvedEmployees, setApprovedEmployees] = useState<Employee[]>([]);
  const [approvedLoading, setApprovedLoading] = useState(false);
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [employeeBusyId, setEmployeeBusyId] = useState<string | null>(null);

  useEffect(() => {
    setHasMounted(true);
    setIsWide(width >= 900);
  }, [width]);

  const loadEmployees = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await apiRequest<PendingResponse>(
        "/admin/registrations/pending",
      );

      setEmployees(response.data.registrations);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load pending registrations.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const loadApprovedEmployees = useCallback(async () => {
    try {
      setApprovedLoading(true);

      const params = new URLSearchParams({
        search: employeeSearch,
        role: roleFilter,
        status: statusFilter,
      });

      const response = await apiRequest<ApprovedEmployeesResponse>(
        `/admin/employees?${params.toString()}`,
      );

      setApprovedEmployees(response.data.employees);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load approved employees.",
      );
    } finally {
      setApprovedLoading(false);
    }
  }, [employeeSearch, roleFilter, statusFilter]);

  useEffect(() => {
    if (user?.role === "admin") {
      loadApprovedEmployees();
    }
  }, [user?.role, loadApprovedEmployees]);

  async function changeEmployeeRole(
    employee: Employee,
    role: "manager" | "salesman",
  ) {
    try {
      setEmployeeBusyId(employee._id);
      setError("");
      setNotice("");

      const response = await apiRequest<ActionResponse>(
        `/admin/employees/${employee._id}/role`,
        {
          method: "PATCH",
          body: JSON.stringify({ role }),
        },
      );

      setNotice(`${employee.name}'s role changed to ${role}.`);
      await loadApprovedEmployees();
      console.log(response.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to change role.");
    } finally {
      setEmployeeBusyId(null);
    }
  }

  async function toggleEmployeeStatus(employee: Employee) {
    const nextStatus = employee.isActive === false;

    try {
      setEmployeeBusyId(employee._id);
      setError("");
      setNotice("");

      const response = await apiRequest<ActionResponse>(
        `/admin/employees/${employee._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: nextStatus }),
        },
      );

      setNotice(
        `${employee.name}'s account is now ${nextStatus ? "active" : "inactive"}.`,
      );

      await loadApprovedEmployees();
      console.log(response.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update account status.",
      );
    } finally {
      setEmployeeBusyId(null);
    }
  }

  useEffect(() => {
    if (user?.role === "admin") {
      loadEmployees();
    }
  }, [user?.role, loadEmployees]);

  async function approveEmployee(employee: Employee) {
    const role =
      selectedRoles[employee._id] ?? employee.requestedRole ?? "salesman";

    try {
      setBusyId(employee._id);
      setError("");
      setNotice("");
      setConfirmRejectId(null);

      const response = await apiRequest<ActionResponse>(
        `/admin/registrations/${employee._id}/approve`,
        {
          method: "PATCH",
          body: JSON.stringify({ role }),
        },
      );

      setEmployees((previous) =>
        previous.filter((item) => item._id !== employee._id),
      );

      setNotice(`${employee.name} approved as ${role}.`);
      console.log(response.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Approval failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function rejectEmployee(employee: Employee) {
    try {
      setBusyId(employee._id);
      setError("");
      setNotice("");

      const response = await apiRequest<ActionResponse>(
        `/admin/registrations/${employee._id}/reject`,
        {
          method: "PATCH",
        },
      );

      setEmployees((previous) =>
        previous.filter((item) => item._id !== employee._id),
      );

      setNotice(`${employee.name}'s registration was rejected.`);
      console.log(response.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rejection failed.");
    } finally {
      setBusyId(null);
      setConfirmRejectId(null);
    }
  }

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
      padding: isWide ? 18 : 13,
    },
    employee: {
      paddingVertical: 18,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 15,
    },
    employeeTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    avatar: {
      width: 46,
      height: 46,
      borderRadius: 14,
      backgroundColor: colors.accentBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    employeeInfo: {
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
    date: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 5,
    },
    roleLabel: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
      marginBottom: 8,
    },
    roleOptions: {
      flexDirection: "row",
      gap: 9,
    },
    roleButton: {
      flex: 1,
      minHeight: 40,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    roleSelected: {
      backgroundColor: colors.accentBackground,
      borderColor: colors.primary,
    },
    roleText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    roleTextSelected: {
      color: colors.primary,
    },
    actions: {
      flexDirection: "row",
      gap: 9,
    },
    actionButton: {
      flex: 1,
      minHeight: 42,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      borderRadius: 10,
      paddingHorizontal: 10,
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
    employeeSection: {
      marginTop: 35,
    },
    filterContainer: {
      gap: 12,
      marginBottom: 16,
    },
    searchInput: {
      minHeight: 44,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 11,
      paddingHorizontal: 13,
      color: colors.text,
      backgroundColor: colors.surface,
      fontSize: 13,
    },
    filterRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    filterButton: {
      paddingHorizontal: 13,
      paddingVertical: 9,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    filterButtonActive: {
      backgroundColor: colors.accentBackground,
      borderColor: colors.primary,
    },
    filterText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
    },
    filterTextActive: {
      color: colors.primary,
    },
    employeeMeta: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 5,
    },
    statusBadge: {
      alignSelf: "flex-start",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 7,
      backgroundColor: colors.successBackground,
    },
    inactiveBadge: {
      backgroundColor: colors.dangerBackground,
    },
    statusText: {
      color: colors.success,
      fontSize: 10,
      fontWeight: "800",
    },
    inactiveText: {
      color: colors.danger,
    },
    managementActions: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 9,
    },
    managementButton: {
      flexGrow: 1,
      flexBasis: 120,
      minHeight: 40,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      borderRadius: 9,
      paddingHorizontal: 9,
      backgroundColor: colors.accentBackground,
    },
    managementButtonText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "800",
    },
    deactivateButton: {
      backgroundColor: colors.dangerBackground,
    },
    deactivateText: {
      color: colors.danger,
    },
    employeeCount: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
      marginBottom: 12,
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

  if (!hasMounted) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  return (
    <View style={styles.app}>
      <Sidebar activePage="Admin Employees" isWide={isWide} />

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Employee Management"
          subtitle="Review and manage employee registration requests"
        />

        {!isWide && <Sidebar activePage="Admin Employees" isWide={false} />}

        <View style={styles.intro}>
          <Text style={styles.introTitle}>Manage your team.</Text>
          <Text style={styles.introSubtitle}>
            Approve employee registrations and assign their access roles.
          </Text>
        </View>

        <View style={styles.summary}>
          <View style={styles.summaryIcon}>
            <Users size={23} color={colors.primary} />
          </View>
          <View>
            <Text style={styles.summaryLabel}>Pending registrations</Text>
            <Text style={styles.summaryValue}>{employees.length}</Text>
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
            <Text style={styles.sectionTitle}>Registration requests</Text>
            <Text style={styles.sectionSubtitle}>
              Assign a role before approving an employee.
            </Text>
          </View>

          <Pressable
            onPress={() => loadEmployees(true)}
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
              <Text style={styles.loadingText}>Loading registrations...</Text>
            </View>
          ) : employees.length === 0 ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <UserCheck size={29} color={colors.success} />
              </View>
              <Text style={styles.emptyTitle}>No pending registrations</Text>
              <Text style={styles.emptyText}>
                New employee registration requests will appear here.
              </Text>
            </View>
          ) : (
            employees.map((employee) => {
              const selectedRole =
                selectedRoles[employee._id] ??
                employee.requestedRole ??
                "salesman";

              const isBusy = busyId === employee._id;
              const isConfirming = confirmRejectId === employee._id;

              return (
                <View key={employee._id} style={styles.employee}>
                  <View style={styles.employeeTop}>
                    <View style={styles.avatar}>
                      <Users size={21} color={colors.primary} />
                    </View>

                    <View style={styles.employeeInfo}>
                      <Text style={styles.employeeName}>{employee.name}</Text>
                      <Text style={styles.username}>@{employee.username}</Text>
                      {employee.createdAt && (
                        <Text style={styles.date}>
                          Registered:{" "}
                          {new Date(employee.createdAt).toLocaleDateString()}
                        </Text>
                      )}
                    </View>

                    <Clock size={17} color={colors.warning} />
                  </View>

                  <View>
                    <Text style={styles.roleLabel}>ASSIGN EMPLOYEE ROLE</Text>

                    <View style={styles.roleOptions}>
                      {(["manager", "salesman"] as const).map((role) => {
                        const active = selectedRole === role;

                        return (
                          <Pressable
                            key={role}
                            disabled={isBusy}
                            onPress={() =>
                              setSelectedRoles((previous) => ({
                                ...previous,
                                [employee._id]: role,
                              }))
                            }
                            style={[
                              styles.roleButton,
                              active && styles.roleSelected,
                            ]}
                          >
                            <Text
                              style={[
                                styles.roleText,
                                active && styles.roleTextSelected,
                              ]}
                            >
                              {role === "manager" ? "Manager" : "Salesman"}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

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
                        onPress={() => rejectEmployee(employee)}
                        style={[styles.actionButton, styles.rejectButton]}
                      >
                        {isBusy ? (
                          <ActivityIndicator
                            size="small"
                            color={colors.danger}
                          />
                        ) : (
                          <>
                            <UserX size={15} color={colors.danger} />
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
                        onPress={() => approveEmployee(employee)}
                        style={[styles.actionButton, styles.approveButton]}
                      >
                        {isBusy ? (
                          <ActivityIndicator
                            size="small"
                            color={colors.success}
                          />
                        ) : (
                          <>
                            <UserCheck size={15} color={colors.success} />
                            <Text style={styles.approveText}>Approve</Text>
                          </>
                        )}
                      </Pressable>

                      <Pressable
                        disabled={isBusy}
                        onPress={() => setConfirmRejectId(employee._id)}
                        style={[styles.actionButton, styles.rejectButton]}
                      >
                        <UserX size={15} color={colors.danger} />
                        <Text style={styles.rejectText}>Reject</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>
        <View style={styles.employeeSection}>
          <View style={styles.sectionHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionTitle}>Approved employees</Text>
              <Text style={styles.sectionSubtitle}>
                Manage employee roles and account access.
              </Text>
            </View>

            <Pressable
              onPress={loadApprovedEmployees}
              disabled={approvedLoading}
              style={styles.refreshButton}
            >
              {approvedLoading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <RefreshCw size={15} color={colors.primary} />
              )}
              <Text style={styles.refreshText}>Refresh</Text>
            </Pressable>
          </View>

          <View style={styles.filterContainer}>
            <View style={{ position: "relative", justifyContent: "center" }}>
              <Search
                size={17}
                color={colors.textMuted}
                style={{ position: "absolute", left: 13, zIndex: 1 }}
              />
              <TextInput
                value={employeeSearch}
                onChangeText={setEmployeeSearch}
                placeholder="Search name or username..."
                placeholderTextColor={colors.textMuted}
                style={[styles.searchInput, { paddingLeft: 40 }]}
              />
            </View>

            <Text style={styles.roleLabel}>FILTER BY ROLE</Text>
            <View style={styles.filterRow}>
              {[
                { label: "All", value: "all" },
                { label: "Manager", value: "manager" },
                { label: "Salesman", value: "salesman" },
              ].map((item) => {
                const active = roleFilter === item.value;

                return (
                  <Pressable
                    key={item.value}
                    onPress={() => setRoleFilter(item.value)}
                    style={[
                      styles.filterButton,
                      active && styles.filterButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        active && styles.filterTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.roleLabel}>FILTER BY ACCOUNT STATUS</Text>
            <View style={styles.filterRow}>
              {[
                { label: "All", value: "all" },
                { label: "Active", value: "active" },
                { label: "Inactive", value: "inactive" },
              ].map((item) => {
                const active = statusFilter === item.value;

                return (
                  <Pressable
                    key={item.value}
                    onPress={() => setStatusFilter(item.value)}
                    style={[
                      styles.filterButton,
                      active && styles.filterButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        active && styles.filterTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Text style={styles.employeeCount}>
            Showing {approvedEmployees.length} approved employees (maximum 200)
          </Text>

          <View style={styles.list}>
            {approvedLoading ? (
              <View style={styles.loading}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.loadingText}>
                  Loading approved employees...
                </Text>
              </View>
            ) : approvedEmployees.length === 0 ? (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <UserCog size={29} color={colors.success} />
                </View>
                <Text style={styles.emptyTitle}>No employees found</Text>
                <Text style={styles.emptyText}>
                  Try changing your search or filters.
                </Text>
              </View>
            ) : (
              approvedEmployees.map((employee) => {
                const isBusy = employeeBusyId === employee._id;
                const isActive = employee.isActive !== false;

                return (
                  <View key={employee._id} style={styles.employee}>
                    <View style={styles.employeeTop}>
                      <View style={styles.avatar}>
                        <Users size={21} color={colors.primary} />
                      </View>

                      <View style={styles.employeeInfo}>
                        <Text style={styles.employeeName}>{employee.name}</Text>
                        <Text style={styles.username}>
                          @{employee.username}
                        </Text>
                        <Text style={styles.employeeMeta}>
                          Current role:{" "}
                          {employee.role === "manager" ? "Manager" : "Salesman"}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.statusBadge,
                          !isActive && styles.inactiveBadge,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            !isActive && styles.inactiveText,
                          ]}
                        >
                          {isActive ? "ACTIVE" : "INACTIVE"}
                        </Text>
                      </View>
                    </View>

                    <View>
                      <Text style={styles.roleLabel}>CHANGE ROLE</Text>
                      <View style={styles.roleOptions}>
                        {(["manager", "salesman"] as const).map((role) => {
                          const selected = employee.role === role;

                          return (
                            <Pressable
                              key={role}
                              disabled={isBusy || selected || !isActive}
                              onPress={() => changeEmployeeRole(employee, role)}
                              style={[
                                styles.roleButton,
                                selected && styles.roleSelected,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.roleText,
                                  selected && styles.roleTextSelected,
                                ]}
                              >
                                {role === "manager" ? "Manager" : "Salesman"}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>

                    <View style={styles.managementActions}>
                      <Pressable
                        disabled={isBusy}
                        onPress={() => toggleEmployeeStatus(employee)}
                        style={[
                          styles.managementButton,
                          !isActive && styles.approveButton,
                          isActive && styles.deactivateButton,
                        ]}
                      >
                        {isBusy ? (
                          <ActivityIndicator
                            size="small"
                            color={colors.primary}
                          />
                        ) : (
                          <>
                            <Power
                              size={15}
                              color={isActive ? colors.danger : colors.success}
                            />
                            <Text
                              style={[
                                styles.managementButtonText,
                                isActive && styles.deactivateText,
                                !isActive && styles.approveText,
                              ]}
                            >
                              {isActive
                                ? "Deactivate account"
                                : "Activate account"}
                            </Text>
                          </>
                        )}
                      </Pressable>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
