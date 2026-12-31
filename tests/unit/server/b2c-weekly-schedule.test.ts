import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  teaching: vi.fn(),
  rpc: vi.fn(),
  revalidate: vi.fn(),
}));
vi.mock("@/lib/auth/session", () => ({ requireTeaching: mocks.teaching }));
vi.mock("@/features/b2c/server/permission-rpc", () => ({ permissionRpc: mocks.rpc }));
vi.mock("@/features/b2c/server/revalidate-views", () => ({ revalidateB2CViews: mocks.revalidate }));
import { readWeeklyScheduleAction, saveWeeklyScheduleAction } from "@/features/b2c/server/weekly-schedule-actions";
const input = {
  class_id: "11111111-1111-4111-8111-111111111111",
  expected_updated_at: "2026-10-16T00:00:00Z",
  teacher_name: "Cô Tú",
  weekdays: ["T4", "T2", "T2"],
  start_time: "18:00",
  end_time: "19:30",
};
describe("save B2C weekly schedule", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });
  it("checks the session before reading or changing data", async () => {
    mocks.teaching.mockRejectedValue(new Error("denied"));
    await expect(saveWeeklyScheduleAction(input)).rejects.toThrow("denied");
    await expect(readWeeklyScheduleAction(input.class_id)).rejects.toThrow("denied");
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("saves through the permission-checked RPC with a stale-write guard", async () => {
    expect(await saveWeeklyScheduleAction(input)).toHaveProperty("success");
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("save_b2c_weekly_schedule", {
      p_class_id: input.class_id,
      p_teacher_name: "Cô Tú",
      p_weekdays: "T2-T4",
      p_time: "18:00–19:30",
      p_expected_updated_at: input.expected_updated_at,
    });
    expect(mocks.revalidate).toHaveBeenCalledOnce();
  });
  it("shows the refusal and does not refresh when the RPC rejects the change", async () => {
    mocks.rpc.mockRejectedValue(new Error("Không có quyền sửa lịch lớp này."));
    expect(await saveWeeklyScheduleAction(input)).toEqual({ error: "Không có quyền sửa lịch lớp này." });
    expect(mocks.revalidate).not.toHaveBeenCalled();
  });
  it("rejects invalid times before contacting the database", async () => {
    expect(await saveWeeklyScheduleAction({ ...input, end_time: "17:00" })).toHaveProperty("error");
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});
