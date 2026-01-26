import React, { ReactElement, ReactNode } from "react";
import { render, RenderOptions, RenderResult } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createTestQueryClient } from "./query-wrapper";

type CustomRenderOptions = Omit<RenderOptions, "wrapper"> & {
  queryClient?: QueryClient;
  initialPath?: string;
  withQueryClient?: boolean;
};

type CustomRenderResult = RenderResult & {
  queryClient: QueryClient;
};

const createAllProviders = (options: {
  queryClient: QueryClient;
  withQueryClient: boolean;
}) => {
  const { queryClient, withQueryClient } = options;

  const AllProviders = ({ children }: { children: ReactNode }) => {
    if (withQueryClient) {
      return (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      );
    }
    return <>{children}</>;
  };

  AllProviders.displayName = "TestProviders";
  return AllProviders;
};

export const customRender = (
  ui: ReactElement,
  options: CustomRenderOptions = {},
): CustomRenderResult => {
  const {
    queryClient = createTestQueryClient(),
    withQueryClient = true,
    ...renderOptions
  } = options;

  const Wrapper = createAllProviders({ queryClient, withQueryClient });

  const result = render(ui, { wrapper: Wrapper, ...renderOptions });

  return {
    ...result,
    queryClient,
  };
};

export * from "@testing-library/react";

export { customRender as render };
