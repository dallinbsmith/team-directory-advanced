import { ErrorPattern } from "./utils/types";

export type { ErrorPattern } from "./utils/types";

const codeToMessage: Record<string, string> = {
  FORBIDDEN: "You don't have permission to perform this action.",
  ADMIN_REQUIRED: "This action requires administrator privileges.",
  NOT_FOUND: "The requested resource was not found.",
  ALREADY_EXISTS: "This item already exists.",
  INVALID_INPUT: "The provided input is invalid. Please check and try again.",
  UNAUTHORIZED: "You are not authorized. Please log in again.",
  CONFLICT: "This action conflicts with the current state.",
  RATE_LIMITED: "Too many requests. Please wait and try again.",
  INTERNAL_ERROR:
    "An unexpected error occurred. Please try again or contact support.",
  VALIDATION_ERROR: "Please check your input and try again.",
  EMAIL_ALREADY_EXISTS: "An account with this email address already exists.",
  USER_NOT_ACTIVE: "This user account is not active.",
  DRAFT_NOT_FOUND: "The draft was not found or has been deleted.",
  SQUAD_ALREADY_EXISTS: "A squad with this name already exists.",
  DEPARTMENT_ALREADY_EXISTS: "A department with this name already exists.",
  INVITATION_ALREADY_EXISTS:
    "An invitation has already been sent to this email address.",
  INVITATION_EXPIRED: "This invitation has expired.",
  INVITATION_REVOKED: "This invitation has been revoked.",
  SUPERVISOR_REQUIRED: "A supervisor must be assigned for this action.",
  SELF_ACTION_NOT_ALLOWED: "You cannot perform this action on yourself.",
  AUTH0_ERROR:
    "Unable to create user account. The email may already be registered.",
  INVALID_ROLE: "Please select a valid role.",
  FILE_TOO_LARGE: "The uploaded file is too large.",
  INVALID_FILE_TYPE: "The uploaded file type is not supported.",
};

const errorPatterns: ErrorPattern[] = [
  {
    match: ["duplicate key", "users_email_key"],
    message: "An employee with this email address already exists.",
  },
  {
    match: ["duplicate key", "auth0_id"],
    message: "This user already exists in the system.",
  },
  {
    match: ["duplicate key", "squads_name"],
    message: "A squad with this name already exists.",
  },
  { match: ["duplicate key"], message: "This item already exists." },
  {
    match: ["failed to create user in auth0"],
    message:
      "Unable to create user account. The email may already be registered.",
  },
  {
    match: ["forbidden"],
    message: "You don't have permission to perform this action.",
  },
  {
    match: ["unauthorized"],
    message: "You don't have permission to perform this action.",
  },
  { match: ["invalid email"], message: "Please enter a valid email address." },
  { match: ["email format"], message: "Please enter a valid email address." },
  { match: ["required"], message: "Please fill in all required fields." },
  {
    match: ["network"],
    message: "Network error. Please check your connection and try again.",
  },
  {
    match: ["fetch failed"],
    message: "Network error. Please check your connection and try again.",
  },
  { match: ["timeout"], message: "The request timed out. Please try again." },
  {
    match: ["internal system error"],
    message:
      "An unexpected error occurred. Please try again or contact support.",
  },
  {
    match: ["internal server error"],
    message:
      "An unexpected error occurred. Please try again or contact support.",
  },
];

const matchError = (
  msg: string,
  patterns: ErrorPattern[],
  fallback: string,
): string => {
  const lower = msg.toLowerCase();
  return (
    patterns.find((p) => p.match.every((kw) => lower.includes(kw)))?.message ??
    fallback
  );
};

const toMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

export const parseErrorMessage = (error: unknown, code?: string): string => {
  if (code && codeToMessage[code]) return codeToMessage[code];
  return matchError(
    toMessage(error),
    errorPatterns,
    "An error occurred. Please try again.",
  );
};

export const parseSquadErrorMessage = (
  error: unknown,
  code?: string,
): string => {
  if (code && codeToMessage[code]) return codeToMessage[code];
  return matchError(
    toMessage(error),
    [
      {
        match: ["duplicate key"],
        message: "A squad with this name already exists.",
      },
      {
        match: ["already exists"],
        message: "A squad with this name already exists.",
      },
      {
        match: ["forbidden"],
        message: "You don't have permission to create squads.",
      },
      {
        match: ["unauthorized"],
        message: "You don't have permission to create squads.",
      },
    ],
    "Failed to create squad. Please try again.",
  );
};

export const parseInvitationErrorMessage = (
  error: unknown,
  code?: string,
): string => {
  if (code && codeToMessage[code]) return codeToMessage[code];
  return matchError(
    toMessage(error),
    [
      {
        match: ["pending invitation", "already exists"],
        message: "An invitation has already been sent to this email address.",
      },
      {
        match: ["invitation", "already exists"],
        message: "An invitation has already been sent to this email address.",
      },
      {
        match: ["duplicate key", "invitations_email"],
        message: "An invitation has already been sent to this email address.",
      },
      {
        match: ["user", "already exists"],
        message: "A user with this email address already exists in the system.",
      },
      {
        match: ["duplicate key", "users_email"],
        message: "A user with this email address already exists in the system.",
      },
      {
        match: ["email", "already registered"],
        message: "This email is already registered in the system.",
      },
      {
        match: ["invalid email"],
        message: "Please enter a valid email address.",
      },
      {
        match: ["email", "invalid"],
        message: "Please enter a valid email address.",
      },
      { match: ["email", "required"], message: "Email address is required." },
      {
        match: ["role", "required"],
        message: "Please select a role for the invitation.",
      },
      {
        match: ["role", "invalid"],
        message: "Please select a valid role (supervisor or admin).",
      },
      {
        match: ["forbidden"],
        message: "You don't have permission to send invitations.",
      },
      {
        match: ["unauthorized"],
        message: "You don't have permission to send invitations.",
      },
      { match: ["expired"], message: "This invitation has expired." },
      { match: ["revoked"], message: "This invitation has been revoked." },
    ],
    "Failed to send invitation. Please try again.",
  );
};
