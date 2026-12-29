import "server-only";

import { requireRole } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { readHiddenAccountIds } from "@/lib/supabase/hidden-accounts";

export type B2CAccountRow = {
  id: string;
  full_name: string;
  username: string | null;
  role: "teacher" | "academic_manager" | "super_admin";
  employment_type: "full_time" | "part_time" | null;
  is_active: boolean;
};

export async function getB2CAccounts(): Promise<B2CAccountRow[]> {
  await requireRole("super_admin");
  const admin = createAdminClient();
  const [b2cTeachers, administrators, adminEmployment, hidden] = await Promise.all([
    admin
      .from("b2c_teachers")
      .select("full_name,employment_type,source_teacher_id")
      .not("source_teacher_id", "is", null),
    admin
      .from("profiles")
      .select("id,full_name,username,role,is_active")
      .eq("role", "super_admin"),
    admin.from("b2c_admin_employment").select("user_id,employment_type"),
    readHiddenAccountIds(admin),
  ]);
  if (b2cTeachers.error || administrators.error)
    throw new Error("Không tải được danh sách tài khoản B2C.");
  if (
    adminEmployment.error &&
    !["42P01", "PGRST205"].includes(adminEmployment.error.code)
  )
    throw new Error("Không tải được hình thức làm việc của quản trị viên.");

  const teacherIds = (b2cTeachers.data ?? [])
    .map((item) => item.source_teacher_id)
    .filter((id): id is string => Boolean(id));
  const teachers = teacherIds.length
    ? await admin.from("teachers").select("id,user_id").in("id", teacherIds)
    : { data: [], error: null };
  if (teachers.error) throw new Error("Không tải được liên kết giáo viên B2C.");
  const teacherUserIds = (teachers.data ?? []).map((item) => item.user_id);
  const profiles = teacherUserIds.length
    ? await admin
        .from("profiles")
        .select("id,full_name,username,role,is_active")
        .in("id", teacherUserIds)
    : { data: [], error: null };
  if (profiles.error)
    throw new Error("Không tải được tài khoản giáo viên B2C.");

  const teacherById = new Map(
    (teachers.data ?? []).map((item) => [item.id, item]),
  );
  const profileById = new Map(
    (profiles.data ?? []).map((item) => [item.id, item]),
  );
  const employmentById = new Map(
    (adminEmployment.data ?? []).map((item) => [
      item.user_id,
      item.employment_type,
    ]),
  );
  const rows: B2CAccountRow[] = (administrators.data ?? []).map((profile) => ({
    id: profile.id,
    full_name: profile.full_name,
    username: profile.username,
    role: "super_admin",
    employment_type: employmentById.get(profile.id) ?? null,
    is_active: profile.is_active,
  }));
  for (const teacher of b2cTeachers.data ?? []) {
    if (!teacher.source_teacher_id) continue;
    const link = teacherById.get(teacher.source_teacher_id);
    const profile = link ? profileById.get(link.user_id) : null;
    if (!profile || !["teacher", "academic_manager"].includes(profile.role))
      continue;
    rows.push({
      id: profile.id,
      full_name: profile.full_name,
      username: profile.username,
      role: profile.role as "teacher" | "academic_manager",
      employment_type: teacher.employment_type,
      is_active: profile.is_active,
    });
  }
  return rows.filter((row) => !hidden.has(row.id)).sort((a, b) =>
    a.role === b.role
      ? a.full_name.localeCompare(b.full_name, "vi")
      : a.role === "super_admin"
        ? -1
        : b.role === "super_admin"
          ? 1
          : a.full_name.localeCompare(b.full_name, "vi"),
  );
}
