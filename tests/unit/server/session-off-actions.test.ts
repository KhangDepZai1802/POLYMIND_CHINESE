import { beforeEach, describe, expect, it, vi } from "vitest";
const { rpc, requireTeaching, revalidatePath, editorData } = vi.hoisted(() => ({ rpc: vi.fn(), requireTeaching: vi.fn(), revalidatePath: vi.fn(), editorData: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/auth/session", () => ({ requireTeaching }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ rpc }) }));
vi.mock("@/features/session-reports/server/queries", () => ({ completionOf: vi.fn(), getSessionReportEditorData: editorData }));
import { reportSessionOffAction, submitSessionReportAction } from "@/features/session-reports/server/actions";
const input = { sessionId: "cfb0dd24-b484-4430-a7aa-efb858181360", expectedUpdatedAt: "2026-11-12T00:00:00+00:00", reason: "Ngân hàng nghỉ", confirmed: true };

describe("reportSessionOffAction", () => {
  beforeEach(() => vi.clearAllMocks());
  it("rejects the teaching-submit action for an existing off report", async () => {
    editorData.mockResolvedValue({ report: { outcome: "off" } });
    const form = new FormData();
    form.set("session_id", input.sessionId);
    expect((await submitSessionReportAction(form)).error).toContain("đã báo nghỉ");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("requires explicit confirmation before any database write", async () => {
    expect((await reportSessionOffAction({ ...input, confirmed: false })).error).toBeTruthy();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("uses the atomic off RPC and invalidates affected calendars and reports", async () => {
    rpc.mockResolvedValue({ error: null });
    expect((await reportSessionOffAction(input)).success).toBeTruthy();
    expect(requireTeaching).toHaveBeenCalledWith("super_admin");
    expect(rpc).toHaveBeenCalledExactlyOnceWith("report_session_off", {
      p_session_id: input.sessionId, p_reason: input.reason, p_expected_updated_at: input.expectedUpdatedAt,
    });
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });
  it("surfaces stale-state errors without success or invalidation", async () => {
    rpc.mockResolvedValue({ error: { code: "P0001", message: "Buổi học vừa thay đổi. Vui lòng tải lại." } });
    expect(await reportSessionOffAction(input)).toEqual({ error: "Buổi học vừa thay đổi. Vui lòng tải lại." });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
