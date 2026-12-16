"use server";

import { revalidatePath } from "next/cache";
import { b2cAccountCreateSchema } from "../account-schema";
import { provisionPasswordAccount } from "@/features/users/server/account";
import {
  dbErrorToMessage,
  zodToActionState,
  type ActionState,
} from "@/lib/action-state";
import { logAudit } from "@/lib/audit";
import { requireRole } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function createB2CAccountAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireRole("super_admin");
  const parsed = b2cAccountCreateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodToActionState(parsed.error);
  const input = parsed.data;

  const account = await provisionPasswordAccount({
    username: input.username,
    password: input.password,
    fullName: input.full_name,
    role: input.account_role,
    phone: input.phone,
    contactEmail: input.email,
  });
  if (!account.ok) return { error: account.error };
  const userId = account.userId;

  const admin = createAdminClient();
  async function rollBack(teacherId?: string) {
    if (teacherId) await admin.from("teachers").delete().eq("id", teacherId);
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error)
      await admin
        .from("profiles")
        .update({ is_active: false })
        .eq("id", userId);
  }

  if (input.account_role === "teacher") {
    const { data: teacher, error: teacherError } = await admin
      .from("teachers")
      .insert({
        user_id: account.userId,
        specialization: input.specialization,
        employment_type: input.employment_type,
        hourly_rate: input.hourly_rate,
        bio: null,
      })
      .select("id")
      .single();
    if (teacherError || !teacher) {
      await rollBack();
      return {
        error: teacherError
          ? dbErrorToMessage(teacherError)
          : "Không tạo được hồ sơ giáo viên.",
      };
    }

    const { error: b2cError } = await admin.from("b2c_teachers").insert({
      source_teacher_id: teacher.id,
      full_name: input.full_name,
      phone: input.phone,
      email: input.email,
      specialization: input.specialization,
      employment_type: input.employment_type,
      hourly_rate: input.hourly_rate,
      created_by: actor.id,
    });
    if (b2cError) {
      await rollBack(teacher.id);
      return {
        error: `Không tạo được hồ sơ B2C: ${dbErrorToMessage(b2cError)}`,
      };
    }
  } else {
    const { error } = await admin.from("b2c_admin_employment").insert({
      user_id: account.userId,
      employment_type: input.employment_type,
      created_by: actor.id,
    });
    if (error) {
      await rollBack();
      return {
        error: ["42P01", "PGRST205"].includes(error.code)
          ? "Chưa cập nhật cơ sở dữ liệu cho tài khoản B2C."
          : dbErrorToMessage(error),
      };
    }
  }

  const client = await createClient();
  await logAudit(client, {
    action: "b2c.account_create",
    resourceType: "account",
    resourceId: account.userId,
    after: {
      username: input.username,
      role: input.account_role,
      employment_type: input.employment_type,
    },
  });
  revalidatePath("/admin/b2c/accounts");
  revalidatePath("/admin/b2c/permissions");
  revalidatePath("/admin/b2c/teachers");
  revalidatePath("/admin/system");
  return {
    success:
      input.account_role === "teacher"
        ? `Đã tạo giáo viên B2C và tài khoản ${input.username}.`
        : `Đã tạo quản trị viên toàn hệ thống ${input.username}.`,
  };
}
