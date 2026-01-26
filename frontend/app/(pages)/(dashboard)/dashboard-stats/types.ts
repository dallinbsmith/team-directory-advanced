import { User } from "@/lib/types/user";

export type TabType = "upcoming" | "pending";

export type TimeOffWidgetProps = {
  animate?: boolean;
  onViewTimeOff?: (id: number) => void;
};

export type StatsCardsProps = {
  employees: User[];
};

export type DepartmentSegment = {
  department: string;
  count: number;
  color: string;
  percentage: number;
};

export type SquadStat = {
  id: number;
  name: string;
  count: number;
  segments: DepartmentSegment[];
};

export type SquadBreakdownProps = {
  employees: User[];
};
