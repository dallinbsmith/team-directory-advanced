"use server";

import {
  OrgChartDraft,
  DraftChange,
  CreateDraftRequest,
  UpdateDraftRequest,
  AddDraftChangeRequest,
} from "../types";
import { Squad } from "@/lib/types/user";
import {
  createPostAction,
  createPutAction,
  createDeleteAction,
  createDeleteByStringAction,
  createPostWithIdNoBodyAction,
  createPostWithIdAction,
  createDeleteWithTwoIdsAction,
  createPostSimpleAction,
} from "@/lib/action-factory";

const orgchartPath = "/orgchart";
const orgchartAndDashboardPaths = ["/orgchart", "/"];

export const createDraftAction = createPostAction<
  CreateDraftRequest,
  OrgChartDraft
>("/api/orgchart/drafts", "Failed to create draft", orgchartPath);

export const updateDraftAction = createPutAction<
  UpdateDraftRequest,
  OrgChartDraft
>("/api/orgchart/drafts/:id", "Failed to update draft", orgchartPath);

export const deleteDraftAction = createDeleteAction(
  "/api/orgchart/drafts/:id",
  "Failed to delete draft",
  orgchartPath,
);

export const publishDraftAction = createPostWithIdNoBodyAction(
  "/api/orgchart/drafts/:id/publish",
  "Failed to publish draft",
  orgchartAndDashboardPaths,
);

export const addDraftChangeAction = createPostWithIdAction<
  AddDraftChangeRequest,
  DraftChange
>(
  "/api/orgchart/drafts/:id/changes",
  "Failed to add change",
  orgchartPath,
);

export const removeDraftChangeAction = createDeleteWithTwoIdsAction(
  "/api/orgchart/drafts/:id1/changes/:id2",
  "Failed to remove change",
  orgchartPath,
);

export const createSquadAction = createPostSimpleAction<Squad>(
  "/api/squads",
  "Failed to create squad",
  orgchartPath,
  (name) => ({ name }),
);

export const deleteSquadAction = createDeleteAction(
  "/api/squads/:id",
  "Failed to delete squad",
  orgchartPath,
);

export const deleteDepartmentAction = createDeleteByStringAction(
  "/api/departments/:id",
  "Failed to delete department",
  orgchartPath,
);
