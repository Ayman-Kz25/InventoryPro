import { Redirect, Stack, useSegments } from "expo-router";

import { ThemeProvider } from "../context/ThemeContext";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { InventoryProvider } from "../context/InventoryContext";
import { SalesProvider } from "../context/SalesContext";
import LoadingScreen from "../components/LoadingScreen";

function AppProviders() {
  return (
    <InventoryProvider>
      <SalesProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </SalesProvider>
    </InventoryProvider>
  );
}

function RootNavigator() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const currentRoute = segments[0];

  if (isLoading) {
    return <LoadingScreen message="Restoring your session..." />;
  }

  if (!user) {
    if (currentRoute !== "login" && currentRoute !== "register") {
      return <Redirect href="/login" />;
    }

    return <Stack screenOptions={{ headerShown: false }} />;
  }

  if (user.approvalStatus !== "approved") {
    if (currentRoute !== "pending") {
      return <Redirect href="/pending" />;
    }

    return <Stack screenOptions={{ headerShown: false }} />;
  }

  if (
    currentRoute === "login" ||
    currentRoute === "register" ||
    currentRoute === "pending"
  ) {
    return <Redirect href="/" />;
  }

  return <AppProviders />;
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}
