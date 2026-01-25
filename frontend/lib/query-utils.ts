import { QueryClient, QueryKey } from "@tanstack/react-query";
import { queryKeys } from "./query-keys";

export const refetchQueries = async (
  queryClient: QueryClient,
  keys: QueryKey[],
): Promise<void> => {
  await Promise.allSettled(
    keys.map((queryKey) => queryClient.refetchQueries({ queryKey })),
  );
};

export const invalidateQueries = async (
  queryClient: QueryClient,
  keys: QueryKey[],
): Promise<void> => {
  await Promise.allSettled(
    keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  );
};

export const queryKeyGroups = {
  users: () => [
    queryKeys.employees.all(),
    queryKeys.allUsers.all(),
    queryKeys.supervisors.all(),
  ],

  organization: () => [
    queryKeys.employees.all(),
    queryKeys.allUsers.all(),
    queryKeys.squads.all(),
    queryKeys.departments.all(),
    queryKeys.orgChart.tree(),
  ],

  squadRelated: () => [
    queryKeys.squads.all(),
    queryKeys.employees.all(),
    queryKeys.allUsers.all(),
    queryKeys.orgChart.tree(),
  ],

  departmentRelated: () => [
    queryKeys.departments.all(),
    queryKeys.employees.all(),
    queryKeys.allUsers.all(),
    queryKeys.orgChart.tree(),
  ],

  employeeRelated: () => [
    queryKeys.employees.all(),
    queryKeys.allUsers.all(),
    queryKeys.departments.all(),
    queryKeys.squads.all(),
    queryKeys.orgChart.tree(),
  ],

  timeOffRelated: () => [
    queryKeys.timeOff.my(),
    queryKeys.timeOff.my("pending"),
    queryKeys.timeOff.my("approved"),
    queryKeys.timeOff.pending(),
    queryKeys.timeOff.team(),
    ["calendar"],
  ],

  calendarRelated: () => [["calendar"]],

  orgChartDrafts: () => [["orgChart", "drafts"]],

  orgChartPublish: () => [
    ["orgChart"],
    queryKeys.employees.all(),
    queryKeys.allUsers.all(),
    queryKeys.squads.all(),
    queryKeys.users.current(),
  ],

  invitations: () => [["invitations"]],
} as const;
