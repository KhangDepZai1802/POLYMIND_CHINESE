/** Số ngày nhắc trước. Khớp `v_today + 7` trong app.run_b2c_tuition_reminders. */
export const TUITION_REMINDER_DAYS = 7;

export const TUITION_DUE_LABELS = {
  upcoming: "Sắp đến hạn",
  today: "Hôm nay",
  overdue: "Quá hạn",
} as const;
export type TuitionDueState = keyof typeof TUITION_DUE_LABELS;

/** Hai tham số là ngày Việt Nam dạng YYYY-MM-DD; `null` là chưa cần nhắc. */
export function tuitionDueState(
  endDate: string,
  today: string,
): TuitionDueState | null {
  if (endDate < today) return "overdue";
  if (endDate === today) return "today";
  const until = new Date(`${today}T00:00:00Z`);
  until.setUTCDate(until.getUTCDate() + TUITION_REMINDER_DAYS);
  return endDate <= until.toISOString().slice(0, 10) ? "upcoming" : null;
}
