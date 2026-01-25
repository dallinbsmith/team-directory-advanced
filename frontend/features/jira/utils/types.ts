import { User } from "@/lib/types/user";
import { TimeOffImpact } from "@/app/(pages)/time-off/types";

export type JiraSettings = {
  oauth_enabled: boolean;
  org_configured: boolean;
  jira_account_id?: string;
  jira_site_url?: string;
  jira_site_name?: string;
  configured_by_id?: number;
  can_configure: boolean;
};

export type JiraOAuthAuthorizeResponse = {
  authorization_url: string;
};

export type JiraUser = {
  account_id: string;
  display_name: string;
  email?: string;
  avatar_url?: string;
};

export type JiraUserWithMapping = JiraUser & {
  mapped_user_id?: number;
  mapped_user?: User;
};

export type AutoMatchResult = {
  matched: number;
  total_jira_users: number;
  matches: Array<{
    jira_user: JiraUser;
    user: User;
  }>;
};

export type JiraProject = {
  id: string;
  key: string;
  name: string;
};

export type JiraEpicLink = {
  key: string;
  summary: string;
};

export type JiraSprint = {
  id: number;
  name: string;
  state: string;
};

export type JiraIssue = {
  id: string;
  key: string;
  summary: string;
  description?: string;
  status: string;
  priority?: string;
  issue_type: string;
  assignee?: JiraUser;
  reporter?: JiraUser;
  project: JiraProject;
  epic?: JiraEpicLink;
  created: string;
  updated: string;
  start_date?: string;
  due_date?: string;
  labels?: string[];
  url: string;
  time_off_impact?: TimeOffImpact;
  sprint?: JiraSprint;
};

export type TeamTaskEmployee = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  avatar_url?: string;
  department?: string;
};

export type TeamTask = JiraIssue & {
  employee: TeamTaskEmployee;
  time_off_impact?: TimeOffImpact;
};
