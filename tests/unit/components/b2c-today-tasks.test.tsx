import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/features/b2c/components/care-log-dialog", () => ({
  CareLogDialog: () => null,
}));
import { TodayTasks } from "@/features/b2c/components/today-tasks";
import type { TodayTask } from "@/features/b2c/domain/today-tasks";

const task = (name: string, changes: Partial<TodayTask>): TodayTask => ({
  id: name,
  group: "tuition",
  title: name,
  detail: "A1",
  date: "2026-12-25",
  href: "/admin/b2c/students",
  action: "Xử lý học phí",
  scope: "B2C",
  ...changes,
});
const tasks = [
  task("Quá", { date: "2026-12-20", due: "overdue" }),
  task("Nay", { due: "today" }),
  task("Sắp", { date: "2026-12-30", due: "upcoming" }),
  task("Thiếu", { group: "tuition_missing", date: null }),
];
afterEach(cleanup);

it("opens on the tuition group from the reminder link and splits by due state", () => {
  render(<TodayTasks tasks={tasks} today="2026-12-25" initialGroup="tuition" />);
  expect(screen.getByText("Quá hạn: 20/12/2026")).toBeInTheDocument();
  expect(screen.queryByText("Thiếu")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Sắp đến hạn/ }));
  expect(screen.getByText("Sắp đến: 30/12/2026")).toBeInTheDocument();
  expect(screen.queryByText("Nay")).not.toBeInTheDocument();
});
it("shows students without an end date instead of hiding them", () => {
  render(<TodayTasks tasks={tasks} today="2026-12-25" />);
  expect(screen.getByText("Thiếu")).toBeInTheDocument();
  expect(screen.getByText("Chưa có ngày")).toBeInTheDocument();
});
