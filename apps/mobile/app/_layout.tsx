// ──────────────────────────────────────────────────────────────
// app/_layout.tsx
// Root layout wrapping the entire app with providers:
//   1. Redux Provider (client state)
//   2. QueryClientProvider (server state)
//   3. Socket connection (realtime)
//   4. Auth gate (redirect unauthenticated users to login)
// ──────────────────────────────────────────────────────────────

import React, { useEffect, useState } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Provider } from "react-redux";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";
import { store, hydrate, useAppSelector } from "../src/store";
import { loadToken } from "../src/api/client";
import { useSocket } from "../src/socket/useSocket";
import { colors } from "../src/theme";

// ─── Single QueryClient instance ────────────────────────────
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 10_000,
    },
  },
});

// ─── Auth gate: redirects based on login state ──────────────

function AuthGate({ children }: { children: React.ReactNode }) {
  const segments = useSegments();
  const router = useRouter();
  const token = useAppSelector((s) => s.auth.token);
  const isHydrated = useAppSelector((s) => s.auth.isHydrated);

  useEffect(() => {
    if (!isHydrated) return; // wait for SecureStore to load

    const inAuthGroup = segments[0] === "auth";

    if (!token && !inAuthGroup) {
      // Not logged in and not on auth screen → redirect to login
      router.replace("/auth/login");
    } else if (token && inAuthGroup) {
      // Logged in but on auth screen → redirect to home
      router.replace("/");
    }
  }, [token, segments, isHydrated]);

  return <>{children}</>;
}

// ─── Socket initialiser (runs when authed) ──────────────────

function SocketInit() {
  useSocket();
  return null;
}

// ─── Inner layout (needs Redux context) ─────────────────────

function InnerLayout() {
  const [ready, setReady] = useState(false);

  // Hydrate auth state from SecureStore on app boot
  useEffect(() => {
    (async () => {
      const token = await loadToken();
      let user = null;
      try {
        const raw = await SecureStore.getItemAsync("user");
        if (raw) user = JSON.parse(raw);
      } catch {
        /* ignore parse errors */
      }
      store.dispatch(hydrate({ token, user }));
      setReady(true);
    })();
  }, []);

  if (!ready) return null; // splash screen would show here

  return (
    <QueryClientProvider client={queryClient}>
      <AuthGate>
        <SocketInit />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
            headerTitleStyle: { fontWeight: "600" },
            contentStyle: { backgroundColor: colors.surface },
          }}
        >
          <Stack.Screen
            name="(tabs)"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="auth/login"
            options={{ title: "Login", headerShown: false }}
          />
          <Stack.Screen
            name="auth/register"
            options={{ title: "Register", headerShown: false }}
          />
          <Stack.Screen
            name="products/[id]"
            options={{ title: "Product Details" }}
          />
          <Stack.Screen
            name="checkout"
            options={{ title: "Checkout" }}
          />
          <Stack.Screen
            name="orders/[id]"
            options={{ title: "Order Tracking" }}
          />
        </Stack>
      </AuthGate>
    </QueryClientProvider>
  );
}

// ─── Root: wrap everything in Redux Provider ────────────────

export default function RootLayout() {
  return (
    <Provider store={store}>
      <StatusBar style="dark" />
      <InnerLayout />
    </Provider>
  );
}
