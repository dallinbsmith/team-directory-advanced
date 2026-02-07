"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { TIMEOUTS } from "@/lib/constants";
import {
  disconnectJira,
  getJiraOAuthAuthorizeURL,
  getJiraUsers,
  autoMatchJiraUsers,
  updateUserJiraMapping,
} from "@/features/jira/actions";
import { useAsyncOperation } from "@/hooks";
import { ConfirmModal, ErrorAlert } from "@/components";
import { SettingsPageClientProps } from "./types";
import {
  JiraIcon,
  PageHeader,
  SuccessAlert,
  ConnectedBadge,
  InfoBox,
  SectionCard,
  ConnectedSiteInfo,
  ConnectedActions,
  ConnectButton,
  UserMappingHeader,
  SearchInput,
  JiraUserRow,
  UsersIcon,
} from "./utils/components";
import { emptyStateCompact } from "@/lib/styles";

export type { SettingsPageClientProps } from "./types";

export const SettingsPageClient = ({
  initialJiraSettings,
  initialJiraUsers,
  initialAllUsers,
  isAdmin,
}: SettingsPageClientProps) => {
  const searchParams = useSearchParams();

  const [jiraSettings, setJiraSettings] = useState(initialJiraSettings);
  const [jiraUsers, setJiraUsers] = useState(initialJiraUsers);
  const [allUsers] = useState(initialAllUsers);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);

  const fetchJiraUsersOp = useAsyncOperation(
    async () => {
      if (!jiraSettings?.org_configured) return [];
      return await getJiraUsers();
    },
    {
      onSuccess: (users) => setJiraUsers(users),
      onError: (err) => console.error("Failed to fetch Jira users:", err),
    },
  );

  const disconnectJiraOp = useAsyncOperation(
    async () => {
      await disconnectJira();
      setJiraSettings({
        ...jiraSettings!,
        org_configured: false,
        jira_site_url: undefined,
        jira_site_name: undefined,
        configured_by_id: undefined,
      });
      setJiraUsers([]);
      setShowDisconnectModal(false);
    },
    {
      onSuccess: () => setSuccess("Jira disconnected successfully"),
      onError: (err) => setError(err),
    },
  );

  const autoMatchOp = useAsyncOperation(
    async () => {
      const result = await autoMatchJiraUsers();
      await fetchJiraUsersOp.execute();
      return result;
    },
    {
      successMessage: (result) =>
        `Successfully matched ${result.matched} of ${result.total_jira_users} Jira users by email`,
      onError: (err) => setError(err),
    },
  );

  const updateMappingOp = useAsyncOperation(
    async ({
      userId,
      jiraAccountId,
    }: {
      userId: number;
      jiraAccountId: string | null;
    }) => {
      await updateUserJiraMapping(userId, jiraAccountId);
      await fetchJiraUsersOp.execute();
    },
    {
      successMessage: "Mapping updated",
      onError: (err) => setError(err),
    },
  );

  const displaySuccess =
    success || autoMatchOp.success || updateMappingOp.success;

  useEffect(() => {
    const jiraConnected = searchParams.get("jira_connected");
    const jiraSite = searchParams.get("jira_site");
    const jiraError = searchParams.get("jira_error");
    const jiraErrorDescription = searchParams.get("jira_error_description");

    if (jiraConnected === "true") {
      setSuccess(
        `Successfully connected to Jira${jiraSite ? ` (${jiraSite})` : ""}!`,
      );
      window.history.replaceState({}, "", "/settings");
    } else if (jiraError) {
      setError(jiraErrorDescription || `Jira connection failed: ${jiraError}`);
      window.history.replaceState({}, "", "/settings");
    }
  }, [searchParams]);

  useEffect(() => {
    if (updateMappingOp.success) {
      const timer = setTimeout(
        () => updateMappingOp.clearSuccess(),
        TIMEOUTS.SUCCESS_FEEDBACK,
      );
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only re-run when success changes
  }, [updateMappingOp.success]);

  const handleConnectJiraOAuth = async () => {
    setConnecting(true);
    setError(null);

    try {
      const response = await getJiraOAuthAuthorizeURL();
      window.location.href = response.authorization_url;
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : "Failed to initiate Jira connection",
      );
      setConnecting(false);
    }
  };

  const handleUpdateMapping = async (
    userId: number,
    jiraAccountId: string | null,
  ) => {
    await updateMappingOp.execute({ userId, jiraAccountId });
  };

  const unmappedEmployees = allUsers.filter(
    (emp) => !jiraUsers.some((ju) => ju.mapped_user_id === emp.id),
  );

  const isConnected = jiraSettings?.org_configured;

  const filteredJiraUsers = jiraUsers.filter(
    (u) =>
      u.display_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.email && u.email.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  return (
    <div className="max-w-4xl">
      <PageHeader />

      {error && (
        <div className="mb-6">
          <ErrorAlert>{error}</ErrorAlert>
        </div>
      )}

      {displaySuccess && <SuccessAlert message={displaySuccess} />}

      <SectionCard
        icon={<JiraIcon />}
        title="Jira Integration"
        subtitle={
          isAdmin
            ? "Connect your organization's Jira to view tasks for all employees"
            : "Organization-wide Jira connection"
        }
        badge={isConnected ? <ConnectedBadge /> : undefined}
      >
        {isConnected ? (
          <div className="space-y-4">
            <ConnectedSiteInfo jiraSettings={jiraSettings!} />
            <ConnectedActions
              jiraSettings={jiraSettings!}
              isAdmin={isAdmin}
              onDisconnect={() => setShowDisconnectModal(true)}
              disconnecting={disconnectJiraOp.loading}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {isAdmin ? (
              jiraSettings?.oauth_enabled ? (
                <div>
                  <InfoBox variant="blue">
                    <p>
                      Connect your organization&apos;s Jira account using OAuth.
                      Once connected, all employees&apos; Jira tasks will be
                      visible on their dashboards (after matching their
                      accounts).
                    </p>
                  </InfoBox>
                  <div className="mt-4">
                    <ConnectButton
                      connecting={connecting}
                      onClick={handleConnectJiraOAuth}
                    />
                  </div>
                </div>
              ) : (
                <InfoBox variant="yellow">
                  <p>
                    Jira OAuth is not configured on the server. Please contact
                    your system administrator to set up the Jira OAuth
                    integration.
                  </p>
                </InfoBox>
              )
            ) : (
              <InfoBox variant="neutral">
                <p>
                  Jira is not connected for your organization. Contact an
                  administrator to set up the integration.
                </p>
              </InfoBox>
            )}
          </div>
        )}
      </SectionCard>

      {isAdmin && isConnected && (
        <SectionCard
          icon={<UsersIcon />}
          title="Jira User Mapping"
          subtitle="Match Jira users to employees to show their tasks"
          actions={
            <UserMappingHeader
              onAutoMatch={() => autoMatchOp.execute()}
              autoMatchLoading={autoMatchOp.loading}
              onRefresh={() => fetchJiraUsersOp.execute()}
              refreshLoading={fetchJiraUsersOp.loading}
            />
          }
        >
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search Jira users..."
          />

          {fetchJiraUsersOp.loading ? (
            <div className={emptyStateCompact}>Loading Jira users...</div>
          ) : jiraUsers.length === 0 ? (
            <div className={emptyStateCompact}>
              No Jira users found. Make sure the organization is connected to
              Jira.
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredJiraUsers.map((jiraUser) => (
                <JiraUserRow
                  key={jiraUser.account_id}
                  jiraUser={jiraUser}
                  unmappedEmployees={unmappedEmployees}
                  onUpdateMapping={handleUpdateMapping}
                />
              ))}
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-theme-border">
            <p className="text-sm text-theme-text-muted">
              <strong>Tip:</strong> Use &quot;Auto-match by email&quot; to
              automatically link Jira users to employees with matching email
              addresses. Unmatched users can be manually mapped.
            </p>
          </div>
        </SectionCard>
      )}

      <ConfirmModal
        isOpen={showDisconnectModal}
        onClose={() => setShowDisconnectModal(false)}
        onConfirm={() => disconnectJiraOp.execute()}
        title="Disconnect Jira"
        message="Are you sure you want to disconnect Jira for the entire organization? All employee task mappings will be cleared."
        confirmText="Disconnect"
        variant="danger"
        loading={disconnectJiraOp.loading}
        iconUrl="https://tava-team-calendar.s3.us-east-2.amazonaws.com/avatars/tava-logo.svg"
      />
    </div>
  );
};
