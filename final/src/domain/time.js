// Time parsing and request validation (AC1, AC2). Single source of truth.

export const MAX_DURATION_MINUTES = 120;

export function toMinutes(date, time) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return Date.UTC(y, m - 1, d, hh, mm) / 60000;
}

/**
 * Time of day ("HH:MM") for a value from toMinutes(). toMinutes counts UTC minutes,
 * so the remainder of a day is the clock time. The wrap past midnight is defensive only:
 * start and end share one date, so a too-long slot always ends on the same day.
 */
function formatTimeOfDay(totalMinutes) {
  const m = totalMinutes % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** Issue #1: say how long the request was, what the limit is and how to fix it. */
function tooLongMessage(start, end, startMinutes, minutes) {
  const latestEnd = formatTimeOfDay(startMinutes + MAX_DURATION_MINUTES);
  return `Too long: ${start}–${end} is ${minutes} minutes. Bookings are limited to ` +
    `${MAX_DURATION_MINUTES} minutes — choose an end time no later than ${latestEnd}.`;
}

/**
 * Validates a requested slot.
 * @returns {{ok: true, start: number, end: number} | {ok: false, code: string, message: string}}
 */
export function validateSlot({ date, start, end }, now) {
  if (!date || !start || !end) {
    return { ok: false, code: "incomplete", message: "Choose a date, a start time and an end time." };
  }
  const s = toMinutes(date, start);
  const e = toMinutes(date, end);
  if (e <= s) return { ok: false, code: "order", message: "End time must be after start time." };
  if (s < toMinutes(now.date, now.time)) {
    return { ok: false, code: "past", message: "Start time cannot be in the past." };
  }
  if (e - s > MAX_DURATION_MINUTES) {
    return { ok: false, code: "too-long", message: tooLongMessage(start, end, s, e - s) };
  }
  return { ok: true, start: s, end: e };
}
