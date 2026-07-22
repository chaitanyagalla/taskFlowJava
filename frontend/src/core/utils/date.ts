export function formatDate(value: string | null, includeRelative = true) {
  if (!value) return "No due date";
  const date = new Date(`${value}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((date.getTime() - today.getTime()) / 86_400_000);
  if (includeRelative && Math.abs(days) < 7) {
    if (days === 0) return "Today";
    if (days === 1) return "Tomorrow";
    if (days === -1) return "Yesterday";
    return days > 0 ? `In ${days} days` : `${Math.abs(days)} days ago`;
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function isOverdue(value: string | null) {
  return Boolean(value && new Date(`${value}T23:59:59`) < new Date());
}
