import { User, Squad } from "@/lib/types/user";
import { TimeOffRequest } from "@/app/(pages)/time-off/types";
import { TeamTask } from "@/features/jira/utils/types";
import { TIME } from "@/lib/constants";

export type TeamsPageClientProps = {
  initialCurrentUser?: User;
  initialSquads?: Squad[];
  initialDepartments?: string[];
  initialAllUsers?: User[];
};

export type SelectionType = "squad" | "department";

export type TeamSelection = {
  type: SelectionType;
  id: string | null;
};

export type TaskCategory = "upcoming" | "completed" | "overdue" | "approaching";

export type CategorizedTasks = {
  upcoming: TeamTask[];
  completed: TeamTask[];
  overdue: TeamTask[];
  approaching: TeamTask[];
};

export type TeamMember = User & {
  isOnLeave?: boolean;
};

export type SelectOption = {
  value: string;
  label: string;
  type: SelectionType;
};

export type GroupedSelectOptions = {
  squads: SelectOption[];
  departments: SelectOption[];
};

export const getGroupedOptions = (
  squads: Squad[],
  departments: string[],
): GroupedSelectOptions => {
  return {
    squads: squads.map((squad) => ({
      value: squad.id.toString(),
      label: squad.name,
      type: "squad" as SelectionType,
    })),
    departments: departments.map((dept) => ({
      value: dept,
      label: dept,
      type: "department" as SelectionType,
    })),
  };
};

export const categorizeTask = (task: TeamTask): TaskCategory => {
  const dueDate = task.due_date ? new Date(task.due_date) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const statusLower = task.status.toLowerCase();
  if (statusLower.includes("done") || statusLower.includes("complete")) {
    return "completed";
  }

  if (!dueDate) {
    return "upcoming";
  }

  const dueDateNormalized = new Date(dueDate);
  dueDateNormalized.setHours(0, 0, 0, 0);
  const diffTime = dueDateNormalized.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / TIME.MS_PER_DAY);

  if (diffDays < 0) {
    return "overdue";
  }
  if (diffDays <= 7) {
    return "approaching";
  }
  return "upcoming";
};

export const categorizeTasks = (tasks: TeamTask[]): CategorizedTasks => {
  const result: CategorizedTasks = {
    upcoming: [],
    completed: [],
    overdue: [],
    approaching: [],
  };

  tasks.forEach((task) => {
    const category = categorizeTask(task);
    result[category].push(task);
  });

  return result;
};

export const filterTimeOffByTeam = (
  timeOffRequests: TimeOffRequest[] | null | undefined,
  allUsers: User[],
  type: SelectionType,
  id: string | null,
): TimeOffRequest[] => {
  if (!id || !timeOffRequests) return [];

  const memberIds = new Set<number>();

  if (type === "squad") {
    const squadId = parseInt(id, 10);
    allUsers.forEach((user) => {
      if (user.squads?.some((squad) => squad.id === squadId)) {
        memberIds.add(user.id);
      }
    });
  } else {
    allUsers.forEach((user) => {
      if (user.department === id) {
        memberIds.add(user.id);
      }
    });
  }

  return timeOffRequests.filter((request) => memberIds.has(request.user_id));
};

export const filterTasksByTeam = (
  tasks: TeamTask[] | null | undefined,
  allUsers: User[],
  type: SelectionType,
  id: string | null,
): TeamTask[] => {
  if (!id || !tasks) return [];

  const memberIds = new Set<number>();

  if (type === "squad") {
    const squadId = parseInt(id, 10);
    allUsers.forEach((user) => {
      if (user.squads?.some((squad) => squad.id === squadId)) {
        memberIds.add(user.id);
      }
    });
  } else {
    allUsers.forEach((user) => {
      if (user.department === id) {
        memberIds.add(user.id);
      }
    });
  }

  return tasks.filter(
    (task) => task.employee && memberIds.has(task.employee.id),
  );
};

export const filterMembersByTeam = (
  allUsers: User[],
  type: SelectionType,
  id: string | null,
): User[] => {
  if (!id) return [];

  if (type === "squad") {
    const squadId = parseInt(id, 10);
    return allUsers.filter((user) =>
      user.squads?.some((squad) => squad.id === squadId),
    );
  } else {
    return allUsers.filter((user) => user.department === id);
  }
};
