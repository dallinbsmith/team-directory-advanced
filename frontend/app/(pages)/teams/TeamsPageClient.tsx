"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseAsStringLiteral, parseAsString, useQueryState } from "nuqs";
import { useCurrentUser } from "@/providers/CurrentUserProvider";
import { useOrganization } from "@/providers/OrganizationProvider";
import { usePermissions } from "@/hooks";
import { SelectionType, TeamsPageClientProps } from "./types";
import TeamSelector from "./components/TeamSelector";
import TeamTimeOffWidget from "./components/TeamTimeOffWidget";
import TeamTasksWidget from "./components/TeamTasksWidget";
import TeamMembersWidget from "./components/TeamMembersWidget";
import { FullPageSpinner } from "@/components";
import { ShieldAlert } from "lucide-react";
import {
  pageHeader,
  pageTitle,
  pageSubtitle,
  buttonPrimary,
  cardBase,
  emptyState,
} from "@/lib/styles";

const selectionTypes = ["squad", "department"] as const;

export default function TeamsPageClient({
  initialCurrentUser,
  initialSquads = [],
  initialDepartments = [],
  initialAllUsers = [],
}: TeamsPageClientProps = {}) {
  const router = useRouter();
  const { currentUser: providerUser, loading: userLoading } = useCurrentUser();
  const {
    squads: providerSquads,
    departments: providerDepartments,
    allUsers: providerAllUsers,
    loading: orgLoading,
  } = useOrganization();

  const currentUser = providerUser ?? initialCurrentUser;
  const squads = providerSquads?.length ? providerSquads : initialSquads;
  const departments = providerDepartments?.length
    ? providerDepartments
    : initialDepartments;
  const allUsers = providerAllUsers?.length
    ? providerAllUsers
    : initialAllUsers;

  const { isSupervisorOrAdmin: permIsSupervisorOrAdmin } = usePermissions();
  const effectiveIsSupervisorOrAdmin =
    permIsSupervisorOrAdmin ||
    currentUser?.role === "supervisor" ||
    currentUser?.role === "admin";

  const [selectionType, setSelectionType] = useQueryState(
    "type",
    parseAsStringLiteral(selectionTypes).withDefault("squad"),
  );
  const [selectedId, setSelectedId] = useQueryState(
    "id",
    parseAsString.withDefault(""),
  );

  useEffect(() => {
    if (!orgLoading && !selectedId) {
      if (selectionType === "squad" && squads?.length > 0) {
        setSelectedId(squads[0].id.toString());
      } else if (selectionType === "department" && departments?.length > 0) {
        setSelectedId(departments[0]);
      }
    }
  }, [
    orgLoading,
    selectedId,
    selectionType,
    squads,
    departments,
    setSelectedId,
  ]);

  const handleSelectionChange = (type: SelectionType, id: string) => {
    setSelectionType(type);
    setSelectedId(id);
  };

  const hasInitialData = initialCurrentUser && initialSquads.length > 0;
  if ((userLoading || orgLoading) && !hasInitialData) {
    return <FullPageSpinner />;
  }

  if (!effectiveIsSupervisorOrAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="w-16 h-16 bg-red-900/30 rounded-full flex items-center justify-center mb-4">
          <ShieldAlert className="w-8 h-8 text-red-400" />
        </div>
        <h1 className="text-xl font-semibold text-theme-text mb-2">
          Access Denied
        </h1>
        <p className="text-theme-text-muted text-center max-w-md">
          You don&apos;t have permission to view this page. Only supervisors and
          administrators can access team management.
        </p>
        <button
          onClick={() => router.push("/")}
          className={`${buttonPrimary} mt-6`}
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  const getSelectedLabel = () => {
    if (!selectedId) return "Select a team";
    if (selectionType === "squad") {
      const squad = squads.find((s) => s.id.toString() === selectedId);
      return squad?.name || "Unknown Squad";
    }
    return selectedId;
  };

  return (
    <>
      <div className={pageHeader}>
        <div>
          <h1 className={pageTitle}>Teams</h1>
          <p className={pageSubtitle}>
            View team time-off, tasks, and organization
          </p>
        </div>
        <TeamSelector
          squads={squads}
          departments={departments}
          selectedType={selectionType}
          selectedId={selectedId}
          onSelect={handleSelectionChange}
        />
      </div>

      {!selectedId ? (
        <div className={`${cardBase} ${emptyState} py-16`}>
          Select a team or department to view details
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <TeamTimeOffWidget
              selectionType={selectionType}
              selectedId={selectedId}
              allUsers={allUsers}
            />
            <TeamTasksWidget
              selectionType={selectionType}
              selectedId={selectedId}
              allUsers={allUsers}
            />
          </div>

          <TeamMembersWidget
            selectionType={selectionType}
            selectedId={selectedId}
            allUsers={allUsers}
            selectedLabel={getSelectedLabel()}
          />
        </>
      )}
    </>
  );
}
