import ExcelJS from "exceljs";
import { expect, it, vi } from "vitest";
import { GET } from "@/app/api/export/b2c-work-shifts/route";

const mocks = vi.hoisted(() => ({ actor: vi.fn(), read: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({ getCurrentUser: mocks.actor }));
vi.mock("@/features/b2c/server/permission-rpc", () => ({ permissionRpc: mocks.read }));

const url = "https://polymind.vn/api/export/b2c-work-shifts?month=2026-12";

it("restricts Excel export to managers", async () => {
  mocks.read.mockClear();
  mocks.read.mockResolvedValue(false);
  mocks.actor.mockResolvedValue({ role: "teacher" });
  expect((await GET(new Request(url))).status).toBe(403);
  expect(mocks.read).toHaveBeenCalledExactlyOnceWith("can_manage_b2c_work_shifts");
});

it("allows a teacher with the scoped work shift grant to export", async () => {
  mocks.actor.mockResolvedValue({ role: "teacher" });
  mocks.read.mockResolvedValueOnce(true).mockResolvedValueOnce({ rows: [], summary: [] });
  expect((await GET(new Request(url))).status).toBe(200);
});

it("downloads a workbook with numeric totals and shift details for the selected month", async () => {
  mocks.actor.mockResolvedValue({ role: "super_admin" });
  mocks.read.mockResolvedValue({
    summary: [{ teacher_id: "gv", teacher_name: "Cô Thy", shifts: 1, completed: 1, hours: 3.6, salary: 360000 }],
    rows: [{
      teacher_id: "gv", teacher_name: "Cô Thy", starts_at: "2026-12-17T01:00:00Z",
      ends_at: "2026-12-17T05:00:00Z", check_in_at: "2026-12-17T01:24:00Z",
      check_out_at: "2026-12-17T05:00:00Z", work_hours: 3.6, salary: 360000, hourly_rate: 100000,
    }],
  });
  const response = await GET(new Request(url));
  expect(response.headers.get("Content-Disposition")).toContain("cham-cong-b2c-2026-12.xlsx");
  expect(mocks.read).toHaveBeenCalledWith("read_b2c_work_shifts", { p_month: "2026-12-01", p_mine: false });
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await response.arrayBuffer());
  expect(workbook.getWorksheet("Tổng hợp")?.getCell("D2").value).toBe(3.6);
  expect(workbook.getWorksheet("Tổng hợp")?.getCell("F2").value).toBe(1);
  expect(workbook.getWorksheet("Chi tiết ca")?.getCell("E2").value).toBe("08:24");
});
