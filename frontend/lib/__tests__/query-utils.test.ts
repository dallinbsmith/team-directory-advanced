import { QueryClient } from "@tanstack/react-query";
import {
  refetchQueries,
  invalidateQueries,
  queryKeyGroups,
} from "../query-utils";
import { queryKeys } from "../query-keys";

describe("query-utils", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
  });

  afterEach(() => {
    queryClient.clear();
  });

  describe("refetchQueries", () => {
    it("refetches multiple query keys", async () => {
      const refetchSpy = jest.spyOn(queryClient, "refetchQueries");

      const keys = [["key1"], ["key2"], ["key3"]];
      await refetchQueries(queryClient, keys);

      expect(refetchSpy).toHaveBeenCalledTimes(3);
      expect(refetchSpy).toHaveBeenCalledWith({ queryKey: ["key1"] });
      expect(refetchSpy).toHaveBeenCalledWith({ queryKey: ["key2"] });
      expect(refetchSpy).toHaveBeenCalledWith({ queryKey: ["key3"] });
    });

    it("handles empty array", async () => {
      const refetchSpy = jest.spyOn(queryClient, "refetchQueries");

      await refetchQueries(queryClient, []);

      expect(refetchSpy).not.toHaveBeenCalled();
    });

    it("uses Promise.allSettled to handle errors gracefully", async () => {
      jest
        .spyOn(queryClient, "refetchQueries")
        .mockRejectedValueOnce(new Error("Refetch failed"));

      await expect(
        refetchQueries(queryClient, [["key1"], ["key2"]]),
      ).resolves.not.toThrow();
    });
  });

  describe("invalidateQueries", () => {
    it("invalidates multiple query keys", async () => {
      const invalidateSpy = jest.spyOn(queryClient, "invalidateQueries");

      const keys = [["key1"], ["key2"]];
      await invalidateQueries(queryClient, keys);

      expect(invalidateSpy).toHaveBeenCalledTimes(2);
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["key1"] });
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["key2"] });
    });

    it("handles empty array", async () => {
      const invalidateSpy = jest.spyOn(queryClient, "invalidateQueries");

      await invalidateQueries(queryClient, []);

      expect(invalidateSpy).not.toHaveBeenCalled();
    });

    it("uses Promise.allSettled to handle errors gracefully", async () => {
      jest
        .spyOn(queryClient, "invalidateQueries")
        .mockRejectedValueOnce(new Error("Invalidate failed"));

      await expect(
        invalidateQueries(queryClient, [["key1"]]),
      ).resolves.not.toThrow();
    });
  });

  describe("queryKeyGroups", () => {
    describe("users", () => {
      it("returns correct query keys", () => {
        const keys = queryKeyGroups.users();
        expect(keys).toEqual([
          queryKeys.employees.all(),
          queryKeys.allUsers.all(),
          queryKeys.supervisors.all(),
        ]);
      });
    });

    describe("organization", () => {
      it("returns correct query keys", () => {
        const keys = queryKeyGroups.organization();
        expect(keys).toEqual([
          queryKeys.employees.all(),
          queryKeys.allUsers.all(),
          queryKeys.squads.all(),
          queryKeys.departments.all(),
          queryKeys.orgChart.tree(),
        ]);
      });
    });

    describe("squadRelated", () => {
      it("returns correct query keys", () => {
        const keys = queryKeyGroups.squadRelated();
        expect(keys).toEqual([
          queryKeys.squads.all(),
          queryKeys.employees.all(),
          queryKeys.allUsers.all(),
          queryKeys.orgChart.tree(),
        ]);
      });
    });

    describe("departmentRelated", () => {
      it("returns correct query keys", () => {
        const keys = queryKeyGroups.departmentRelated();
        expect(keys).toEqual([
          queryKeys.departments.all(),
          queryKeys.employees.all(),
          queryKeys.allUsers.all(),
          queryKeys.orgChart.tree(),
        ]);
      });
    });

    describe("employeeRelated", () => {
      it("returns correct query keys", () => {
        const keys = queryKeyGroups.employeeRelated();
        expect(keys).toEqual([
          queryKeys.employees.all(),
          queryKeys.allUsers.all(),
          queryKeys.departments.all(),
          queryKeys.squads.all(),
          queryKeys.orgChart.tree(),
        ]);
      });
    });

    describe("timeOffRelated", () => {
      it("returns correct query keys", () => {
        const keys = queryKeyGroups.timeOffRelated();
        expect(keys).toEqual([
          queryKeys.timeOff.my(),
          queryKeys.timeOff.my("pending"),
          queryKeys.timeOff.my("approved"),
          queryKeys.timeOff.pending(),
          queryKeys.timeOff.team(),
          ["calendar"],
        ]);
      });
    });

    describe("calendarRelated", () => {
      it("returns correct query keys", () => {
        const keys = queryKeyGroups.calendarRelated();
        expect(keys).toEqual([["calendar"]]);
      });
    });

    describe("orgChartDrafts", () => {
      it("returns correct query keys", () => {
        const keys = queryKeyGroups.orgChartDrafts();
        expect(keys).toEqual([["orgChart", "drafts"]]);
      });
    });

    describe("orgChartPublish", () => {
      it("returns correct query keys", () => {
        const keys = queryKeyGroups.orgChartPublish();
        expect(keys).toEqual([
          ["orgChart"],
          queryKeys.employees.all(),
          queryKeys.allUsers.all(),
          queryKeys.squads.all(),
          queryKeys.users.current(),
        ]);
      });
    });

    describe("invitations", () => {
      it("returns correct query keys", () => {
        const keys = queryKeyGroups.invitations();
        expect(keys).toEqual([["invitations"]]);
      });
    });
  });
});
