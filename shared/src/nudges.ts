import { DateTime, IANAZone } from "luxon";
import { z } from "zod";

export const ReminderSchedule = z.object({
  shopDay: z.number().int().min(0).max(6),
  shopTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  nudgeLeadHours: z.number().int().min(0).max(167),
  timezone: z.string().max(100).refine(zone => IANAZone.isValidZone(zone)),
});
export type ReminderSchedule = z.infer<typeof ReminderSchedule>;

// Calculate the weekly reminder in local wall time so calendar and push agree across DST.
export function nextReminder(schedule: ReminderSchedule, after: number) {
  const now = DateTime.fromMillis(after, { zone: schedule.timezone });
  const [hour, minute] = schedule.shopTime.split(":").map(Number);
  const minutes = schedule.shopDay * 1440 + hour! * 60 + minute! - schedule.nudgeLeadHours * 60;
  const inWeek = (minutes + 10080) % 10080;
  const weekday = Math.floor(inWeek / 1440);
  const days = (weekday - now.weekday % 7 + 7) % 7;
  const at = (offset: number) => now.plus({ days: offset }).set({
    hour: Math.floor(inWeek / 60) % 24, minute: inWeek % 60, second: 0, millisecond: 0,
  });
  return at(days).toMillis() > after ? at(days) : at(days + 7);
}
