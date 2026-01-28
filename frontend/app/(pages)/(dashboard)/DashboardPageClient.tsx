"use client";

import { useState, useCallback, Suspense, lazy } from "react";
import { useCurrentUser } from "@/providers/CurrentUserProvider";
import { useOrganization } from "@/providers/OrganizationProvider";
import { usePermissions } from "@/hooks";
import EmployeeList from "../orgchart/components/EmployeeList";
import CreateTaskModal from "../calendar/components/CreateTaskModal";
import CreateMeetingModal from "../calendar/components/CreateMeetingModal";
import CreateEventModal from "../calendar/components/CreateEventModal";
import RequestTimeOffModal from "../calendar/components/RequestTimeOffModal";
import CreateTimeOffForEmployeeModal from "../calendar/components/CreateTimeOffForEmployeeModal";
import ViewTaskModal from "../calendar/components/ViewTaskModal";
import ViewMeetingModal from "../calendar/components/ViewMeetingModal";
import ViewTimeOffModal from "../calendar/components/ViewTimeOffModal";
import { CreateEmployeeModal, ErrorAlert, ErrorBoundary } from "@/components";
import StatsCards from "./dashboard-stats/StatsCards";
import SquadBreakdown from "./dashboard-stats/SquadBreakdown";
import { UserPlus } from "lucide-react";
import {
  pageTitle,
  pageSubtitle,
  buttonPrimary,
  sectionContainer,
} from "@/lib/styles";
import { ModalType, ModalState, DashboardPageClientProps } from "./types";

const JiraTasks = lazy(() => import("@/features/jira/components/JiraTasks"));
const CalendarWidget = lazy(
  () => import("../calendar/components/CalendarWidget"),
);
const TimeOffWidget = lazy(() => import("./dashboard-stats/TimeOffWidget"));

import { JiraTasksSkeleton } from "@/features/jira/components/JiraTasksSkeleton";
import { CalendarWidgetSkeleton } from "../calendar/components/CalendarWidgetSkeleton";
import { TimeOffWidgetSkeleton } from "./dashboard-stats/TimeOffWidgetSkeleton";

export type { ModalType, ModalState, DashboardPageClientProps } from "./types";

export const DashboardPageClient = ({
  initialCurrentUser,
  initialEmployees = [],
  initialSquads = [],
  initialDepartments = [],
}: DashboardPageClientProps = {}) => {
  const { currentUser, error: userError } = useCurrentUser();
  const {
    employees: providerEmployees,
    squads: providerSquads,
    departments: providerDepts,
    addSquad,
    refetchEmployees,
  } = useOrganization();

  const { isSupervisorOrAdmin } = usePermissions();
  const user = currentUser ?? initialCurrentUser;
  const employees = providerEmployees?.length
    ? providerEmployees
    : initialEmployees;
  const squads = providerSquads?.length ? providerSquads : initialSquads;
  const departments = providerDepts?.length
    ? providerDepts
    : initialDepartments;
  const canManage =
    isSupervisorOrAdmin ||
    user?.role === "supervisor" ||
    user?.role === "admin";

  const [modal, setModal] = useState<ModalState>({ type: null });
  const [calendarRefreshKey, setCalendarRefreshKey] = useState(0);

  const openModal = useCallback((type: ModalType, viewId?: number) => {
    setModal({ type, viewId });
  }, []);

  const closeModal = useCallback(() => {
    setModal({ type: null });
    setCalendarRefreshKey((prev) => prev + 1);
  }, []);

  const handleEmployeeCreated = useCallback(async () => {
    await refetchEmployees();
    setModal({ type: null });
  }, [refetchEmployees]);

  if (userError && !user) {
    const isDev = process.env.NODE_ENV === "development";
    return (
      <div className="mb-6">
        <ErrorAlert title={isDev ? "Development Error" : undefined}>
          {isDev
            ? userError
            : "Unable to load your profile. Please try again later."}
          {isDev && (
            <p className="text-sm mt-1">
              Make sure your Go backend is running on port 8080 and the database
              is started.
            </p>
          )}
        </ErrorAlert>
      </div>
    );
  }

  const dashboardTitle =
    user?.role === "admin"
      ? "Admin Dashboard"
      : canManage
        ? "Team Dashboard"
        : "My Dashboard";
  const dashboardSubtitle =
    user?.role === "admin"
      ? "Manage all users and settings"
      : canManage
        ? "Manage and view your team members"
        : "View your profile and information";

  return (
    <>
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className={pageTitle}>{dashboardTitle}</h1>
          <p className={pageSubtitle}>{dashboardSubtitle}</p>
        </div>
        {canManage && (
          <button
            onClick={() => openModal("createEmployee")}
            className={`${buttonPrimary} inline-flex items-center`}
          >
            <UserPlus className="w-5 h-5 mr-2" />
            Add Employee
          </button>
        )}
      </div>

      <div className="grid gap-6 mb-6">
        <div className={sectionContainer}>
          <h2 className="text-lg font-semibold text-theme-text mb-4 sm:mb-6">
            {canManage ? "Direct Reports" : "My Profile"}
          </h2>
          <EmployeeList employees={employees} />
        </div>
      </div>

      <div className="grid gap-4 mb-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
        <SquadBreakdown employees={employees} />
        <StatsCards employees={employees} />
        <div className="md:col-span-2 xl:col-span-1 h-full">
          <ErrorBoundary minimal>
            <Suspense fallback={<TimeOffWidgetSkeleton />}>
              <TimeOffWidget
                onViewTimeOff={(id) => openModal("viewTimeOff", id)}
              />
            </Suspense>
          </ErrorBoundary>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6">
        <ErrorBoundary minimal>
          <Suspense fallback={<JiraTasksSkeleton compact />}>
            <JiraTasks compact />
          </Suspense>
        </ErrorBoundary>
        <ErrorBoundary minimal>
          <Suspense fallback={<CalendarWidgetSkeleton />}>
            <CalendarWidget
              key={calendarRefreshKey}
              onCreateTask={() => openModal("task")}
              onCreateEvent={() => openModal("event")}
              onCreateMeeting={() => openModal("meeting")}
              onRequestTimeOff={() => openModal("timeOff")}
              onCreateTimeOffForEmployee={
                canManage ? () => openModal("timeOffForEmployee") : undefined
              }
              onViewTask={(id) => openModal("viewTask", id)}
              onViewMeeting={(id) => openModal("viewMeeting", id)}
              onViewTimeOff={(id) => openModal("viewTimeOff", id)}
            />
          </Suspense>
        </ErrorBoundary>
      </div>

      <CreateEmployeeModal
        isOpen={modal.type === "createEmployee"}
        onClose={() => setModal({ type: null })}
        onCreated={handleEmployeeCreated}
        squads={squads}
        departments={departments}
        onAddSquad={addSquad}
      />
      <CreateTaskModal
        isOpen={modal.type === "task"}
        onClose={() => setModal({ type: null })}
        onCreated={closeModal}
      />
      <CreateMeetingModal
        isOpen={modal.type === "meeting"}
        onClose={() => setModal({ type: null })}
        onCreated={closeModal}
      />
      <CreateEventModal
        isOpen={modal.type === "event"}
        onClose={() => setModal({ type: null })}
        onCreated={closeModal}
      />
      <RequestTimeOffModal
        isOpen={modal.type === "timeOff"}
        onClose={() => setModal({ type: null })}
        onCreated={closeModal}
      />
      <CreateTimeOffForEmployeeModal
        isOpen={modal.type === "timeOffForEmployee"}
        onClose={() => setModal({ type: null })}
        onCreated={closeModal}
      />

      {modal.viewId && modal.type === "viewTask" && (
        <ViewTaskModal
          isOpen
          onClose={closeModal}
          taskId={modal.viewId}
          onUpdated={closeModal}
        />
      )}
      {modal.viewId && modal.type === "viewMeeting" && (
        <ViewMeetingModal
          isOpen
          onClose={closeModal}
          meetingId={modal.viewId}
          onUpdated={closeModal}
        />
      )}
      {modal.viewId && modal.type === "viewTimeOff" && (
        <ViewTimeOffModal
          isOpen
          onClose={closeModal}
          timeOffId={modal.viewId}
          onUpdated={closeModal}
        />
      )}
    </>
  );
};
