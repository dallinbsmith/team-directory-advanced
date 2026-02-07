"use server";

import {
  TimeOffRequest,
  CreateTimeOffRequest,
  ReviewTimeOffRequest,
} from "../types";
import {
  createPostAction,
  createPutAction,
  createDeleteAction,
} from "@/lib/action-factory";

const timeOffPaths = ["/time-off", "/"];

export const createTimeOffRequestAction = createPostAction<
  CreateTimeOffRequest,
  TimeOffRequest
>("/api/time-off", "Failed to create time off request", timeOffPaths);

export const cancelTimeOffRequestAction = createDeleteAction(
  "/api/time-off/:id",
  "Failed to cancel time off request",
  timeOffPaths,
);

export const reviewTimeOffRequestAction = createPutAction<
  ReviewTimeOffRequest,
  TimeOffRequest
>(
  "/api/time-off/:id/review",
  "Failed to review time off request",
  timeOffPaths,
);
