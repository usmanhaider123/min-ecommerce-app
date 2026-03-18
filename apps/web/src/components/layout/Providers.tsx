"use client";

// ──────────────────────────────────────────────────────────────
// src/components/layout/Providers.tsx
// Client-side providers wrapper.
//
// Next.js 15 App Router requires client-side providers to be
// in a separate "use client" component. This wraps the app in:
//   1. Redux Provider (client state)
//   2. TanStack QueryClientProvider (server state)
//   3. Socket connection (via useSocket hook)
//   4. Toast notifications
// ──────────────────────────────────────────────────────────────

import { ReactNode, useState } from "react";
import { Provider as ReduxProvider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { store } from "@/store";
import { useSocket } from "@/hooks/useSocket";
import { Navbar } from "./Navbar";
import { CartDrawer } from "@/components/cart/CartDrawer";

/** Inner component that uses hooks (must be inside Redux provider) */
function AppShell({ children }: { children: ReactNode }) {
  // Establish socket connection (auto-connects when logged in)
  useSocket();

  return (
    <>
      <Navbar />
      <CartDrawer />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  // Create QueryClient in state to prevent re-creation on re-renders
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 10_000,    // data is "fresh" for 10 seconds
            retry: 1,             // retry failed requests once
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppShell>{children}</AppShell>
        <Toaster
          position="bottom-right"
          toastOptions={{
            className: "!bg-surface-800 !text-white !text-sm !rounded-xl !shadow-lg",
            duration: 3000,
          }}
        />
      </QueryClientProvider>
    </ReduxProvider>
  );
}
