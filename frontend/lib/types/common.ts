import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarSource = "s3" | "auth0" | "jira" | "initials";

export type AvatarUrls = {
  s3?: string | null;
  auth0?: string | null;
  jira?: string | null;
};

export type AvatarProps = {
  s3AvatarUrl?: string | null;
  auth0AvatarUrl?: string | null;
  jiraAvatarUrl?: string | null;
  firstName: string;
  lastName: string;
  size?: AvatarSize;
  className?: string;
};

export type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export type GroupedSectionProps = {
  title: string;
  count: number;
  icon?: LucideIcon;
  iconColor?: string;
  indicator?: ReactNode;
  children: ReactNode;
};

export type SidebarUser = {
  firstName?: string;
  lastName?: string;
  email?: string;
  s3AvatarUrl?: string;
};

export type SidebarProps = {
  user: SidebarUser;
  role?: string;
  isOpen?: boolean;
  onToggle?: () => void;
};
