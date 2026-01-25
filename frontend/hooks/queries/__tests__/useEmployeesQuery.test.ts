/**
 * @jest-environment jsdom
 */
import { renderHook, waitFor } from "@testing-library/react";
import { useEmployeesQuery, useEmployeeQuery } from "../useEmployeesQuery";
import { createWrapper, mockEmployee, mockSupervisor } from "@/lib/test-utils";

// Mock the API module
jest.mock("@/lib/api", () => ({
  getEmployees: jest.fn(),
  getEmployeeGraphQL: jest.fn(),
}));

// Mock the auth hook
jest.mock("@/hooks/useAuth", () => ({
  useAuth: jest.fn(() => ({
    isAuthenticated: true,
    isLoading: false,
    user: null,
  })),
}));

import { getEmployees, getEmployeeGraphQL } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

const mockGetEmployees = getEmployees as jest.MockedFunction<typeof getEmployees>;
const mockGetEmployeeGraphQL = getEmployeeGraphQL as jest.MockedFunction<typeof getEmployeeGraphQL>;
const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("useEmployeesQuery", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: null,
    });
  });

  it("returns empty array initially while loading", () => {
    mockGetEmployees.mockImplementation(() => new Promise(() => {})); // Never resolves

    const { result } = renderHook(() => useEmployeesQuery(), {
      wrapper: createWrapper(),
    });

    expect(result.current.employees).toEqual([]);
    expect(result.current.isLoading).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it("returns employees when query succeeds", async () => {
    const mockData = [mockEmployee, mockSupervisor];
    mockGetEmployees.mockResolvedValue(mockData);

    const { result } = renderHook(() => useEmployeesQuery(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.employees).toEqual(mockData);
    expect(result.current.error).toBeNull();
  });

  it("returns error when query fails", async () => {
    mockGetEmployees.mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useEmployeesQuery(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.employees).toEqual([]);
    expect(result.current.error).toBe("Network error");
  });

  it("does not fetch when not authenticated", async () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      user: null,
    });

    const { result } = renderHook(() => useEmployeesQuery(), {
      wrapper: createWrapper(),
    });

    // Should not be loading since query is disabled
    expect(result.current.isLoading).toBe(false);
    expect(mockGetEmployees).not.toHaveBeenCalled();
  });

  it("respects enabled option", async () => {
    const { result } = renderHook(
      () => useEmployeesQuery({ enabled: false }),
      { wrapper: createWrapper() }
    );

    expect(result.current.isLoading).toBe(false);
    expect(mockGetEmployees).not.toHaveBeenCalled();
  });

  it("provides refetch function", async () => {
    mockGetEmployees.mockResolvedValue([mockEmployee]);

    const { result } = renderHook(() => useEmployeesQuery(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(typeof result.current.refetch).toBe("function");
  });

  it("provides invalidate function", async () => {
    mockGetEmployees.mockResolvedValue([mockEmployee]);

    const { result } = renderHook(() => useEmployeesQuery(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(typeof result.current.invalidate).toBe("function");
  });
});

describe("useEmployeeQuery", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: null,
    });
  });

  it("returns null initially while loading", () => {
    mockGetEmployeeGraphQL.mockImplementation(() => new Promise(() => {}));

    const { result } = renderHook(
      () => useEmployeeQuery({ id: 1 }),
      { wrapper: createWrapper() }
    );

    expect(result.current.employee).toBeNull();
    expect(result.current.isLoading).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it("returns employee when query succeeds", async () => {
    mockGetEmployeeGraphQL.mockResolvedValue(mockEmployee);

    const { result } = renderHook(
      () => useEmployeeQuery({ id: 1 }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.employee).toEqual(mockEmployee);
    expect(result.current.error).toBeNull();
  });

  it("returns error when query fails", async () => {
    mockGetEmployeeGraphQL.mockRejectedValue(new Error("Not found"));

    const { result } = renderHook(
      () => useEmployeeQuery({ id: 999 }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.employee).toBeNull();
    expect(result.current.error).toBe("Not found");
  });

  it("does not fetch when id is invalid", () => {
    const { result } = renderHook(
      () => useEmployeeQuery({ id: 0 }),
      { wrapper: createWrapper() }
    );

    expect(mockGetEmployeeGraphQL).not.toHaveBeenCalled();
  });

  it("does not fetch when not authenticated", () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      user: null,
    });

    const { result } = renderHook(
      () => useEmployeeQuery({ id: 1 }),
      { wrapper: createWrapper() }
    );

    expect(mockGetEmployeeGraphQL).not.toHaveBeenCalled();
  });
});
