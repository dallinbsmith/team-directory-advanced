"use server";

import { Invitation, CreateInvitationRequest } from "../types";
import { createPostAction, createDeleteAction } from "@/lib/action-factory";

export const createInvitationAction = createPostAction<
  CreateInvitationRequest,
  Invitation
>("/api/invitations", "Failed to create invitation", "/invitations");

export const revokeInvitationAction = createDeleteAction(
  "/api/invitations/:id",
  "Failed to revoke invitation",
  "/invitations",
);
