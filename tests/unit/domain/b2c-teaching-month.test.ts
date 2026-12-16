import { expect, it } from "vitest";
import {
  summarizeTeaching,
  teachingDayStatus,
} from "@/features/b2c/teaching-month";
import type { TeachingRow } from "@/features/b2c/teaching-schema";

const base = {
  teacher_id: "teacher-1",
  teacher_name: "Cô An",
  class_name: "Lớp A",
  ends_at: "2026-12-01T12:00:00Z",
  hourly_rate: 100000,
  check_in_photo: null,
  check_out_photo: null,
  check_in_latitude: null,
  check_in_longitude: null,
  check_in_accuracy: null,
  check_out_latitude: null,
  check_out_longitude: null,
  check_out_accuracy: null,
} as const;

it("tính công theo buổi đủ hai bước và gộp các buổi cùng ngày Việt Nam", () => {
  const rows: TeachingRow[] = [
    {
      ...base,
      id: "one",
      starts_at: "2026-11-30T18:00:00Z",
      check_in_at: "2026-11-30T18:02:00Z",
      check_out_at: "2026-11-30T19:03:00Z",
      teaching_hours: 1,
      salary: 100000,
    },
    {
      ...base,
      id: "two",
      starts_at: "2026-12-01T08:00:00Z",
      check_in_at: "2026-12-01T08:02:00Z",
      check_out_at: null,
      teaching_hours: 0,
      salary: null,
    },
    {
      ...base,
      id: "three",
      starts_at: "2026-12-02T08:00:00Z",
      check_in_at: null,
      check_out_at: null,
      teaching_hours: 0,
      salary: null,
    },
  ];
  expect(summarizeTeaching(rows)).toEqual({
    sessions: 3,
    completed: 1,
    incomplete: 1,
    days: 1,
    hours: 1,
    salary: 100000,
  });
  expect(teachingDayStatus(rows.slice(0, 2))).toBe("partial");
  expect(teachingDayStatus(rows.slice(2))).toBe("planned");
});
