// Dates are stored as ISO strings and always formatted in UTC so that the
// server and the browser agree regardless of where either one runs.
const monthYear = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const shortMonthYear = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const fullDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export const formatMonthYear = (iso: string) => monthYear.format(new Date(iso));
export const formatShortMonthYear = (iso: string) =>
  shortMonthYear.format(new Date(iso));
export const formatDate = (iso: string) => fullDate.format(new Date(iso));
