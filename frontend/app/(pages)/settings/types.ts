import { User, JiraSettings, JiraUserWithMapping } from "@/lib/types";

export type SettingsPageClientProps = {
  initialJiraSettings: JiraSettings;
  initialJiraUsers: JiraUserWithMapping[];
  initialAllUsers: User[];
  isAdmin: boolean;
};
