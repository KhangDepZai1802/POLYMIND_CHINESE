import { beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ rpc: vi.fn(), rows: vi.fn(), allowed: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/features/b2c/server/permission-rpc", () => ({ permissionRpc: mocks.allowed }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    rpc: mocks.rpc,
    from: () => ({ select: () => ({ eq: () => ({ order: mocks.rows }) }) }),
  }),
}));
import { getTeacherAccountDirectory } from "@/features/teachers/server/queries";
beforeEach(() => {
  vi.resetAllMocks();
  mocks.allowed.mockResolvedValue(true);
  mocks.rows.mockResolvedValue({ data: [{ id: "a", user_id: "u1" }, { id: "b", user_id: "u2" }], error: null });
});
it("removes hidden accounts from the service-role teacher directory", async () => {
  mocks.rpc.mockResolvedValue({ data: ["u2"], error: null });
  expect((await getTeacherAccountDirectory()).map((r) => r.id)).toEqual(["a"]);
  expect(mocks.rpc).toHaveBeenCalledWith("read_hidden_account_ids");
});
it("keeps the directory usable when the hidden list cannot be read", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  mocks.rpc.mockResolvedValue({ data: null, error: { message: "missing" } });
  expect(await getTeacherAccountDirectory()).toHaveLength(2);
});
