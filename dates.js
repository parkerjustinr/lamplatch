/*
  Date rules. Every date is a local date at noon, so time zones and daylight
  saving never move a day. Never parse "YYYY-MM-DD" with new Date(string).
*/

const HOLIDAYS = ["01-01", "07-04", "12-25"];
const atNoon = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
const pad = n => String(n).padStart(2, "0");
const isWorkday = d => d.getDay() !== 0 && d.getDay() !== 6 &&
  !HOLIDAYS.includes(pad(d.getMonth() + 1) + "-" + pad(d.getDate()));
const step = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
// Most recent workday, today included. Seed dates count from here.
function anchor(today) { let d = atNoon(today); while (!isWorkday(d)) d = step(d, -1); return d; }
// Move n workdays forward (n > 0) or back (n < 0).
function addWorkdays(from, n) {
  let d = atNoon(from); const dir = n < 0 ? -1 : 1;
  for (let left = Math.abs(n); left > 0;) { d = step(d, dir); if (isWorkday(d)) left--; }
  return d;
}
// Workdays after `from`, up to and including `to`.
function workdaysBetween(from, to) {
  let n = 0; const end = atNoon(to);
  for (let d = step(from, 1); d <= end; d = step(d, 1)) if (isWorkday(d)) n++;
  return n;
}

// Today, or the ?today=YYYY-MM-DD override. The string is split by hand.
function readToday(search) {
  const fallback = atNoon(new Date());
  const value = new URLSearchParams(search || "").get("today");
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return fallback;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  // Reject dates that roll over, such as 2026-02-31.
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return fallback;
  return date;
}

const sameDay = (a, b) => a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// Monday of the week that contains d.
const mondayOf = d => step(d, -((d.getDay() + 6) % 7));

// "2026-12-17", for <time datetime>.
const isoDate = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());

// "Today", "Yesterday", otherwise "Thu, Dec 17".
function formatShort(d, today) {
  if (sameDay(d, today)) return "Today";
  if (sameDay(d, step(today, -1))) return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// "January 25".
const formatMonthDay = d => d.toLocaleDateString("en-US", { month: "long", day: "numeric" });

// "Monday, December 28".
const formatLong = d => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
