"use server";

import {
  Task,
  Meeting,
  CreateTaskRequest,
  UpdateTaskRequest,
  CreateMeetingRequest,
  UpdateMeetingRequest,
  ResponseStatus,
} from "../types";
import {
  createPostAction,
  createPutAction,
  createDeleteAction,
  createPostWithIdVoidAction,
} from "@/lib/action-factory";

const calendarPaths = ["/calendar", "/"];

export const createTaskAction = createPostAction<CreateTaskRequest, Task>(
  "/api/calendar/tasks",
  "Failed to create task",
  calendarPaths,
);

export const updateTaskAction = createPutAction<UpdateTaskRequest, Task>(
  "/api/calendar/tasks/:id",
  "Failed to update task",
  calendarPaths,
);

export const deleteTaskAction = createDeleteAction(
  "/api/calendar/tasks/:id",
  "Failed to delete task",
  calendarPaths,
);

export const createMeetingAction = createPostAction<
  CreateMeetingRequest,
  Meeting
>("/api/calendar/meetings", "Failed to create meeting", calendarPaths);

export const updateMeetingAction = createPutAction<
  UpdateMeetingRequest,
  Meeting
>("/api/calendar/meetings/:id", "Failed to update meeting", calendarPaths);

export const deleteMeetingAction = createDeleteAction(
  "/api/calendar/meetings/:id",
  "Failed to delete meeting",
  calendarPaths,
);

type RespondToMeetingRequest = { response: ResponseStatus };

const _respondToMeetingAction =
  createPostWithIdVoidAction<RespondToMeetingRequest>(
    "/api/calendar/meetings/:id/respond",
    "Failed to respond to meeting",
    calendarPaths,
  );

export const respondToMeetingAction = async (
  meetingId: number,
  response: ResponseStatus,
) => _respondToMeetingAction(meetingId, { response });
