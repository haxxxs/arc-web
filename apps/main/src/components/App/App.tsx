import { BrowserRouter as Router } from "react-router-dom";

import { keepPreviousData, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SDKProvider } from "@telegram-apps/sdk-react";
import { NuqsAdapter } from "nuqs/adapters/react-router";

import { ErrorBoundary, ErrorBoundaryError } from "@/components/ErrorBoundary";

import { AuthLayer } from "./AuthLayer";
import { I18NLayer } from "./I18NLayer";
import { MainRoutes } from "./Routes";
import { TMALayer } from "./TMALayer";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000, // 30 sec
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      placeholderData: keepPreviousData,
    },
  },
});

export const App = () => (
  <ErrorBoundary fallback={ErrorBoundaryError}>
    <SDKProvider>
      <QueryClientProvider client={queryClient}>
        <TMALayer>
          <I18NLayer>
            <AuthLayer>
              <NuqsAdapter>
                <Router>
                  <MainRoutes />
                </Router>
              </NuqsAdapter>
            </AuthLayer>
          </I18NLayer>
        </TMALayer>
      </QueryClientProvider>
    </SDKProvider>
  </ErrorBoundary>
);
