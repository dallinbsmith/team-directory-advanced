import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { ReactNode } from "react";
import {
  calendarKeys,
  useCalendarEvents,
  useCalendarEventsWithMetadata,
  useTask,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useMeeting,
  useCreateMeeting,
  useUpdateMeeting,
  useDeleteMeeting,
  useRespondToMeeting,
} from "../hooks";
import * as actions from "../actions";

jest.mock("../actions");

const mockCalendarEvents = [
  {
    id: 1,
    title: "Test Event",
    start: "2024-01-15T10:00:00Z",
    end: "2024-01-15T11:00:00Z",
    type: "meeting",
  },
];

const mockTask = {
  id: 1,
  title: "Test Task",
  description: "Test description",
  due_date: "2024-01-20",
  status: "pending",
};

const mockMeeting = {
  id: 1,
  title: "Test Meeting",
  start_time: "2024-01-15T10:00:00Z",
  end_time: "2024-01-15T11:00:00Z",
};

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

describe("calendar hooks", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = createTestQueryClient();
  });

  afterEach(() => {
    queryClient.clear();
  });

  describe("calendarKeys", () => {
    it("generates all key", () => {
      expect(calendarKeys.all).toEqual(["calendar"]);
    });

    it("generates events key with dates", () => {
      const start = new Date("2024-01-01");
      const end = new Date("2024-01-31");
      const key = calendarKeys.events(start, end);
      expect(key).toEqual([
        "calendar",
        "events",
        start.toISOString(),
        end.toISOString(),
        "self",
      ]);
    });

    it("generates events key with userId", () => {
      const start = new Date("2024-01-01");
      const end = new Date("2024-01-31");
      const key = calendarKeys.events(start, end, 123);
      expect(key).toEqual([
        "calendar",
        "events",
        start.toISOString(),
        end.toISOString(),
        123,
      ]);
    });

    it("generates eventsWithMetadata key", () => {
      const start = new Date("2024-01-01");
      const end = new Date("2024-01-31");
      const key = calendarKeys.eventsWithMetadata(start, end);
      expect(key).toEqual([
        "calendar",
        "eventsWithMetadata",
        start.toISOString(),
        end.toISOString(),
        "self",
      ]);
    });

    it("generates eventsWithMetadata key with userId", () => {
      const start = new Date("2024-01-01");
      const end = new Date("2024-01-31");
      const key = calendarKeys.eventsWithMetadata(start, end, 456);
      expect(key).toEqual([
        "calendar",
        "eventsWithMetadata",
        start.toISOString(),
        end.toISOString(),
        456,
      ]);
    });

    it("generates tasks key", () => {
      expect(calendarKeys.tasks).toEqual(["calendar", "tasks"]);
    });

    it("generates task key with id", () => {
      expect(calendarKeys.task(123)).toEqual(["calendar", "tasks", 123]);
    });

    it("generates meetings key", () => {
      expect(calendarKeys.meetings).toEqual(["calendar", "meetings"]);
    });

    it("generates meeting key with id", () => {
      expect(calendarKeys.meeting(456)).toEqual(["calendar", "meetings", 456]);
    });
  });

  describe("useCalendarEvents", () => {
    it("fetches calendar events", async () => {
      (actions.getCalendarEvents as jest.Mock).mockResolvedValue(
        mockCalendarEvents,
      );

      const start = new Date("2024-01-01");
      const end = new Date("2024-01-31");

      const { result } = renderHook(() => useCalendarEvents(start, end), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockCalendarEvents);
      });

      expect(actions.getCalendarEvents).toHaveBeenCalledWith(
        start,
        end,
        undefined,
      );
    });
  });

  describe("useCalendarEventsWithMetadata", () => {
    it("fetches calendar events with metadata", async () => {
      const mockEventsWithMetadata = {
        events: mockCalendarEvents,
        metadata: { count: 1 },
      };
      (actions.getCalendarEventsWithMetadata as jest.Mock).mockResolvedValue(
        mockEventsWithMetadata,
      );

      const start = new Date("2024-01-01");
      const end = new Date("2024-01-31");

      const { result } = renderHook(
        () => useCalendarEventsWithMetadata(start, end),
        {
          wrapper: createWrapper(queryClient),
        },
      );

      await waitFor(() => {
        expect(result.current.data).toEqual(mockEventsWithMetadata);
      });
    });
  });

  describe("useTask", () => {
    it("fetches task by id", async () => {
      (actions.getTask as jest.Mock).mockResolvedValue(mockTask);

      const { result } = renderHook(() => useTask(1), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockTask);
      });

      expect(actions.getTask).toHaveBeenCalledWith(1);
    });

    it("does not fetch when id is 0", () => {
      const { result } = renderHook(() => useTask(0), {
        wrapper: createWrapper(queryClient),
      });

      expect(result.current.fetchStatus).toBe("idle");
      expect(actions.getTask).not.toHaveBeenCalled();
    });

    it("does not fetch when id is negative", () => {
      const { result } = renderHook(() => useTask(-1), {
        wrapper: createWrapper(queryClient),
      });

      expect(result.current.fetchStatus).toBe("idle");
      expect(actions.getTask).not.toHaveBeenCalled();
    });
  });

  describe("useCreateTask", () => {
    it("creates a task and refetches queries", async () => {
      (actions.createTask as jest.Mock).mockResolvedValue({
        ...mockTask,
        id: 2,
      });

      const { result } = renderHook(() => useCreateTask(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync({
        title: "New Task",
        due_date: "2024-01-25",
      });

      expect(actions.createTask).toHaveBeenCalledWith({
        title: "New Task",
        due_date: "2024-01-25",
      });
    });
  });

  describe("useUpdateTask", () => {
    it("updates a task", async () => {
      (actions.updateTask as jest.Mock).mockResolvedValue({
        ...mockTask,
        title: "Updated",
      });

      const { result } = renderHook(() => useUpdateTask(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync({
        id: 1,
        data: { title: "Updated" },
      });

      expect(actions.updateTask).toHaveBeenCalledWith(1, { title: "Updated" });
    });
  });

  describe("useDeleteTask", () => {
    it("deletes a task", async () => {
      (actions.deleteTask as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteTask(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync(1);

      expect(actions.deleteTask).toHaveBeenCalledWith(1);
    });
  });

  describe("useMeeting", () => {
    it("fetches meeting by id", async () => {
      (actions.getMeeting as jest.Mock).mockResolvedValue(mockMeeting);

      const { result } = renderHook(() => useMeeting(1), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockMeeting);
      });

      expect(actions.getMeeting).toHaveBeenCalledWith(1);
    });

    it("does not fetch when id is 0", () => {
      const { result } = renderHook(() => useMeeting(0), {
        wrapper: createWrapper(queryClient),
      });

      expect(result.current.fetchStatus).toBe("idle");
      expect(actions.getMeeting).not.toHaveBeenCalled();
    });
  });

  describe("useCreateMeeting", () => {
    it("creates a meeting", async () => {
      (actions.createMeeting as jest.Mock).mockResolvedValue({
        ...mockMeeting,
        id: 2,
      });

      const { result } = renderHook(() => useCreateMeeting(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync({
        title: "New Meeting",
        start_time: "2024-01-20T10:00:00Z",
        end_time: "2024-01-20T11:00:00Z",
      });

      expect(actions.createMeeting).toHaveBeenCalledWith({
        title: "New Meeting",
        start_time: "2024-01-20T10:00:00Z",
        end_time: "2024-01-20T11:00:00Z",
      });
    });
  });

  describe("useUpdateMeeting", () => {
    it("updates a meeting", async () => {
      (actions.updateMeeting as jest.Mock).mockResolvedValue({
        ...mockMeeting,
        title: "Updated Meeting",
      });

      const { result } = renderHook(() => useUpdateMeeting(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync({
        id: 1,
        data: { title: "Updated Meeting" },
      });

      expect(actions.updateMeeting).toHaveBeenCalledWith(1, {
        title: "Updated Meeting",
      });
    });
  });

  describe("useDeleteMeeting", () => {
    it("deletes a meeting", async () => {
      (actions.deleteMeeting as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteMeeting(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync(1);

      expect(actions.deleteMeeting).toHaveBeenCalledWith(1);
    });
  });

  describe("useRespondToMeeting", () => {
    it("responds to a meeting", async () => {
      (actions.respondToMeeting as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useRespondToMeeting(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync({
        meetingId: 1,
        response: "accepted",
      });

      expect(actions.respondToMeeting).toHaveBeenCalledWith(1, "accepted");
    });
  });
});
