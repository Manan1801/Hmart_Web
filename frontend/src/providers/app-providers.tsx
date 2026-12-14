"use client";

import { Provider as ReduxProvider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { store } from "../store";

// Note: the storefront and admin use Supabase auth (see useAuth). The delivery
// portal restores its own Express API session in app/delivery/layout.tsx.
// Rendering is no longer blocked on an Express /auth/refresh call, which left
// the server-rendered HTML empty and the site blank whenever that API was slow
// or unreachable.

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </ReduxProvider>
  );
}
