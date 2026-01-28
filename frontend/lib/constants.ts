export const PAGINATION = {
  DEFAULT: 10,
  SQUADS: 6,
  TIME_OFF: 4,
  TEAM_MEMBERS: 8,
} as const;

export const JIRA_LIMITS = {
  TASKS_DEFAULT: 50,
  TASKS_COMPACT: 5,
  TEAM_TASKS_DEFAULT: 20,
  TEAM_TASKS_COMPACT: 5,
  EPICS_DEFAULT: 100,
} as const;

export const STALE_TIMES = {
  STANDARD: 5 * 60 * 1000,
  SHORT: 1 * 60 * 1000,
  LONG: 15 * 60 * 1000,
} as const;

export const GC_TIMES = {
  STANDARD: 30 * 60 * 1000,
} as const;

export const CALENDAR_COLORS = {
  EVENT_TYPES: {
    epic: "#6366f1",
    jira: "#0052cc",
    task: "#059669",
    meeting: "#7c3aed",
    time_off: "#d97706",
  },
  PENDING_TIME_OFF: "#92400e",
  DEFAULT: "#3b82f6",
  EVENT_TYPE_HOVER: {
    epic: "#818cf8",
    jira: "#2684ff",
    task: "#34d399",
    meeting: "#a78bfa",
    time_off: "#fbbf24",
  },
} as const;

export const TIME = {
  MS_PER_DAY: 1000 * 60 * 60 * 24,
  MS_PER_WEEK: 7 * 24 * 60 * 60 * 1000,
  MS_PER_30_DAYS: 30 * 24 * 60 * 60 * 1000,
  SECONDS_PER_HOUR: 60 * 60,
} as const;

export const TIMEOUTS = {
  SUCCESS_FEEDBACK: 2000,
  AVATAR_SUCCESS: 3000,
  REDIRECT_DELAY: 2000,
} as const;

export const DISPLAY_LIMITS = {
  CALENDAR_WIDGET_EVENTS: 5,
  TEAM_TIME_OFF_UPCOMING: 5,
  TEAM_TASKS_GRID: 6,
  TEAM_TASKS_LIST: 8,
  TABLE_SQUADS: 2,
} as const;

export const UI = {
  APPROACHING_DAYS_THRESHOLD: 7,
  STAGGER_DELAY: 100,
} as const;

export const ANIMATION = {
  COUNT_DURATION_MS: 1000,
  COUNT_STEPS: 30,
} as const;

export const TOKEN = {
  EXPIRY_BUFFER_MS: 60 * 1000,
  DEFAULT_EXPIRY_SECONDS: 3600,
} as const;

export const UPLOAD = {
  MAX_AVATAR_SIZE: 5 * 1024 * 1024,
} as const;

export const asyncNoop = async () => {};
