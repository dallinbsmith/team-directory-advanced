import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { ReactNode } from "react";
import {
  timeOffKeys,
  useMyTimeOffRequests,
  usePendingTimeOffRequests,
  useTeamTimeOff,
  useCreateTimeOffRequest,
  useCancelTimeOffRequest,
  useReviewTimeOffRequest,
} from "../hooks";
import * as actions from "../actions";

jest.mock("../actions");

const mockTimeOffRequest = {
  id: 1,
  user_id: 1,
  start_date: "2024-02-01",
  end_date: "2024-02-05",
  type: "vacation",
  status: "pending",
  notes: "Family vacation",
};

const mockTimeOffRequests = [
  mockTimeOffRequest,
  {
    id: 2,
    user_id: 1,
    start_date: "2024-03-01",
    end_date: "2024-03-02",
    type: "sick",
    status: "approved",
    notes: "",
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

describe("time-off hooks", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = createTestQueryClient();
  });

  afterEach(() => {
    queryClient.clear();
  });

  describe("timeOffKeys", () => {
    it("generates all key", () => {
      expect(timeOffKeys.all).toEqual(["timeOff"]);
    });

    it("generates my key without status", () => {
      expect(timeOffKeys.my()).toEqual(["timeOff", "my", "all"]);
    });

    it("generates my key with status", () => {
      expect(timeOffKeys.my("pending")).toEqual(["timeOff", "my", "pending"]);
      expect(timeOffKeys.my("approved")).toEqual(["timeOff", "my", "approved"]);
    });

    it("generates pending key", () => {
      expect(timeOffKeys.pending()).toEqual(["timeOff", "pending"]);
    });

    it("generates team key", () => {
      expect(timeOffKeys.team()).toEqual(["timeOff", "team"]);
    });

    it("generates detail key with id", () => {
      expect(timeOffKeys.detail(123)).toEqual(["timeOff", 123]);
    });
  });

  describe("useMyTimeOffRequests", () => {
    it("fetches my time off requests without status filter", async () => {
      (actions.getMyTimeOffRequests as jest.Mock).mockResolvedValue(
        mockTimeOffRequests,
      );

      const { result } = renderHook(() => useMyTimeOffRequests(), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockTimeOffRequests);
      });

      expect(actions.getMyTimeOffRequests).toHaveBeenCalledWith(undefined);
    });

    it("fetches my time off requests with pending status", async () => {
      const pendingRequests = mockTimeOffRequests.filter(
        (r) => r.status === "pending",
      );
      (actions.getMyTimeOffRequests as jest.Mock).mockResolvedValue(
        pendingRequests,
      );

      const { result } = renderHook(() => useMyTimeOffRequests("pending"), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(pendingRequests);
      });

      expect(actions.getMyTimeOffRequests).toHaveBeenCalledWith("pending");
    });

    it("fetches my time off requests with approved status", async () => {
      const approvedRequests = mockTimeOffRequests.filter(
        (r) => r.status === "approved",
      );
      (actions.getMyTimeOffRequests as jest.Mock).mockResolvedValue(
        approvedRequests,
      );

      const { result } = renderHook(() => useMyTimeOffRequests("approved"), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(approvedRequests);
      });

      expect(actions.getMyTimeOffRequests).toHaveBeenCalledWith("approved");
    });
  });

  describe("usePendingTimeOffRequests", () => {
    it("fetches pending time off requests", async () => {
      const pendingRequests = [mockTimeOffRequest];
      (actions.getPendingTimeOffRequests as jest.Mock).mockResolvedValue(
        pendingRequests,
      );

      const { result } = renderHook(() => usePendingTimeOffRequests(), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(pendingRequests);
      });

      expect(actions.getPendingTimeOffRequests).toHaveBeenCalled();
    });
  });

  describe("useTeamTimeOff", () => {
    it("fetches team time off", async () => {
      (actions.getTeamTimeOff as jest.Mock).mockResolvedValue(
        mockTimeOffRequests,
      );

      const { result } = renderHook(() => useTeamTimeOff(), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockTimeOffRequests);
      });

      expect(actions.getTeamTimeOff).toHaveBeenCalled();
    });
  });

  describe("useCreateTimeOffRequest", () => {
    it("creates a time off request", async () => {
      (actions.createTimeOffRequest as jest.Mock).mockResolvedValue(
        mockTimeOffRequest,
      );

      const { result } = renderHook(() => useCreateTimeOffRequest(), {
        wrapper: createWrapper(queryClient),
      });

      const newRequest = {
        start_date: "2024-04-01",
        end_date: "2024-04-05",
        type: "vacation" as const,
        notes: "Spring break",
      };

      await result.current.mutateAsync(newRequest);

      expect(actions.createTimeOffRequest).toHaveBeenCalledWith(newRequest);
    });
  });

  describe("useCancelTimeOffRequest", () => {
    it("cancels a time off request", async () => {
      (actions.cancelTimeOffRequest as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useCancelTimeOffRequest(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync(1);

      expect(actions.cancelTimeOffRequest).toHaveBeenCalledWith(1);
    });
  });

  describe("useReviewTimeOffRequest", () => {
    it("approves a time off request", async () => {
      (actions.reviewTimeOffRequest as jest.Mock).mockResolvedValue({
        ...mockTimeOffRequest,
        status: "approved",
      });

      const { result } = renderHook(() => useReviewTimeOffRequest(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync({
        id: 1,
        review: {
          status: "approved",
          reviewer_notes: "Approved",
        },
      });

      expect(actions.reviewTimeOffRequest).toHaveBeenCalledWith(1, {
        status: "approved",
        reviewer_notes: "Approved",
      });
    });

    it("denies a time off request", async () => {
      (actions.reviewTimeOffRequest as jest.Mock).mockResolvedValue({
        ...mockTimeOffRequest,
        status: "denied",
      });

      const { result } = renderHook(() => useReviewTimeOffRequest(), {
        wrapper: createWrapper(queryClient),
      });

      await result.current.mutateAsync({
        id: 1,
        review: {
          status: "denied",
          reviewer_notes: "Insufficient coverage",
        },
      });

      expect(actions.reviewTimeOffRequest).toHaveBeenCalledWith(1, {
        status: "denied",
        reviewer_notes: "Insufficient coverage",
      });
    });
  });
});
