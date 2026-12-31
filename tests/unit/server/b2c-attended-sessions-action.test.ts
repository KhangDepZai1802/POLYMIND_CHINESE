import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), views: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ requireManager: vi.fn() }));
vi.mock("@/features/b2c/server/admissions-access", () => ({ requireAdmissionsAccess: vi.fn() }));
vi.mock("@/features/b2c/server/parent-access", () => ({ requireB2CParentAccess: vi.fn() }));
vi.mock("@/features/b2c/server/revalidate-views", () => ({ revalidateB2CViews: mocks.views }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    rpc: mocks.rpc,
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({
      data: { class_id: "c1", registered_sessions: 24, student: { code: "HV1" } }, error: null,
    }) }) }) }),
  }),
}));
import { updateB2CEnrollmentAction } from "@/features/b2c/server/actions";

const id = "11111111-1111-4111-8111-111111111111";
const SAVE = "save_b2c_session_summary_adjustment";
let adjustments: Record<string, unknown>;
let failing: string | null;
const names = () => mocks.rpc.mock.calls.map(([name]) => name);
function form(extra: Record<string, string> = {}) {
  const data = new FormData();
  for (const [k, v] of Object.entries({
    learning_goal: "", certificate_goal: "", customer_source: "", referrer_name: "",
    enrollment_id: id, phone: "0900000000", salesperson: "Thy", enrollment_date: "2026-01-01",
    program_slug: "tieng-trung", learning_start_date: "", tuition_end_date: "",
    status: "studying", withdrawal_reason: "", ...extra,
  })) data.set(k, v);
  return data;
}
const edit = { attended_sessions: "1", attended_expected: "4", attended_reason: "Nhập nhầm" };

beforeEach(() => {
  vi.clearAllMocks();
  adjustments = {};
  failing = null;
  mocks.rpc.mockImplementation(async (name: string) => {
    if (name === failing) return { data: null, error: { code: "42501", message: "Từ chối" } };
    if (name === "read_b2c_class_workspace")
      return { data: { rows: [{ enrollment_id: id, session_summary: { attended: 4, absent: 1, excused: 2, makeup: 3 } }] }, error: null };
    if (name === "read_b2c_session_summary_adjustments") return { data: adjustments, error: null };
    return { data: null, error: null };
  });
});

it("changes attended only and keeps the other counts", async () => {
  expect(await updateB2CEnrollmentAction({}, form(edit))).toHaveProperty("success");
  expect(mocks.rpc).toHaveBeenCalledWith(SAVE, { p_data: {
    class_id: "c1", enrollment_id: id, registered_sessions: 24,
    attended: 1, absent: 1, excused: 2, makeup: 1, reason: "Nhập nhầm",
  } });
  expect(mocks.views).toHaveBeenCalled();
});
it("saves the enrollment alone when sessions were not changed", async () => {
  expect(await updateB2CEnrollmentAction({}, form())).toHaveProperty("success");
  expect(names()).toEqual(["update_b2c_enrollment"]);
});
it("writes nothing when the count changed since the form opened", async () => {
  adjustments = { [id]: { attended: 9, absent: 0, excused: 0, makeup: 0 } };
  expect((await updateB2CEnrollmentAction({}, form(edit))).error).toContain("9");
  expect(names()).not.toContain("update_b2c_enrollment");
  expect(names()).not.toContain(SAVE);
});
it.each([{ attended_sessions: "" }, { attended_sessions: "1.5" }, { attended_reason: " " }])(
  "rejects invalid input %o", async (bad) => {
    expect(await updateB2CEnrollmentAction({}, form({ ...edit, ...bad }))).toHaveProperty("fieldErrors");
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
it("reports when only the enrollment was saved", async () => {
  failing = SAVE;
  expect((await updateB2CEnrollmentAction({}, form(edit))).error).toContain("chưa lưu được số buổi");
});
