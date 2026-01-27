"use client";

import { useState, useCallback, useReducer } from "react";
import Calendar from "./components/Calendar";
import { CalendarEvent, ModalType, CalendarPageClientProps } from "./types";
import CreateTaskModal from "./components/CreateTaskModal";
import CreateMeetingModal from "./components/CreateMeetingModal";
import CreateEventModal from "./components/CreateEventModal";
import RequestTimeOffModal from "./components/RequestTimeOffModal";
import CreateTimeOffForEmployeeModal from "./components/CreateTimeOffForEmployeeModal";
import ViewTaskModal from "./components/ViewTaskModal";
import ViewMeetingModal from "./components/ViewMeetingModal";
import ViewTimeOffModal from "./components/ViewTimeOffModal";
import { useCurrentUser } from "@/providers/CurrentUserProvider";
import { pageTitle, pageSubtitle } from "@/lib/styles";

export type { ModalType, CalendarPageClientProps } from "./types";

type ModalState = {
  type: ModalType;
  viewId?: number;
};

type ModalAction =
  | { kind: "open"; type: NonNullable<ModalType> }
  | { kind: "openView"; type: NonNullable<ModalType>; viewId: number }
  | { kind: "close" };

const modalReducer = (_state: ModalState, action: ModalAction): ModalState => {
  switch (action.kind) {
    case "open":
      return { type: action.type };
    case "openView":
      return { type: action.type, viewId: action.viewId };
    case "close":
      return { type: null };
  }
};

export const CalendarPageClient = ({
  initialCurrentUser,
  initialEvents,
}: CalendarPageClientProps) => {
  const {
    currentUser,
    effectiveIsSupervisorOrAdmin: providerIsSupervisorOrAdmin,
  } = useCurrentUser();

  const effectiveIsSupervisorOrAdmin = currentUser
    ? providerIsSupervisorOrAdmin
    : initialCurrentUser.role === "supervisor" ||
      initialCurrentUser.role === "admin";

  const [modal, dispatch] = useReducer(modalReducer, { type: null });
  const [refreshKey, setRefreshKey] = useState(0);

  const closeAndRefresh = useCallback(() => {
    dispatch({ kind: "close" });
    setRefreshKey((prev) => prev + 1);
  }, []);

  const handleViewTask = useCallback((taskId: number) => {
    dispatch({ kind: "openView", type: "viewTask", viewId: taskId });
  }, []);

  const handleViewMeeting = useCallback((meetingId: number) => {
    dispatch({ kind: "openView", type: "viewMeeting", viewId: meetingId });
  }, []);

  const handleViewTimeOff = useCallback((timeOffId: number) => {
    dispatch({ kind: "openView", type: "viewTimeOff", viewId: timeOffId });
  }, []);

  const handleEventClick = useCallback((event: CalendarEvent) => {
    if (event.url) {
      window.open(event.url, "_blank");
    }
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className={pageTitle}>Calendar</h1>
        <p className={`${pageSubtitle} text-sm`}>
          View and manage your tasks, meetings, and Jira tickets
        </p>
      </div>

      <Calendar
        key={refreshKey}
        onCreateTask={() => dispatch({ kind: "open", type: "task" })}
        onCreateEvent={() => dispatch({ kind: "open", type: "event" })}
        onCreateMeeting={() => dispatch({ kind: "open", type: "meeting" })}
        onRequestTimeOff={() => dispatch({ kind: "open", type: "timeOff" })}
        onCreateTimeOffForEmployee={
          effectiveIsSupervisorOrAdmin
            ? () => dispatch({ kind: "open", type: "timeOffForEmployee" })
            : undefined
        }
        onEventClick={handleEventClick}
        onViewTask={handleViewTask}
        onViewMeeting={handleViewMeeting}
        onViewTimeOff={handleViewTimeOff}
        initialEvents={initialEvents}
      />

      <CreateTaskModal
        isOpen={modal.type === "task"}
        onClose={() => dispatch({ kind: "close" })}
        onCreated={closeAndRefresh}
      />

      <CreateMeetingModal
        isOpen={modal.type === "meeting"}
        onClose={() => dispatch({ kind: "close" })}
        onCreated={closeAndRefresh}
      />

      <CreateEventModal
        isOpen={modal.type === "event"}
        onClose={() => dispatch({ kind: "close" })}
        onCreated={closeAndRefresh}
      />

      <RequestTimeOffModal
        isOpen={modal.type === "timeOff"}
        onClose={() => dispatch({ kind: "close" })}
        onCreated={closeAndRefresh}
      />

      <CreateTimeOffForEmployeeModal
        isOpen={modal.type === "timeOffForEmployee"}
        onClose={() => dispatch({ kind: "close" })}
        onCreated={closeAndRefresh}
      />

      {modal.viewId && modal.type === "viewTask" && (
        <ViewTaskModal
          isOpen
          onClose={closeAndRefresh}
          taskId={modal.viewId}
          onUpdated={closeAndRefresh}
        />
      )}

      {modal.viewId && modal.type === "viewMeeting" && (
        <ViewMeetingModal
          isOpen
          onClose={closeAndRefresh}
          meetingId={modal.viewId}
          onUpdated={closeAndRefresh}
        />
      )}

      {modal.viewId && modal.type === "viewTimeOff" && (
        <ViewTimeOffModal
          isOpen
          onClose={closeAndRefresh}
          timeOffId={modal.viewId}
          onUpdated={closeAndRefresh}
        />
      )}
    </div>
  );
};
