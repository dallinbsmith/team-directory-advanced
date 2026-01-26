/**
 * @jest-environment jsdom
 */
import { renderHook, waitFor, act } from "@testing-library/react";
import { useSquadsQuery } from "../useSquadsQuery";
import { createWrapper, mockSquad } from "@/lib/test-utils";

jest.mock("@/lib/api", () => ({
  getSquads: jest.fn(),
  createSquad: jest.fn(),
  deleteSquad: jest.fn(),
  renameSquad: jest.fn(),
}));

jest.mock("@/hooks/useAuth", () => ({
  useAuth: jest.fn(() => ({
    isAuthenticated: true,
    isLoading: false,
    user: null,
  })),
}));

jest.mock("@/lib/query-utils", () => ({
  refetchQueries: jest.fn().mockResolvedValue(undefined),
  queryKeyGroups: {
    squadRelated: jest.fn(() => [["squads"]]),
  },
}));

import { getSquads, createSquad, deleteSquad, renameSquad } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

const mockGetSquads = getSquads as jest.MockedFunction<typeof getSquads>;
const mockCreateSquad = createSquad as jest.MockedFunction<typeof createSquad>;
const mockDeleteSquad = deleteSquad as jest.MockedFunction<typeof deleteSquad>;
const mockRenameSquad = renameSquad as jest.MockedFunction<typeof renameSquad>;
const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

const mockSquadData = [
  { id: 1, name: "Frontend Team", members: [] },
  { id: 2, name: "Backend Team", members: [] },
];

describe("useSquadsQuery", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: null,
    });
  });

  it("returns empty array initially while loading", () => {
    mockGetSquads.mockImplementation(() => new Promise(() => {})); // Never resolves

    const { result } = renderHook(() => useSquadsQuery(), {
      wrapper: createWrapper(),
    });

    expect(result.current.squads).toEqual([]);
    expect(result.current.isLoading).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it("returns squads when query succeeds", async () => {
    mockGetSquads.mockResolvedValue(mockSquadData);

    const { result } = renderHook(() => useSquadsQuery(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.squads).toEqual(mockSquadData);
    expect(result.current.error).toBeNull();
  });

  it("returns error when query fails", async () => {
    mockGetSquads.mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useSquadsQuery(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.squads).toEqual([]);
    expect(result.current.error).toBe("Network error");
  });

  it("does not fetch when not authenticated", async () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      user: null,
    });

    const { result } = renderHook(() => useSquadsQuery(), {
      wrapper: createWrapper(),
    });

    expect(result.current.isLoading).toBe(false);
    expect(mockGetSquads).not.toHaveBeenCalled();
  });

  it("respects enabled option", async () => {
    const { result } = renderHook(() => useSquadsQuery({ enabled: false }), {
      wrapper: createWrapper(),
    });

    expect(result.current.isLoading).toBe(false);
    expect(mockGetSquads).not.toHaveBeenCalled();
  });

  it("provides refetch function", async () => {
    mockGetSquads.mockResolvedValue(mockSquadData);

    const { result } = renderHook(() => useSquadsQuery(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(typeof result.current.refetch).toBe("function");
  });

  describe("addSquad mutation", () => {
    it("adds a new squad", async () => {
      const newSquad = { id: 3, name: "New Squad", members: [] };
      mockGetSquads.mockResolvedValue(mockSquadData);
      mockCreateSquad.mockResolvedValue(newSquad);

      const { result } = renderHook(() => useSquadsQuery(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        const created = await result.current.addSquad("New Squad");
        expect(created).toEqual(newSquad);
      });

      expect(mockCreateSquad).toHaveBeenCalledWith("New Squad");
    });
  });

  describe("updateSquad mutation", () => {
    it("updates squad name with optimistic update", async () => {
      const renamedSquad = { id: 1, name: "Renamed Team", members: [] };
      mockGetSquads.mockResolvedValue(mockSquadData);
      mockRenameSquad.mockResolvedValue(renamedSquad);

      const { result } = renderHook(() => useSquadsQuery(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        await result.current.updateSquad(1, "Renamed Team");
      });

      expect(mockRenameSquad).toHaveBeenCalledWith(1, "Renamed Team");
    });
  });

  describe("removeSquad mutation", () => {
    it("removes squad with optimistic update", async () => {
      mockGetSquads.mockResolvedValue(mockSquadData);
      mockDeleteSquad.mockResolvedValue(undefined);

      const { result } = renderHook(() => useSquadsQuery(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        await result.current.removeSquad(1);
      });

      expect(mockDeleteSquad).toHaveBeenCalledWith(1);
    });
  });

  it("tracks isMutating state", async () => {
    mockGetSquads.mockResolvedValue(mockSquadData);
    mockCreateSquad.mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(() => resolve({ id: 3, name: "New", members: [] }), 100),
        ),
    );

    const { result } = renderHook(() => useSquadsQuery(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isMutating).toBe(false);

    let mutationPromise: Promise<unknown>;
    act(() => {
      mutationPromise = result.current.addSquad("New");
    });

    await waitFor(() => {
      expect(result.current.isMutating).toBe(true);
    });

    await act(async () => {
      await mutationPromise;
    });

    await waitFor(() => {
      expect(result.current.isMutating).toBe(false);
    });
  });
});
