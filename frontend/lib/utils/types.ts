// Error handling types (errors.ts)
export type ErrorPattern = {
  match: string[];
  message: string;
};

// Jira utils types (jira-utils.ts)
export type DueDateInfo = {
  text: string;
  colorClass: string;
  isOverdue: boolean;
  isUrgent: boolean;
};

export type DueDateInfoCompact = {
  text: string;
  colorClass: string;
};

export type DueDateDisplayProps = {
  dueDate: string;
  compact?: boolean;
  className?: string;
};

export type TaskStatusBadgeProps = {
  status: string;
  className?: string;
};
