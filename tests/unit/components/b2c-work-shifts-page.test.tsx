import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { WorkShiftsPage } from "@/features/b2c/components/work-shifts-page";

const mocks = vi.hoisted(() => ({ read: vi.fn(), signed: vi.fn(), permissions: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({
  requireTeaching: async () => ({ role: "teacher" }),
  requireManager: async () => ({ role: "super_admin" }),
}));
vi.mock("@/features/b2c/server/permission-actions", () => ({
  getMyB2CPermissionsAction: mocks.permissions,
}));
vi.mock("@/features/b2c/server/permission-rpc", () => ({ permissionRpc: mocks.read }));
vi.mock("@/features/b2c/components/teaching-checkpoint", () => ({ TeachingCheckpoint: () => <button>Chụp và chấm ca</button> }));
vi.mock("@/features/b2c/components/admin-work-shift-dialog", () => ({
  AdminWorkShiftDialog: ({ mode }: { mode: string }) => <button>{mode}</button>,
}));
vi.mock("@/features/b2c/components/work-shift-registration", () => ({
  WorkShiftRegistration: () => <form aria-label="Đăng ký ca làm" />,
  CancelWorkShift: () => <button>Hủy ca</button>,
  PriceWorkShift: () => <form aria-label="Bổ sung đơn giá" />,
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: () => ({ select: () => ({ order: async () => ({
      data: [{ id: "teacher-1", full_name: "Cô Mai" }, { id: "teacher-2", full_name: "Cô Thy" }],
      error: null,
    }) }) }),
    storage: { from: () => ({ createSignedUrls: mocks.signed }) },
  }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.permissions.mockResolvedValue(["check_teaching", "view_pay"]);
  mocks.read.mockResolvedValue({
    rows: [{
      id: "shift-1", teacher_id: "teacher-1", teacher_name: "Cô Mai",
      starts_at: "2026-12-16T01:00:00Z", ends_at: "2026-12-16T05:00:00Z",
      check_in_at: "2026-12-16T01:05:00Z", check_out_at: "2026-12-16T05:02:00Z",
      check_in_photo: "shift-1/in.jpg", check_out_photo: "shift-1/out.jpg",
      check_in_latitude: 10.7, check_in_longitude: 106.6,
      check_out_latitude: 10.7, check_out_longitude: 106.6,
      work_hours: 3.95, salary: 395000, hourly_rate: 100000,
    }, {
      id: "shift-2", teacher_id: "teacher-1", teacher_name: "Cô Mai",
      starts_at: "2026-12-19T01:00:00Z", ends_at: "2026-12-19T05:00:00Z",
      check_in_at: null, check_out_at: null, work_hours: 0, hourly_rate: 100000,
    }],
    summary: [
      { teacher_id: "teacher-1", teacher_name: "Cô Mai", shifts: 2, completed: 1, hours: 3.95, salary: 395000 },
      { teacher_id: "teacher-2", teacher_name: "Cô Thy", shifts: 1, completed: 0, hours: 0 },
    ],
  });
  mocks.signed.mockResolvedValue({ data: [
    { path: "shift-1/in.jpg", signedUrl: "https://example.test/in" },
    { path: "shift-1/out.jpg", signedUrl: "https://example.test/out" },
  ] });
});

it("admin sees shift payroll by actual check-in/out without the legacy tab", async () => {
  render(await WorkShiftsPage({ params: { month: "2026-12" }, mine: false }));
  expect(screen.getByRole("heading", { name: "Tổng hợp theo giáo viên" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Xuất Excel" })).toHaveAttribute("href", "/api/export/b2c-work-shifts?month=2026-12");
  expect(screen.getAllByText("3,95 giờ").length).toBeGreaterThan(0);
  expect(screen.queryByRole("link", { name: "Buổi dạy cũ" })).not.toBeInTheDocument();
  expect(screen.getAllByText("Cô Mai").length).toBeGreaterThan(0);
  expect(screen.getByRole("link", { name: "Chi tiết Cô Mai" })).toHaveAttribute("href", "/admin/b2c/teaching?month=2026-12&teacher=teacher-1#shift-details");
  expect(screen.queryByRole("heading", { name: /Chi tiết ca làm/ })).not.toBeInTheDocument();
  expect(mocks.signed).not.toHaveBeenCalled();
  expect(mocks.read).toHaveBeenCalledWith("read_b2c_work_shifts", { p_month: "2026-12-01", p_mine: false });
});

it("switches a teacher's shifts between cards and a table", async () => {
  render(await WorkShiftsPage({ params: { month: "2026-12", teacher: "teacher-1", layout: "list" }, mine: false }));
  expect(screen.getByRole("columnheader", { name: "Check-out" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Danh sách" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Dạng thẻ" })).toHaveAttribute("href", "/admin/b2c/teaching?month=2026-12&teacher=teacher-1&layout=cards#shift-details");
});

it("renders and signs only the shifts for the selected teacher", async () => {
  render(await WorkShiftsPage({ params: { month: "2026-12", teacher: "teacher-2" }, mine: false }));
  expect(screen.getByRole("heading", { name: "Chi tiết ca làm · Cô Thy" })).toBeVisible();
  expect(screen.queryByText(/16\/12\/2026/)).not.toBeInTheDocument();
  expect(mocks.signed).not.toHaveBeenCalled();
});

it("opens the management screen only for a delegated teacher", async () => {
  mocks.read.mockResolvedValueOnce(false);
  await expect(WorkShiftsPage({ params: {}, mine: false, delegated: true })).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  mocks.read
    .mockResolvedValueOnce(true)
    .mockResolvedValueOnce({ rows: [], summary: [] })
    .mockResolvedValueOnce([{ id: "teacher-2", full_name: "Cô Thy" }]);
  render(await WorkShiftsPage({ params: {}, mine: false, delegated: true }));
  expect(screen.getByRole("button", { name: "add" })).toBeVisible();
  expect(mocks.read).toHaveBeenCalledWith("list_b2c_work_shift_teachers");
});

it("teacher sees self registration without the admin summary", async () => {
  render(await WorkShiftsPage({ params: { month: "2026-12" }, mine: true }));
  expect(screen.getByRole("form", { name: "Đăng ký ca làm" })).toBeVisible();
  expect(screen.getByText("16/12").compareDocumentPosition(screen.getByText("19/12"))).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
  expect(screen.getByRole("link", { name: "Công của tôi" })).toHaveAttribute(
    "href",
    "/teacher/b2c-teaching?month=2026-12&view=legacy",
  );
  expect(screen.getAllByText("3,95 giờ").length).toBeGreaterThan(0);
  expect(screen.queryByRole("heading", { name: "Tổng hợp theo giáo viên" })).not.toBeInTheDocument();
  expect(mocks.read).toHaveBeenCalledWith("read_b2c_work_shifts", { p_month: "2026-12-01", p_mine: true });
});
