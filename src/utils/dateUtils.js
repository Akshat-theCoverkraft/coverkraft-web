import { parse, format, isValid } from "date-fns";

/**
 * Try multiple date formats to parse the input reliably.
 */
const tryParseDate = (input, formats) => {
  for (const fmt of formats) {
    const parsed = parse(input, fmt, new Date());
    if (isValid(parsed)) return parsed;
  }
  return null;
};

export const formatDate = (inputDate) => {
  if (!inputDate || typeof inputDate !== "string") return "";

  const supportedFormats = [
    "dd/MM/yyyy HH:mm:ss",
    "dd/MM/yyyy",
    "yyyy-MM-dd",
    "yyyy-MM-dd HH:mm:ss",
  ];

  const parsedDate = tryParseDate(inputDate.trim(), supportedFormats);

  if (!parsedDate) {
    console.warn("Invalid date input:", inputDate);
    return "";
  }

  return format(parsedDate, "dd/MM/yyyy");
};

// Shared display formatters for API timestamps. Appointment times are kept in
// IST so every CoverKraft customer sees the same scheduled time.
export const formatAppointmentDate = (value) => new Intl.DateTimeFormat("en-IN", {
  weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata",
}).format(new Date(value));

export const formatAppointmentTime = (value) => new Intl.DateTimeFormat("en-IN", {
  hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata",
}).format(new Date(value));

export const isFutureAppointment = (value) => new Date(value).getTime() > Date.now();
