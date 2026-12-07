import { Stack } from "expo-router";

import { ThemeProvider } from "../context/ThemeContext";
import { InventoryProvider } from "../context/InventoryContext";
import { SalesProvider } from "../context/SalesContext";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <InventoryProvider>
        <SalesProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </SalesProvider>
      </InventoryProvider>
    </ThemeProvider>
  );
}
