import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { TeachingMonthCalendar } from "@/features/b2c/components/teaching-month-calendar";
import type { TeachingRow } from "@/features/b2c/teaching-schema";

it("shows the teacher's own day and its recorded check-in without guessing absence on empty days", () => {
  const row = {
    id: "one",
    teacher_id: "teacher-one",
    class_name: "Lớp Sơ cấp",
    starts_at: "2026-12-16T09:00:00Z",
    ends_at: "2026-12-16T11:00:00Z",
    check_in_at: "2026-12-16T09:05:00Z",
    check_out_at: null,
    teaching_hours: 0,
  } as TeachingRow;
  render(
    <TeachingMonthCalendar
      month="2026-12"
      rows={[row]}
      canPay={true}
      today="2026-12-16"
    />,
  );
  expect(screen.getByText(/Công của tôi/)).toBeVisible();
  expect(
    screen.getByText("Chưa check-out", { selector: "span" }),
  ).toBeVisible();
  expect(screen.getByText("16:05")).not.toBeVisible();
  fireEvent.click(screen.getByText("Lớp Sơ cấp"));
  expect(screen.getByText("16:05")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /Ngày 17\/12/ }));
  expect(
    screen.getByText("Ngày này chưa có buổi chấm công được ghi nhận."),
  ).toBeVisible();
  expect(screen.queryByText("Vắng")).not.toBeInTheDocument();
});
