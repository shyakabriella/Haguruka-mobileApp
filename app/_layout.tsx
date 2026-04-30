import "react-native-reanimated";
import "../global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LanguageProvider } from "../Providers/LanguageContext";
import { ReportProvider } from "../Providers/ReportContext";

export default function RootLayout() {
  return (
    <LanguageProvider>
      <ReportProvider>
        <Stack
          initialRouteName="(auth)"
          screenOptions={{
            headerShown: false,
            animation: "fade",
          }}
        >
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="case-details" />
        </Stack>

        <StatusBar style="auto" />
      </ReportProvider>
    </LanguageProvider>
  );
}