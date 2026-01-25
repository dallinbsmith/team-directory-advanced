"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, RenderOptions } from "@testing-library/react";
import { ReactElement, ReactNode } from "react";

/**
 * Creates a new QueryClient configured for testing.
 * Disables retries and logging to keep tests fast and clean.
 */
export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        staleTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

type WrapperProps = {
  children: ReactNode;
}

/**
 * Creates a wrapper component with a fresh QueryClient for each test.
 */
export const createWrapper = () => {
  const queryClient = createTestQueryClient();
  const TestWrapper = ({ children }: WrapperProps) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  TestWrapper.displayName = "TestWrapper";
  return TestWrapper;
};

/**
 * Custom render function that includes QueryClientProvider.
 * Use this instead of @testing-library/react's render for components
 * that use React Query hooks.
 */
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">
) => {
  const Wrapper = createWrapper();
  return render(ui, { wrapper: Wrapper, ...options });
};

// Re-export everything from testing library
export * from "@testing-library/react";
export { customRender as render };

/**
 * Mock user data for testing
 */
export const mockUser = {
  id: 1,
  email: "test@example.com",
  first_name: "Test",
  last_name: "User",
  role: "admin" as const,
  title: "Software Engineer",
  department: "Engineering",
  is_active: true,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
};

export const mockEmployee = {
  ...mockUser,
  id: 2,
  email: "employee@example.com",
  first_name: "Employee",
  last_name: "User",
  role: "employee" as const,
};

export const mockSupervisor = {
  ...mockUser,
  id: 3,
  email: "supervisor@example.com",
  first_name: "Supervisor",
  last_name: "User",
  role: "supervisor" as const,
};

/**
 * Mock squad data for testing
 */
export const mockSquad = {
  id: 1,
  name: "Test Squad",
  members: [mockUser, mockEmployee],
};

/**
 * Helper to wait for queries to complete
 */
export const waitForQueries = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Creates a mock fetch function that returns the given data.
 * Useful for mocking API responses in tests.
 */
export const mockFetch = (data: unknown, status = 200) => {
  return jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  });
};

/**
 * Creates a mock fetch function that throws an error.
 */
export const mockFetchError = (message = "Network error") => {
  return jest.fn().mockRejectedValue(new Error(message));
};
