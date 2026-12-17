import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { B2CTeachingPage } from "@/features/b2c/components/teaching-page";
const mocks = vi.hoisted(() => ({
  role: "super_admin",
  rpc: vi.fn(),
  signed: vi.fn(),
  readWorkShifts: vi.fn(),
}));
vi.mock("@/lib/auth/session", () => ({
  requireManager: async () => ({ role: mocks.role }),
  requireTeaching: async () => ({ role: "teacher" }),
}));
vi.mock("@/features/b2c/server/permission-actions", () => ({
  getMyB2CPermissionsAction: async () => ["view_pay"],
}));
vi.mock("@/features/b2c/server/permission-rpc", () => ({
  permissionRpc: mocks.readWorkShifts,
}));
vi.mock("@/features/b2c/components/teaching-dialog", () => ({
  TeachingSessionDialog: () => <button>Thêm buổi dạy</button>,
}));
vi.mock("@/features/b2c/components/teaching-checkpoint", () => ({
  TeachingCheckpoint: () => null,
}));
vi.mock("@/features/b2c/components/teaching-setup", () => ({
  TeachingSetup: () => null,
}));
vi.mock("@/features/b2c/server/teaching-actions", () => ({
  archiveTeachingSessionAction: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    rpc: mocks.rpc,
    storage: { from: () => ({ createSignedUrls: mocks.signed }) },
    from: () => {
      const q = {
        select: () => q,
        in: () => q,
        not: () => q,
        order: async () => ({ data: [], error: null }),
      };
      return q;
    },
  }),
}));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.role = "super_admin";
  mocks.readWorkShifts.mockResolvedValue({ rows: [], summary: [] });
  mocks.rpc.mockResolvedValue({
    error: null,
    data: {
      total: 1,
      hours: 1.5,
      salary: 150000,
      rows: [
        {
          id: "s1",
          class_name: "Starter Hero",
          teacher_name: "Cô Lê",
          teacher_id: "teacher-one",
          starts_at: "2026-10-21T11:00:00Z",
          ends_at: "2026-10-21T12:30:00Z",
          hourly_rate: 100000,
          teaching_hours: 1.5,
          salary: 150000,
          check_in_at: "2026-10-21T11:02:00Z",
          check_out_at: "2026-10-21T12:39:00Z",
          check_in_photo: "in.jpg",
          check_out_photo: "out.jpg",
        },
      ],
    },
  });
  mocks.signed.mockResolvedValue({
    data: [
      { path: "in.jpg", signedUrl: "https://example.test/in" },
      { path: "out.jpg", signedUrl: "https://example.test/out" },
    ],
  });
});
it("lets the administrator delete and shows both checkpoint thumbnails", async () => {
  render(await B2CTeachingPage({ params: { month: "2026-10" }, mine: false }));
  expect(
    screen.getByRole("button", { name: /Xóa buổi dạy Starter Hero/ }),
  ).toBeVisible();
  expect(screen.getAllByRole("img")).toHaveLength(2);
  expect(mocks.signed).toHaveBeenCalledWith(["in.jpg", "out.jpg"], 300);
});
it("does not expose the delete control to an academic manager", async () => {
  mocks.role = "academic_manager";
  render(await B2CTeachingPage({ params: {}, mine: false }));
  expect(
    screen.queryByRole("button", { name: /Xóa buổi dạy/ }),
  ).not.toBeInTheDocument();
});
it("does not expose payroll deletion on the teacher's own page", async () => {
  render(await B2CTeachingPage({ params: {}, mine: true }));
  expect(
    screen.queryByRole("button", { name: /Xóa buổi dạy/ }),
  ).not.toBeInTheDocument();
  expect(screen.getAllByRole("img")).toHaveLength(2);
});
it("shows the monthly teacher summary without replacing the existing detail view", async () => {
  render(
    await B2CTeachingPage({
      params: { month: "2026-10", view: "legacy-summary" },
      mine: false,
    }),
  );
  expect(
    screen.getByRole("heading", { name: /Tổng hợp chấm công/ }),
  ).toBeVisible();
  expect(
    screen.getByRole("table", { name: /Bảng chấm công giáo viên/ }),
  ).toHaveTextContent("Cô Lê");
  expect(
    screen.getByRole("link", { name: "Chi tiết buổi dạy" }),
  ).toHaveAttribute("href", "/admin/b2c/teaching?month=2026-10&view=legacy");
});

it("keeps the teacher's personal history selected while changing months", async () => {
  render(await B2CTeachingPage({
    params: { month: "2026-10", view: "legacy" },
    mine: true,
  }));
  expect(screen.getByRole("heading", { name: "Công của tôi · 10/2026" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Tháng trước" })).toHaveAttribute(
    "href",
    "/teacher/b2c-teaching?month=2026-09&view=legacy",
  );
  expect(screen.getByRole("link", { name: "Đăng ký ca" })).toHaveAttribute(
    "href",
    "/teacher/b2c-teaching?month=2026-10",
  );
  expect(mocks.rpc).toHaveBeenCalledWith("get_b2c_teaching_page", {
    p_month: "2026-10-01",
    p_page: 0,
    p_mine: true,
  });
});

it("shows a registered shift on the calendar and flags its late check-in before check-out", async () => {
  mocks.readWorkShifts.mockResolvedValue({
    rows: [{
      id: "shift-one",
      starts_at: "2026-10-17T01:00:00Z",
      ends_at: "2026-10-17T05:00:00Z",
      check_in_at: "2026-10-17T01:24:43Z",
      check_out_at: null,
      check_in_photo: "shift-one/in.jpg",
      work_hours: 0,
    }],
    summary: [],
  });
  mocks.signed.mockImplementation(async (paths: string[]) => ({
    data: paths.map((path) => ({ path, signedUrl: `https://example.test/${path}` })),
  }));
  render(await B2CTeachingPage({
    params: { month: "2026-10", view: "legacy" },
    mine: true,
  }));

  expect(mocks.readWorkShifts).toHaveBeenCalledWith("read_b2c_work_shifts", {
    p_month: "2026-10-01",
    p_mine: true,
  });
  fireEvent.click(screen.getByRole("button", { name: /Ngày 17\/10.*1 ca.*check-in trễ/ }));
  expect(screen.getByText("Trễ 24 phút")).toBeVisible();
  expect(screen.getByText("Chưa check-out")).toBeVisible();
  fireEvent.click(screen.getByText("Ca làm"));
  expect(screen.getByText("08:24")).toBeVisible();
  expect(screen.getByRole("img", { name: "ảnh Check-in · Ca làm" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /Ngày 21\/10.*1 buổi dạy/ }));
  expect(screen.getByText("Starter Hero")).toBeVisible();
  expect(screen.queryByText("Trễ 24 phút")).not.toBeInTheDocument();
});
