import "server-only";
import { serverFetch } from "./server-fetch";
import {
  User,
  Squad,
  TimeOffRequest,
  JiraSettings,
  JiraUserWithMapping,
  OrgTreeNode,
  OrgChartDraft,
  Invitation,
  CalendarEventsResponse,
} from "@/lib/types";

export const getUserByIdServer = (id: number) =>
  serverFetch<User>(`/users/${id}`);
export const getCurrentUserServer = () => serverFetch<User>("/me");
export const getEmployeesServer = () => serverFetch<User[]>("/employees");
export const getAllUsersServer = () => serverFetch<User[]>("/users");
export const getMyTimeOffRequestsServer = () =>
  serverFetch<TimeOffRequest[]>("/time-off");
export const getPendingTimeOffRequestsServer = () =>
  serverFetch<TimeOffRequest[]>("/time-off/pending");
export const getJiraSettingsServer = () =>
  serverFetch<JiraSettings>("/jira/settings");
export const getJiraUsersServer = () =>
  serverFetch<JiraUserWithMapping[]>("/jira/users");
export const getOrgTreeServer = () =>
  serverFetch<OrgTreeNode | OrgTreeNode[]>("/orgchart/tree");
export const getOrgChartDraftsServer = () =>
  serverFetch<OrgChartDraft[]>("/orgchart/drafts");
export const getSquadsServer = () => serverFetch<Squad[]>("/squads");
export const getDepartmentsServer = () => serverFetch<string[]>("/departments");
export const getInvitationsServer = () =>
  serverFetch<Invitation[]>("/invitations");
export const getCalendarEventsServer = (start: Date, end: Date) =>
  serverFetch<CalendarEventsResponse>(
    `/calendar/events?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`,
  );
