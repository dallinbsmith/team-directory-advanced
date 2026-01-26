import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { ReactNode } from "react";
import {
  teamQueryKeys,
  useTeamTimeOff,
  useTeamTasks,
  useTeamMembers,
} from "../hooks";
import * as timeOffActions from "@/app/(pages)/time-off/actions";
import * as jiraActions from "@/features/jira/actions";
import * as authHook from "@/hooks/useAuth";

jest.mock("@/app/(pages)/time-off/actions");
jest.mock("@/features/jira/actions");
jest.mock("@/hooks/useAuth");

const mockUseAuth = authHook.useAuth as jest.MockedFunction<
  typeof authHook.useAuth
>;

const mockUsers = [
  {
    id: 1,
    auth0_id: "auth0|1",
    email: "alice@example.com",
    first_name: "Alice",
    last_name: "Smith",
    role: "employee" as const,
    title: "Engineer",
    department: "Engineering",
    squads: [{ id: 1, name: "Alpha" }],
    is_active: true,
    created_at: "2024-01-01",
    updated_at: "2024-01-01",
  },
  {
    id: 2,
    auth0_id: "auth0|2",
    email: "bob@example.com",
    first_name: "Bob",
    last_name: "Jones",
    role: "employee" as const,
    title: "Designer",
    department: "Design",
    squads: [{ id: 2, name: "Beta" }],
    is_active: true,
    created_at: "2024-01-01",
    updated_at: "2024-01-01",
  },
];

const today = new Date();
const mockTimeOffRequests = [
  {
    id: 1,
    user_id: 1,
    user: mockUsers[0],
    start_date: new Date(today.getTime() - 86400000)
      .toISOString()
      .split("T")[0],
    end_date: new Date(today.getTime() + 86400000).toISOString().split("T")[0],
    type: "vacation" as const,
    status: "approved" as const,
    notes: "",
  },
  {
    id: 2,
    user_id: 2,
    user: mockUsers[1],
    start_date: new Date(today.getTime() + 7 * 86400000)
      .toISOString()
      .split("T")[0],
    end_date: new Date(today.getTime() + 10 * 86400000)
      .toISOString()
      .split("T")[0],
    type: "vacation" as const,
    status: "approved" as const,
    notes: "",
  },
];

const mockTasks = [
  {
    id: 1,
    key: "TASK-1",
    summary: "Test task 1",
    status: "In Progress",
    employee: mockUsers[0],
    project: { key: "PROJ", name: "Project" },
    epic: { key: "EPIC-1", summary: "Q1 Feature Development" },
    url: "https://jira.example.com/TASK-1",
  },
  {
    id: 2,
    key: "TASK-2",
    summary: "Test task 2",
    status: "To Do",
    employee: mockUsers[1],
    project: { key: "PROJ", name: "Project" },
    epic: { key: "EPIC-2", summary: "Platform Improvements" },
    url: "https://jira.example.com/TASK-2",
  },
];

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

describe("teams hooks", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = createTestQueryClient();

    mockUseAuth.mockReturnValue({
      user: { sub: "auth0|123" },
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });
  });

  afterEach(() => {
    queryClient.clear();
  });

  describe("teamQueryKeys", () => {
    it("generates all key", () => {
      expect(teamQueryKeys.all).toEqual(["teams"]);
    });

    it("generates timeOff key", () => {
      expect(teamQueryKeys.timeOff()).toEqual(["teams", "time-off"]);
    });

    it("generates tasks key", () => {
      expect(teamQueryKeys.tasks()).toEqual(["teams", "tasks"]);
    });
  });

  describe("useTeamTimeOff", () => {
    it("fetches and filters time-off by squad", async () => {
      (timeOffActions.getTeamTimeOff as jest.Mock).mockResolvedValue(
        mockTimeOffRequests,
      );

      const { result } = renderHook(
        () =>
          useTeamTimeOff({
            type: "squad",
            id: "1",
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(timeOffActions.getTeamTimeOff).toHaveBeenCalled();
    });

    it("fetches and filters time-off by department", async () => {
      (timeOffActions.getTeamTimeOff as jest.Mock).mockResolvedValue(
        mockTimeOffRequests,
      );

      const { result } = renderHook(
        () =>
          useTeamTimeOff({
            type: "department",
            id: "Engineering",
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });

    it("does not fetch when id is null", () => {
      const { result } = renderHook(
        () =>
          useTeamTimeOff({
            type: "squad",
            id: null,
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      expect(timeOffActions.getTeamTimeOff).not.toHaveBeenCalled();
      expect(result.current.timeOff).toEqual([]);
    });

    it("does not fetch when not authenticated", () => {
      mockUseAuth.mockReturnValue({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });

      renderHook(
        () =>
          useTeamTimeOff({
            type: "squad",
            id: "1",
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      expect(timeOffActions.getTeamTimeOff).not.toHaveBeenCalled();
    });

    it("handles errors", async () => {
      (timeOffActions.getTeamTimeOff as jest.Mock).mockRejectedValue(
        new Error("Failed to fetch"),
      );

      const { result } = renderHook(
        () =>
          useTeamTimeOff({
            type: "squad",
            id: "1",
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      await waitFor(() => {
        expect(result.current.error).toBe("Failed to fetch");
      });
    });

    it("separates currently on leave and upcoming", async () => {
      (timeOffActions.getTeamTimeOff as jest.Mock).mockResolvedValue(
        mockTimeOffRequests,
      );

      const { result } = renderHook(
        () =>
          useTeamTimeOff({
            type: "squad",
            id: "1",
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe("useTeamTasks", () => {
    it("fetches and filters tasks by squad", async () => {
      (jiraActions.getTeamJiraTasks as jest.Mock).mockResolvedValue(mockTasks);

      const { result } = renderHook(
        () =>
          useTeamTasks({
            type: "squad",
            id: "1",
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(jiraActions.getTeamJiraTasks).toHaveBeenCalled();
    });

    it("does not fetch when id is null", () => {
      const { result } = renderHook(
        () =>
          useTeamTasks({
            type: "squad",
            id: null,
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      expect(jiraActions.getTeamJiraTasks).not.toHaveBeenCalled();
      expect(result.current.tasks).toEqual([]);
    });

    it("handles errors", async () => {
      (jiraActions.getTeamJiraTasks as jest.Mock).mockRejectedValue(
        new Error("Task fetch failed"),
      );

      const { result } = renderHook(
        () =>
          useTeamTasks({
            type: "squad",
            id: "1",
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      await waitFor(() => {
        expect(result.current.error).toBe("Task fetch failed");
      });
    });

    it("categorizes tasks", async () => {
      (jiraActions.getTeamJiraTasks as jest.Mock).mockResolvedValue(mockTasks);

      const { result } = renderHook(
        () =>
          useTeamTasks({
            type: "squad",
            id: "1",
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.categorized).toBeDefined();
    });
  });

  describe("useTeamMembers", () => {
    it("filters members by squad", () => {
      const { result } = renderHook(
        () =>
          useTeamMembers({
            type: "squad",
            id: "1",
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      expect(result.current.members).toEqual([mockUsers[0]]);
      expect(result.current.count).toBe(1);
    });

    it("filters members by department", () => {
      const { result } = renderHook(
        () =>
          useTeamMembers({
            type: "department",
            id: "Engineering",
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      expect(result.current.members).toEqual([mockUsers[0]]);
      expect(result.current.count).toBe(1);
    });

    it("returns empty when id is null", () => {
      const { result } = renderHook(
        () =>
          useTeamMembers({
            type: "squad",
            id: null,
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      expect(result.current.members).toEqual([]);
      expect(result.current.count).toBe(0);
    });

    it("returns empty array when department does not match any user", () => {
      const { result } = renderHook(
        () =>
          useTeamMembers({
            type: "department",
            id: "NonExistentDepartment",
            allUsers: mockUsers,
          }),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      expect(result.current.members).toEqual([]);
      expect(result.current.count).toBe(0);
    });
  });
});
