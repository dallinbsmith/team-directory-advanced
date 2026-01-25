import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { Role } from "@/lib/types/user";

// ErrorAlert types
export type AlertVariant = "error" | "warning" | "info" | "success";

export type ErrorAlertProps = {
  children: ReactNode;
  variant?: AlertVariant;
  title?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
};

export type FormErrorProps = {
  error?: string | null;
  className?: string;
};

// Toast types
export type ToastVariant = "success" | "error" | "warning" | "info";

export type Toast = {
  id: string;
  message: string;
  variant: ToastVariant;
};

export type ToastContextType = {
  toast: (message: string, variant?: ToastVariant) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
  info: (message: string) => void;
};

export type ToastItemProps = {
  toast: Toast;
  onDismiss: (id: string) => void;
};

// EmptyState types
export type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: ButtonVariant;
    icon?: LucideIcon;
  };
  children?: ReactNode;
  className?: string;
};

export type NoResultsProps = {
  query?: string;
  onClearFilters?: () => void;
  className?: string;
};

// FormField types
export type FormFieldProps = {
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  id?: string;
  className?: string;
  children?: ReactNode;
};

export type InputFieldProps = FormFieldProps &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "className"> & {
    type?: "text" | "email" | "password" | "date" | "time" | "number";
  };

export type TextareaFieldProps = FormFieldProps &
  Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "className"> & {
    rows?: number;
  };

export type SelectFieldProps = FormFieldProps &
  Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id" | "className"> & {
    options: { value: string; label: string }[];
    placeholder?: string;
  };

// LoadingSpinner types
export type SpinnerSize = "sm" | "md" | "lg" | "xl";

export type LoadingSpinnerProps = {
  size?: SpinnerSize;
  className?: string;
};

export type CenteredSpinnerProps = LoadingSpinnerProps & {
  text?: string;
};

export type FullPageSpinnerProps = LoadingSpinnerProps & {
  text?: string;
};

export type SkeletonProps = {
  width?: string;
  height?: string;
  circle?: boolean;
  className?: string;
};

// Button types
export type ButtonVariant =
  | "primary"
  | "secondary"
  | "danger"
  | "ghost"
  | "success";

export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: LucideIcon;
  iconAfter?: LucideIcon;
  children: ReactNode;
  fullWidth?: boolean;
};

export type IconButtonProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> & {
  icon: LucideIcon;
  variant?: ButtonVariant;
  size?: ButtonSize;
  "aria-label": string;
};

// StatusBadge types
export type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled";

export type BadgeSize = "sm" | "md";

export type StatusBadgeProps = {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
};

export type RoleBadgeProps = {
  role: Role;
  size?: BadgeSize;
  className?: string;
};
