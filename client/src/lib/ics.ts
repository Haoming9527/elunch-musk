import { nextReminder, type ReminderSchedule } from "@elunch/shared";

export function reminderCalendar(schedule: ReminderSchedule, origin: string, now = Date.now()) {
  const first = nextReminder(schedule, now);
  const plan = new URL("/plan", origin);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//E-lunch Musk//Shopping Reminder//EN",
    "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    "UID:weekly-shop-reminder@" + plan.hostname,
    "DTSTAMP:" + new Date(now).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,""),
    "DTSTART;TZID=" + schedule.timezone + ":" + first.toFormat("yyyyMMdd'T'HHmmss"),
    "DURATION:PT5M", "RRULE:FREQ=WEEKLY", "SUMMARY:Review your weekly plan and groceries",
    "DESCRIPTION:Open your lunch plan: " + plan.href, "URL:" + plan.href,
    "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", "DESCRIPTION:Review your lunch plan",
    "END:VALARM", "END:VEVENT", "END:VCALENDAR", "",
  ].map(line => line.match(/.{1,70}/g)?.join("\r\n ") ?? "").join("\r\n");
}

export function downloadReminder(schedule: ReminderSchedule) {
  const url = URL.createObjectURL(new Blob([reminderCalendar(schedule, location.origin)], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url; link.download = "weekly-shopping-reminder.ics"; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
