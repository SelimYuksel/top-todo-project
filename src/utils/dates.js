import { format, isPast, isThisYear, isToday, isTomorrow, isValid, parseISO } from "date-fns";

const toDate = (isoString) => {
  if (!isoString) return null;
  const date = parseISO(isoString);
  return isValid(date) ? date : null;
};

export function formatDueDate(isoString) {
  const date = toDate(isoString);
  if (!date) return "No due date";
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  return format(date, isThisYear(date) ? "MMM d" : "MMM d, yyyy");
}

export function isOverdue(isoString) {
  const date = toDate(isoString);
  return Boolean(date) && isPast(date) && !isToday(date);
}
