import { RefObject } from "react";
import { User } from "@/lib/types/user";
import { JiraIssue } from "@/features/jira/utils/types";
import { TimeOffRequest } from "@/app/(pages)/time-off/types";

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

export type ModalType =
  | "task"
  | "event"
  | "meeting"
  | "timeOff"
  | "timeOffForEmployee"
  | "viewTask"
  | "viewMeeting"
  | "viewTimeOff"
  | null;

export type CalendarPageClientProps = {
  initialCurrentUser: User;
  initialEvents?: CalendarEventsResponse;
};

export type CalendarComponentEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  resource: CalendarEvent;
};

export type CalendarProps = {
  onCreateTask?: () => void;
  onCreateEvent?: () => void;
  onCreateMeeting?: () => void;
  onRequestTimeOff?: () => void;
  onCreateTimeOffForEmployee?: () => void;
  onEventClick?: (event: CalendarEvent) => void;
  onViewTask?: (taskId: number) => void;
  onViewMeeting?: (meetingId: number) => void;
  onViewTimeOff?: (timeOffId: number) => void;
  compact?: boolean;
  initialEvents?: CalendarEventsResponse;
};

export type CalendarWidgetProps = {
  onCreateTask?: () => void;
  onCreateEvent?: () => void;
  onCreateMeeting?: () => void;
  onRequestTimeOff?: () => void;
  onCreateTimeOffForEmployee?: () => void;
  onRefresh?: () => void;
  onViewTask?: (taskId: number) => void;
  onViewMeeting?: (meetingId: number) => void;
  onViewTimeOff?: (timeOffId: number) => void;
};

export type CalendarToolbarProps = {
  label: string;
  view: "month" | "week" | "day" | "agenda" | "work_week";
  date: Date;
  refreshing: boolean;
  addMenuOpen: boolean;
  addMenuRef: RefObject<HTMLDivElement | null>;
  showTeamTimeOff: boolean;
  effectiveIsSupervisorOrAdmin: boolean;
  onNavigate: (date: Date) => void;
  onViewChange: (
    view: "month" | "week" | "day" | "agenda" | "work_week",
  ) => void;
  onRefresh: () => void;
  onToggleAddMenu: () => void;
  onSetShowTeamTimeOff: (show: boolean) => void;
  onCreateTask?: () => void;
  onCreateEvent?: () => void;
  onCreateMeeting?: () => void;
  onRequestTimeOff?: () => void;
  onCreateTimeOffForEmployee?: () => void;
  onAction: (action: (() => void) | undefined) => void;
};

export type EventTypeFilterButtonProps = {
  type: CalendarEventType;
  label: string;
  count: number;
  isActive: boolean;
  onToggle: () => void;
  colorClass: string;
};

export type CreateTaskModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialDate?: Date;
};

export type CreateMeetingModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialDate?: Date;
};

export type CreateEventModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreateTask: () => void;
  onCreateMeeting: () => void;
};

export type RequestTimeOffModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export type CreateTimeOffForEmployeeModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export type ViewTaskModalProps = {
  isOpen: boolean;
  taskId: number | null;
  onClose: () => void;
  onTaskUpdated: () => void;
};

export type ViewMeetingModalProps = {
  isOpen: boolean;
  meetingId: number | null;
  onClose: () => void;
  onMeetingUpdated: () => void;
};

export type ViewTimeOffModalProps = {
  isOpen: boolean;
  timeOffId: number | null;
  onClose: () => void;
  onTimeOffUpdated: () => void;
};
