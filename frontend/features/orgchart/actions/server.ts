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
} from "@/lib/action-factory";
import {
  ActionResult,
  authPost,
  extractErrorMessage,
  success,
  failure,
} from "@/lib/server-actions";
import { revalidatePath } from "next/cache";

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
>("/api/orgchart/drafts/:id/changes", "Failed to add change", orgchartPath);

export const removeDraftChangeAction = createDeleteWithTwoIdsAction(
  "/api/orgchart/drafts/:id1/changes/:id2",
  "Failed to remove change",
  orgchartPath,
);

export const createSquadAction = async (
  name: string,
): Promise<ActionResult<Squad>> => {
  try {
    const res = await authPost("/api/squads", { name });

    if (!res.ok) {
      const error = await extractErrorMessage(res, "Failed to create squad");
      return failure(error);
    }

    const result = await res.json();
    revalidatePath(orgchartPath);
    return success(result);
  } catch (e) {
    console.error("Failed to create squad:", e);
    return failure(e instanceof Error ? e.message : "Failed to create squad");
  }
};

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
