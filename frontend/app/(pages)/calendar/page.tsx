import { startOfMonth, endOfMonth } from "date-fns";
import {
  getCurrentUserServer,
  getCalendarEventsServer,
} from "@/lib/server-api";
import { CalendarPageClient } from "./CalendarPageClient";

export default async function CalendarPage() {
  const currentUser = await getCurrentUserServer();

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const initialEvents = await getCalendarEventsServer(monthStart, monthEnd);

  return (
    <CalendarPageClient
      initialCurrentUser={currentUser}
      initialEvents={initialEvents}
    />
  );
}
