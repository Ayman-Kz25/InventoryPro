
import { Stack } from "expo-router";

import { ThemeProvider } from "../context/ThemeContext";
import { InventoryProvider } from "../context/InventoryContext";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <InventoryProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </InventoryProvider>
    </ThemeProvider>
  );
}
