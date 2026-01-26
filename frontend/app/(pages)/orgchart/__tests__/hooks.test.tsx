import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { ReactNode } from "react";
import {
  orgChartKeys,
  useOrgChartDrafts,
  useOrgChartDraft,
  useCreateOrgChartDraft,
  useUpdateOrgChartDraft,
  useDeleteOrgChartDraft,
  useAddDraftChange,
  useRemoveDraftChange,
  usePublishDraft,
  useOrgTree,
  useSquads,
  useCreateSquad,
  useDeleteSquad,
  useDepartments,
  useDeleteDepartment,
} from "../hooks";
import * as actions from "../actions";

jest.mock("../actions");

const mockDraft = {
  id: 1,
  name: "Test Draft",
  description: "A test draft",
  changes: [],
  created_at: "2024-01-01",
  updated_at: "2024-01-01",
};

const mockDrafts = [mockDraft];

const mockOrgTree = [
  {
    user: {
      id: 1,
      first_name: "CEO",
      last_name: "Person",
    },
    children: [],
  },
];

const mockSquads = [
  { id: 1, name: "Alpha" },
  { id: 2, name: "Beta" },
];

const mockDepartments = ["Engineering", "Design", "Product"];

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

const createWrapper = (queryClient: QueryClient) => {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return Wrapper;
};

describe("orgchart hooks", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = createTestQueryClient();
  });

  afterEach(() => {
    queryClient.clear();
  });

  describe("orgChartKeys", () => {
    it("generates all key", () => {
      expect(orgChartKeys.all).toEqual(["orgChart"]);
    });

    it("generates drafts key", () => {
      expect(orgChartKeys.drafts()).toEqual(["orgChart", "drafts"]);
    });

    it("generates draft key with id", () => {
      expect(orgChartKeys.draft(123)).toEqual(["orgChart", "drafts", 123]);
    });

    it("generates tree key", () => {
      expect(orgChartKeys.tree()).toEqual(["orgChart", "tree"]);
    });

    it("generates squads key", () => {
      expect(orgChartKeys.squads()).toEqual(["orgChart", "squads"]);
    });

    it("generates departments key", () => {
      expect(orgChartKeys.departments()).toEqual(["orgChart", "departments"]);
    });
  });

  describe("useOrgChartDrafts", () => {
    it("fetches org chart drafts", async () => {
      (actions.getOrgChartDrafts as jest.Mock).mockResolvedValue(mockDrafts);

      const { result } = renderHook(() => useOrgChartDrafts(), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockDrafts);
      });

      expect(actions.getOrgChartDrafts).toHaveBeenCalled();
    });
  });

  describe("useOrgChartDraft", () => {
    it("fetches a single draft by id", async () => {
      (actions.getOrgChartDraft as jest.Mock).mockResolvedValue(mockDraft);

      const { result } = renderHook(() => useOrgChartDraft(1), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockDraft);
      });

      expect(actions.getOrgChartDraft).toHaveBeenCalledWith(1);
    });

    it("does not fetch when id is 0", () => {
      const { result } = renderHook(() => useOrgChartDraft(0), {
        wrapper: createWrapper(queryClient),
      });

      expect(result.current.fetchStatus).toBe("idle");
      expect(actions.getOrgChartDraft).not.toHaveBeenCalled();
    });
  });

  describe("useCreateOrgChartDraft", () => {
    it("creates a draft", async () => {
      (actions.createOrgChartDraft as jest.Mock).mockResolvedValue(mockDraft);

      const { result } = renderHook(() => useCreateOrgChartDraft(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync({
        name: "New Draft",
        description: "Description",
      });

      expect(actions.createOrgChartDraft).toHaveBeenCalledWith({
        name: "New Draft",
        description: "Description",
      });
    });
  });

  describe("useUpdateOrgChartDraft", () => {
    it("updates a draft", async () => {
      (actions.updateOrgChartDraft as jest.Mock).mockResolvedValue({
        ...mockDraft,
        name: "Updated",
      });

      const { result } = renderHook(() => useUpdateOrgChartDraft(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync({
        id: 1,
        data: { name: "Updated" },
      });

      expect(actions.updateOrgChartDraft).toHaveBeenCalledWith(1, {
        name: "Updated",
      });
    });
  });

  describe("useDeleteOrgChartDraft", () => {
    it("deletes a draft", async () => {
      (actions.deleteOrgChartDraft as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteOrgChartDraft(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync(1);

      expect(actions.deleteOrgChartDraft).toHaveBeenCalledWith(1);
    });
  });

  describe("useAddDraftChange", () => {
    it("adds a change to a draft", async () => {
      (actions.addDraftChange as jest.Mock).mockResolvedValue(mockDraft);

      const { result } = renderHook(() => useAddDraftChange(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync({
        draftId: 1,
        change: {
          user_id: 10,
          change_type: "update_supervisor",
          new_supervisor_id: 5,
        },
      });

      expect(actions.addDraftChange).toHaveBeenCalledWith(1, {
        user_id: 10,
        change_type: "update_supervisor",
        new_supervisor_id: 5,
      });
    });
  });

  describe("useRemoveDraftChange", () => {
    it("removes a change from a draft", async () => {
      (actions.removeDraftChange as jest.Mock).mockResolvedValue(mockDraft);

      const { result } = renderHook(() => useRemoveDraftChange(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync({
        draftId: 1,
        userId: 10,
      });

      expect(actions.removeDraftChange).toHaveBeenCalledWith(1, 10);
    });
  });

  describe("usePublishDraft", () => {
    it("publishes a draft", async () => {
      (actions.publishDraft as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => usePublishDraft(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync(1);

      expect(actions.publishDraft).toHaveBeenCalledWith(1);
    });
  });

  describe("useOrgTree", () => {
    it("fetches org tree", async () => {
      (actions.getOrgTree as jest.Mock).mockResolvedValue(mockOrgTree);

      const { result } = renderHook(() => useOrgTree(), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockOrgTree);
      });

      expect(actions.getOrgTree).toHaveBeenCalled();
    });
  });

  describe("useSquads", () => {
    it("fetches squads", async () => {
      (actions.getSquads as jest.Mock).mockResolvedValue(mockSquads);

      const { result } = renderHook(() => useSquads(), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockSquads);
      });

      expect(actions.getSquads).toHaveBeenCalled();
    });
  });

  describe("useCreateSquad", () => {
    it("creates a squad", async () => {
      (actions.createSquad as jest.Mock).mockResolvedValue({
        id: 3,
        name: "Gamma",
      });

      const { result } = renderHook(() => useCreateSquad(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync("Gamma");

      expect(actions.createSquad).toHaveBeenCalledWith("Gamma");
    });
  });

  describe("useDeleteSquad", () => {
    it("deletes a squad", async () => {
      (actions.deleteSquad as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteSquad(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync(1);

      expect(actions.deleteSquad).toHaveBeenCalledWith(1);
    });
  });

  describe("useDepartments", () => {
    it("fetches departments", async () => {
      (actions.getDepartments as jest.Mock).mockResolvedValue(mockDepartments);

      const { result } = renderHook(() => useDepartments(), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockDepartments);
      });

      expect(actions.getDepartments).toHaveBeenCalled();
    });
  });

  describe("useDeleteDepartment", () => {
    it("deletes a department", async () => {
      (actions.deleteDepartment as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteDepartment(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync("Engineering");

      expect(actions.deleteDepartment).toHaveBeenCalledWith("Engineering");
    });
  });
});
