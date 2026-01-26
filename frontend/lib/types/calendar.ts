import { User } from "./user";
import { JiraIssue } from "./jira";
import { TimeOffRequest } from "./time-off";

export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type AssignmentType = "user" | "squad" | "department";
export type RecurrenceType = "daily" | "weekly" | "monthly";
export type ResponseStatus = "pending" | "accepted" | "declined" | "tentative";
export type CalendarEventType =
  | "jira"
  | "epic"
  | "task"
  | "meeting"
  | "time_off";

export type Task = {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  due_date: string;
  start_time?: string;
  end_time?: string;
  all_day: boolean;
  created_by_id: number;
  assignment_type: AssignmentType;
  assigned_user_id?: number;
  assigned_squad_id?: number;
  assigned_department?: string;
  created_at: string;
  updated_at: string;
};

export type MeetingAttendee = {
  id: number;
  meeting_id: number;
  user_id: number;
  response_status: ResponseStatus;
  user?: User;
  created_at: string;
  updated_at?: string;
};

export type Meeting = {
  id: number;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  created_by_id: number;
  recurrence_type?: RecurrenceType;
  recurrence_interval: number;
  recurrence_end_date?: string;
  recurrence_days_of_week?: number[];
  recurrence_day_of_month?: number;
  parent_meeting_id?: number;
  attendees?: MeetingAttendee[];
  created_at: string;
  updated_at: string;
};

export type CalendarEvent = {
  id: string;
  type: CalendarEventType;
  title: string;
  start: string;
  end?: string;
  all_day: boolean;
  url?: string;
  task?: Task;
  meeting?: Meeting;
  jira_issue?: JiraIssue;
  time_off_request?: TimeOffRequest;
};

export type CreateTaskRequest = {
  title: string;
  description?: string;
  due_date: string;
  start_time?: string;
  end_time?: string;
  all_day?: boolean;
  assignment_type: AssignmentType;
  assigned_user_id?: number;
  assigned_squad_id?: number;
  assigned_department?: string;
};

export type UpdateTaskRequest = {
  title?: string;
  description?: string;
  status?: TaskStatus;
  due_date?: string;
  start_time?: string;
  end_time?: string;
  all_day?: boolean;
  assignment_type?: AssignmentType;
  assigned_user_id?: number;
  assigned_squad_id?: number;
  assigned_department?: string;
};

export type CreateMeetingRequest = {
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  attendee_ids: number[];
  recurrence_type?: RecurrenceType;
  recurrence_interval?: number;
  recurrence_end_date?: string;
  recurrence_days_of_week?: number[];
  recurrence_day_of_month?: number;
};

export type UpdateMeetingRequest = {
  title?: string;
  description?: string;
  start_time?: string;
  end_time?: string;
  attendee_ids?: number[];
  recurrence_type?: RecurrenceType;
  recurrence_interval?: number;
  recurrence_end_date?: string;
  recurrence_days_of_week?: number[];
  recurrence_day_of_month?: number;
};

export type CalendarEventsResponse = {
  events: CalendarEvent[];
  jira_connected: boolean;
  task_count: number;
  meeting_count: number;
  jira_count: number;
  time_off_count: number;
};
