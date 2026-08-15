import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../lib/auth-context";
import { ChallengeWatcher } from "../lib/challenge-watcher";
import { InfoButton } from "../components/InfoButton";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SafeAreaProvider>
          <StatusBar style="auto" />
          <ChallengeWatcher />
          <Stack
            screenOptions={{
              headerTitleStyle: { fontWeight: "600" },
              headerRight: () => <InfoButton />,
              headerBackButtonDisplayMode: "minimal",
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="welcome" options={{ headerShown: false }} />
            <Stack.Screen name="sign-in" options={{ title: "Sign in" }} />
            <Stack.Screen name="create-family" options={{ title: "Your family" }} />
            <Stack.Screen name="join-family" options={{ title: "Join a family" }} />
            <Stack.Screen name="home" options={{ title: "ChoreMeUp", headerBackVisible: false }} />
            <Stack.Screen name="add-chore" options={{ title: "New chore" }} />
            <Stack.Screen name="chore/[id]" options={{ title: "Chore" }} />
            <Stack.Screen name="edit-chore/[id]" options={{ title: "Edit chore" }} />
            <Stack.Screen name="scores" options={{ title: "Leaderboard" }} />
            <Stack.Screen
              name="info"
              options={{ title: "How ChoreMeUp works", headerRight: () => null }}
            />
            <Stack.Screen
              name="challenge-results/[id]"
              options={{ headerShown: false, gestureEnabled: false }}
            />
          </Stack>
        </SafeAreaProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
