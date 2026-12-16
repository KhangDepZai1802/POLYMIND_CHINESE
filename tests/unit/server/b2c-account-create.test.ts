import { beforeEach, describe, expect, it, vi } from "vitest";
import { b2cAccountCreateSchema } from "@/features/b2c/account-schema";
import { getB2CNavigation } from "@/lib/permissions/navigation";

const mocks = vi.hoisted(() => ({
  requireRole: vi.fn(),
  provisionPasswordAccount: vi.fn(),
  createAdminClient: vi.fn(),
  createClient: vi.fn(),
  logAudit: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({ requireRole: mocks.requireRole }));
vi.mock("@/features/users/server/account", () => ({
  provisionPasswordAccount: mocks.provisionPasswordAccount,
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: mocks.createAdminClient,
}));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("@/lib/audit", () => ({ logAudit: mocks.logAudit }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));

import { createB2CAccountAction } from "@/features/b2c/server/account-actions";

function form(role: "teacher" | "super_admin") {
  const data = new FormData();
  for (const [key, value] of Object.entries({
    username: role === "teacher" ? "giaovien.b2c" : "admin.b2c",
    password: "strong-pass-123",
    full_name: "Nguyễn Văn A",
    account_role: role,
    employment_type: "part_time",
    phone: "",
    email: "",
    specialization: "",
    hourly_rate: role === "teacher" ? "150000" : "",
  }))
    data.set(key, value);
  return data;
}

describe("B2C account creation", () => {
  const inserts: Record<string, unknown>[] = [];
  const deleteUser = vi.fn();
  let failedTable: string | null;

  beforeEach(() => {
    vi.clearAllMocks();
    inserts.length = 0;
    failedTable = null;
    mocks.requireRole.mockResolvedValue({
      id: "actor-id",
      role: "super_admin",
    });
    mocks.provisionPasswordAccount.mockResolvedValue({
      ok: true,
      userId: "new-user-id",
      created: true,
    });
    mocks.createClient.mockResolvedValue({});
    deleteUser.mockResolvedValue({ error: null });
    mocks.createAdminClient.mockImplementation(() => ({
      auth: { admin: { deleteUser } },
      from: (table: string) => ({
        delete: () => ({ eq: async () => ({ error: null }) }),
        insert: (payload: Record<string, unknown>) => {
          inserts.push({ table, ...payload });
          const response = {
            data: table === "teachers" ? { id: "teacher-id" } : null,
            error:
              table === failedTable
                ? { code: "23514", message: "rejected" }
                : null,
          };
          return table === "teachers"
            ? { select: () => ({ single: async () => response }) }
            : Promise.resolve(response);
        },
      }),
    }));
  });

  it("keeps one Account menu for managers while rejecting unsupported account roles or a teacher without a rate", () => {
    expect(
      getB2CNavigation("super_admin").filter(
        (item) =>
          item.href === "/admin/b2c/permissions" && item.label === "Tài khoản",
      ),
    ).toHaveLength(1);
    expect(
      getB2CNavigation("academic_manager").some(
        (item) =>
          item.href === "/admin/b2c/permissions" && item.label === "Tài khoản",
      ),
    ).toBe(true);
    expect(
      getB2CNavigation("super_admin").some(
        (item) => item.href === "/admin/b2c/accounts",
      ),
    ).toBe(false);
    expect(
      b2cAccountCreateSchema.safeParse(Object.fromEntries(form("teacher")))
        .success,
    ).toBe(true);
    const missingRate = form("teacher");
    missingRate.set("hourly_rate", "");
    expect(
      b2cAccountCreateSchema.safeParse(Object.fromEntries(missingRate)).success,
    ).toBe(false);
    const manager = form("teacher");
    manager.set("account_role", "academic_manager");
    expect(
      b2cAccountCreateSchema.safeParse(Object.fromEntries(manager)).success,
    ).toBe(false);
  });

  it("checks super admin on the server before provisioning", async () => {
    mocks.requireRole.mockRejectedValueOnce(new Error("Forbidden"));
    await expect(
      createB2CAccountAction({}, form("super_admin")),
    ).rejects.toThrow("Forbidden");
    expect(mocks.provisionPasswordAccount).not.toHaveBeenCalled();
  });

  it("creates a global administrator and stores the B2C employment type without a teacher record", async () => {
    const result = await createB2CAccountAction({}, form("super_admin"));
    expect(result.success).toMatch(/quản trị viên toàn hệ thống/);
    expect(mocks.provisionPasswordAccount).toHaveBeenCalledWith(
      expect.objectContaining({ role: "super_admin" }),
    );
    expect(inserts).toEqual([
      {
        table: "b2c_admin_employment",
        user_id: "new-user-id",
        employment_type: "part_time",
        created_by: "actor-id",
      },
    ]);
    expect(mocks.logAudit).toHaveBeenCalledWith(
      expect.anything(),
      expect.not.objectContaining({ password: "strong-pass-123" }),
    );
  });

  it("links a new teacher to B2C and removes a new Auth user if the link fails", async () => {
    failedTable = "b2c_teachers";
    const result = await createB2CAccountAction({}, form("teacher"));
    expect(result.error).toMatch(/Không tạo được hồ sơ B2C/);
    expect(inserts).toContainEqual(
      expect.objectContaining({
        table: "teachers",
        user_id: "new-user-id",
        hourly_rate: 150000,
      }),
    );
    expect(inserts).toContainEqual(
      expect.objectContaining({
        table: "b2c_teachers",
        source_teacher_id: "teacher-id",
        employment_type: "part_time",
      }),
    );
    expect(deleteUser).toHaveBeenCalledWith("new-user-id");
  });

  it("links a teacher to B2C when both profiles are created", async () => {
    const result = await createB2CAccountAction({}, form("teacher"));
    expect(result.success).toMatch(/giáo viên B2C/);
    expect(inserts.map((item) => item.table)).toEqual([
      "teachers",
      "b2c_teachers",
    ]);
    expect(deleteUser).not.toHaveBeenCalled();
  });

  it("removes a new global admin if storing the employment type fails", async () => {
    failedTable = "b2c_admin_employment";
    const result = await createB2CAccountAction({}, form("super_admin"));
    expect(result.error).toBeTruthy();
    expect(deleteUser).toHaveBeenCalledWith("new-user-id");
    expect(mocks.logAudit).not.toHaveBeenCalled();
  });
});
