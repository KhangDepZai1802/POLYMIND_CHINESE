import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  b2c: vi.fn(),
  today: vi.fn(),
  pending: vi.fn(),
  actor: vi.fn(),
  open: vi.fn(),
  push: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/features/b2c/server/weekly-attendance-actions", () => ({
  openWeeklyAttendanceAction: mocks.open,
}));
vi.mock("@/lib/auth/session", () => ({ requireTeaching: mocks.actor }));
vi.mock("@/features/attendance/server/queries", () => ({
  getAttendanceSheet: vi.fn(),
}));
vi.mock("@/features/attendance/components/attendance-roster", () => ({
  AttendanceRoster: () => null,
}));
vi.mock("@/features/dashboard/server/teacher-queries", () => ({
  getTeacherSessionsToday: mocks.today,
  getSessionsNeedingAttendance: mocks.pending,
}));
vi.mock("@/features/b2c/server/attendance-options", () => ({
  getB2CAttendanceOptions: mocks.b2c,
}));
import TeacherAttendancePage from "@/app/(dashboard)/teacher/attendance/page";
beforeEach(() => {
  vi.clearAllMocks();
  mocks.actor.mockResolvedValue({ role: "teacher" });
  mocks.today.mockResolvedValue([]);
  mocks.pending.mockResolvedValue([]);
  mocks.b2c.mockResolvedValue({
    allowed: true,
    weekly: [],
    meetings: [
      {
        id: "meeting-a",
        class_id: "class-a",
        code: "B2C-000002",
        name: "Pre-Movers",
        starts_at: "2026-10-16T10:30:00Z",
        ends_at: "2026-10-16T12:30:00Z",
        status: "planned",
        room_name: "",
      },
    ],
  });
});
afterEach(cleanup);
it("shows the B2C meeting in the attendance menu even when no enterprise sessions exist", async () => {
  render(await TeacherAttendancePage({ searchParams: Promise.resolve({}) }));
  expect(screen.getByText("B2C-000002 · Pre-Movers")).toBeInTheDocument();
  expect(screen.getByText(/17:30–19:30/)).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "Điểm danh học viên" }),
  ).toHaveAttribute(
    "href",
    "/teacher/b2c-classes/class-a?tab=attendance&meeting=meeting-a",
  );
});
it("preserves the enterprise session link alongside the B2C entry", async () => {
  mocks.today.mockResolvedValue([
    {
      id: "enterprise-a",
      classCode: "DN01",
      sessionNumber: 2,
      startsAt: "2026-10-16T01:00:00Z",
      endsAt: "2026-10-16T02:00:00Z",
      marked: 0,
      expected: 1,
      isFullyMarked: false,
    },
  ]);
  render(await TeacherAttendancePage({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole("link", { name: /DN01/ })).toHaveAttribute(
    "href",
    "/teacher/attendance?session=enterprise-a",
  );
  expect(
    screen.getByRole("link", { name: "Điểm danh học viên" }),
  ).toBeInTheDocument();
});
it("opens attendance for a weekly class that has no dated meeting yet", async () => {
  mocks.b2c.mockResolvedValue({
    allowed: true,
    meetings: [],
    weekly: [{ class_id: "class-w", code: "B2C-000005", name: "Teen 1", starts_at: "2026-12-31T12:00:00Z", ends_at: "2026-12-31T13:30:00Z" }],
  });
  mocks.open.mockResolvedValueOnce({ error: "Buổi học hôm nay đã hủy." });
  mocks.open.mockResolvedValueOnce({ href: "/opened" });
  const user = userEvent.setup();
  render(await TeacherAttendancePage({ searchParams: Promise.resolve({}) }));
  expect(screen.getByText(/19:00–20:30/)).toBeInTheDocument();
  const button = screen.getByRole("button", { name: "Điểm danh học viên Teen 1" });
  await user.click(button);
  expect(await screen.findByRole("alert")).toHaveTextContent("đã hủy");
  expect(mocks.push).not.toHaveBeenCalled();
  await user.click(button);
  await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/opened"));
  expect(mocks.open).toHaveBeenCalledWith("class-w");
});
