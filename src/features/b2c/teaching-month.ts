import { dateKeyInVN } from "@/lib/dates";
import type { TeachingRow } from "./teaching-schema";

export type TeachingTotals = {
  sessions: number;
  completed: number;
  incomplete: number;
  days: number;
  hours: number;
  salary: number;
};

export function summarizeTeaching(rows: TeachingRow[]): TeachingTotals {
  return {
    sessions: rows.length,
    completed: rows.filter((row) => row.check_in_at && row.check_out_at).length,
    incomplete: rows.filter((row) => row.check_in_at && !row.check_out_at)
      .length,
    days: new Set(
      rows
        .filter((row) => row.check_in_at)
        .map((row) => dateKeyInVN(row.starts_at)),
    ).size,
    hours: rows.reduce(
      (sum, row) =>
        sum +
        (row.check_in_at && row.check_out_at
          ? Number(row.teaching_hours ?? 0)
          : 0),
      0,
    ),
    salary: rows.reduce((sum, row) => sum + Number(row.salary ?? 0), 0),
  };
}

export function teachingDayStatus(
  rows: TeachingRow[],
): "complete" | "partial" | "planned" {
  if (rows.every((row) => row.check_in_at && row.check_out_at))
    return "complete";
  if (rows.some((row) => row.check_in_at)) return "partial";
  return "planned";
}
