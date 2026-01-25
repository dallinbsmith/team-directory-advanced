"use client";

import { ReactNode } from "react";
import {
  Settings,
  CheckCircle,
  ExternalLink,
  AlertCircle,
  Trash2,
  Link2,
  Users,
  RefreshCw,
  UserCheck,
  Search,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { User, JiraSettings, JiraUserWithMapping } from "@/lib/types";

export const JiraIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 32 32" fill="none">
    <path
      d="M15.967 0C7.152 0 0 7.152 0 15.967c0 8.816 7.152 15.968 15.967 15.968 8.816 0 15.968-7.152 15.968-15.968C31.935 7.152 24.783 0 15.967 0z"
      fill="#2684FF"
    />
    <path
      d="M20.59 10.127H11.345c-.623 0-1.127.504-1.127 1.127v9.245c0 .623.504 1.127 1.127 1.127h9.245c.623 0 1.127-.504 1.127-1.127v-9.245c0-.623-.504-1.127-1.127-1.127z"
      fill="white"
    />
  </svg>
);

export const PageHeader = () => (
  <div className="flex items-center gap-3 mb-8">
    <div className="w-12 h-12 bg-primary-900/40 flex items-center justify-center">
      <Settings className="w-6 h-6 text-primary-400" />
    </div>
    <div>
      <h1 className="text-2xl font-bold text-theme-text">Settings</h1>
      <p className="text-theme-text-muted">
        Manage your integrations and preferences
      </p>
    </div>
  </div>
);

export const SuccessAlert = ({ message }: { message: string }) => (
  <div className="bg-green-900/30 border border-green-500/30 p-4 mb-6">
    <div className="flex items-center gap-2">
      <CheckCircle className="w-5 h-5 text-green-400" />
      <p className="text-green-400">{message}</p>
    </div>
  </div>
);

export const ConnectedBadge = () => (
  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-900/40 text-green-300">
    <CheckCircle className="w-3 h-3" />
    Connected
  </span>
);

type InfoBoxProps = {
  children: ReactNode;
  variant: "blue" | "yellow" | "neutral";
};

export const InfoBox = ({ children, variant }: InfoBoxProps) => {
  const styles = {
    blue: "bg-blue-900/30 text-blue-300",
    yellow: "bg-yellow-900/30 text-yellow-300",
    neutral: "bg-theme-elevated text-theme-text-muted",
  };

  const iconStyles = {
    blue: "text-blue-400",
    yellow: "text-yellow-400",
    neutral: "text-theme-text-muted",
  };

  return (
    <div className={`flex items-start gap-3 p-4 ${styles[variant]}`}>
      <AlertCircle className={`w-5 h-5 mt-0.5 ${iconStyles[variant]}`} />
      <div className="text-sm">{children}</div>
    </div>
  );
};

type SectionCardProps = {
  icon: ReactNode;
  title: string;
  subtitle: string;
  badge?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
};

export const SectionCard = ({
  icon,
  title,
  subtitle,
  badge,
  actions,
  children,
}: SectionCardProps) => (
  <div className="bg-theme-surface border border-theme-border overflow-hidden mb-6">
    <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
      <div className="flex items-center gap-3">
        {icon}
        <div>
          <h2 className="text-lg font-semibold text-theme-text">{title}</h2>
          <p className="text-sm text-theme-text-muted">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {badge}
        {actions}
      </div>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

type ConnectedSiteInfoProps = {
  jiraSettings: JiraSettings;
};

export const ConnectedSiteInfo = ({ jiraSettings }: ConnectedSiteInfoProps) => (
  <div className="bg-theme-elevated p-4">
    <div className="grid grid-cols-2 gap-4">
      <div>
        <p className="text-xs text-theme-text-muted">Connected Site</p>
        <p className="font-medium text-theme-text">
          {jiraSettings.jira_site_name ||
            jiraSettings.jira_site_url ||
            "Jira Cloud"}
        </p>
      </div>
      {jiraSettings.jira_account_id && (
        <div>
          <p className="text-xs text-theme-text-muted">Your Jira Account Status</p>
          <p className="font-medium text-green-400">Linked</p>
        </div>
      )}
    </div>
  </div>
);

type ConnectedActionsProps = {
  jiraSettings: JiraSettings;
  isAdmin: boolean;
  onDisconnect: () => void;
  disconnecting: boolean;
};

export const ConnectedActions = ({
  jiraSettings,
  isAdmin,
  onDisconnect,
  disconnecting,
}: ConnectedActionsProps) => (
  <div className="flex items-center gap-4">
    {jiraSettings.jira_site_url && (
      <a
        href={jiraSettings.jira_site_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-400 hover:bg-primary-900/30 transition-colors"
      >
        <ExternalLink className="w-4 h-4" />
        Open Jira
      </a>
    )}
    {isAdmin && (
      <button
        onClick={onDisconnect}
        disabled={disconnecting}
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-900/30 transition-colors disabled:opacity-50"
      >
        <Trash2 className="w-4 h-4" />
        Disconnect
      </button>
    )}
  </div>
);

type ConnectButtonProps = {
  connecting: boolean;
  onClick: () => void;
};

export const ConnectButton = ({ connecting, onClick }: ConnectButtonProps) => (
  <button
    onClick={onClick}
    disabled={connecting}
    className="w-full px-4 py-3 bg-[#2684FF] text-white hover:bg-[#0065FF] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
  >
    {connecting ? (
      "Connecting..."
    ) : (
      <>
        <Link2 className="w-5 h-5" />
        Connect with Jira
      </>
    )}
  </button>
);

type UserMappingHeaderProps = {
  onAutoMatch: () => void;
  autoMatchLoading: boolean;
  onRefresh: () => void;
  refreshLoading: boolean;
};

export const UserMappingHeader = ({
  onAutoMatch,
  autoMatchLoading,
  onRefresh,
  refreshLoading,
}: UserMappingHeaderProps) => (
  <div className="flex items-center gap-2">
    <button
      onClick={onAutoMatch}
      disabled={autoMatchLoading}
      className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-primary-400 hover:bg-primary-900/30 transition-colors disabled:opacity-50"
    >
      <UserCheck className="w-4 h-4" />
      {autoMatchLoading ? "Matching..." : "Auto-match by email"}
    </button>
    <button
      onClick={onRefresh}
      disabled={refreshLoading}
      className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-theme-text-muted hover:bg-theme-elevated transition-colors disabled:opacity-50"
    >
      <RefreshCw className={`w-4 h-4 ${refreshLoading ? "animate-spin" : ""}`} />
    </button>
  </div>
);

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
};

export const SearchInput = ({ value, onChange, placeholder }: SearchInputProps) => (
  <div className="relative mb-4">
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-muted" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full pl-10 pr-4 py-2 border border-theme-border bg-theme-elevated text-theme-text focus:ring-2 focus:ring-primary-500 focus:border-transparent"
    />
  </div>
);

type JiraUserRowProps = {
  jiraUser: JiraUserWithMapping;
  unmappedEmployees: User[];
  onUpdateMapping: (userId: number, jiraAccountId: string | null) => void;
};

export const JiraUserRow = ({
  jiraUser,
  unmappedEmployees,
  onUpdateMapping,
}: JiraUserRowProps) => {
  const nameParts = jiraUser.display_name.split(" ");
  const firstName = nameParts[0] || jiraUser.display_name;
  const lastName = nameParts.slice(1).join(" ") || "";

  return (
    <div className="flex items-center justify-between p-3 bg-theme-elevated hover:bg-theme-muted transition-colors">
      <div className="flex items-center gap-3">
        <Avatar
          jiraAvatarUrl={jiraUser.avatar_url}
          firstName={firstName}
          lastName={lastName}
          size="sm"
          className="rounded-full"
        />
        <div>
          <p className="font-medium text-theme-text">{jiraUser.display_name}</p>
          {jiraUser.email && (
            <p className="text-xs text-theme-text-muted">{jiraUser.email}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {jiraUser.mapped_user ? (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-900/40 text-green-300">
              <CheckCircle className="w-3 h-3" />
              {jiraUser.mapped_user.first_name} {jiraUser.mapped_user.last_name}
            </span>
            <button
              onClick={() => onUpdateMapping(jiraUser.mapped_user_id!, null)}
              className="text-xs text-red-400 hover:underline"
            >
              Remove
            </button>
          </div>
        ) : (
          <select
            className="text-sm border border-theme-border py-1 px-2 bg-theme-elevated text-theme-text focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                onUpdateMapping(parseInt(e.target.value), jiraUser.account_id);
              }
            }}
          >
            <option value="">Select employee...</option>
            {unmappedEmployees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.first_name} {emp.last_name}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
};

export const UsersIcon = () => <Users className="w-6 h-6 text-theme-text-muted" />;
