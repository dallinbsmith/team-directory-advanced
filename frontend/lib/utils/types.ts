export type ErrorPattern = {
  match: string[];
  message: string;
};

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
