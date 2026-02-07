import { User, Squad } from "@/lib/types/user";

export type ModalType =
  | "createEmployee"
  | "task"
  | "event"
  | "meeting"
  | "timeOff"
  | "timeOffForEmployee"
  | "viewTask"
  | "viewMeeting"
  | "viewTimeOff"
  | null;

export type ModalState = {
  type: ModalType;
  viewId?: number;
};

export type DashboardPageClientProps = {
  initialCurrentUser?: User;
  initialEmployees?: User[];
  initialSquads?: Squad[];
  initialDepartments?: string[];
};
