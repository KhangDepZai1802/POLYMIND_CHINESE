import { beforeEach, describe, expect, it, vi } from "vitest";
const { createClient } = vi.hoisted(() => ({ createClient: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient }));
vi.mock("@/lib/supabase/signed-urls", () => ({ signPaths: vi.fn() }));
import { getAdminTeacherReports, getTeacherReportQueue, isOverdue } from "@/features/session-reports/server/queries";

function mockDb(results: Record<string, unknown[][]>) {
  return { from: vi.fn((table: string) => {
    const rows = results[table]?.shift() ?? [];
    const builder: Record<string, unknown> = {};
    for (const method of ["select", "lt", "neq", "eq", "order", "limit", "in", "gte", "lte"]) {
      builder[method] = vi.fn(() => builder);
    }
    builder.then = (resolve: (value: unknown) => unknown) => Promise.resolve({ data: rows, error: null }).then(resolve);
    return builder;
  }) };
}
const session = { id: "session", class_id: "class", session_number: 20,
  starts_at: "2026-11-12T07:00:00Z", ends_at: "2026-11-12T08:30:00Z",
  status: "cancelled", class: { id: "class", code: "VCB", name: "Lớp ngân hàng" } };

describe("Off reports stay visible without counting as taught", () => {
  beforeEach(() => vi.clearAllMocks());
  it("teacher history retains an off report with zero attendance and no overdue flag", async () => {
    createClient.mockResolvedValue(mockDb({ class_sessions: [[], [session]], enrollments: [[]],
      attendance_records: [[]], session_reports: [[{ session_id: "session", status: "submitted", outcome: "off", off_reason: "Lớp nghỉ" }]] }));
    const rows = await getTeacherReportQueue();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ reportOutcome: "off", reportStatus: "submitted", offReason: "Lớp nghỉ", attendanceDone: false });
    expect(isOverdue(rows[0]!)).toBe(false);
  });
  it("admin can open the off report while taught counts, missing and score averages exclude it", async () => {
    const taught = { ...session, id: "taught", status: "completed", report: { id: "report-taught", status: "submitted", outcome: "taught", comprehension_level: 3 } };
    const off = { ...session, report: { id: "report-off", status: "submitted", outcome: "off", off_reason: "Ngân hàng nghỉ", comprehension_level: 5, has_issue: true, issue_severity: "high" } };
    createClient.mockResolvedValue(mockDb({ class_sessions: [[taught], [off]], enrollments: [[]], attendance_records: [[]], class_teachers: [[]], profiles: [[]] }));
    const data = await getAdminTeacherReports({});
    expect(data.rows).toHaveLength(2);
    expect(data.rows.find((r) => r.status === "off")).toMatchObject({ reportId: "report-off", topic: "Ngân hàng nghỉ", comprehension: null });
    expect(data.stats).toMatchObject({ taught: 1, submitted: 1, missing: 0, avgComprehension: 3 });
    expect(data.attention).toEqual([]);
  });
});
