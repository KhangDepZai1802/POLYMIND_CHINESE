import "server-only";
import { requireTeaching } from "@/lib/auth/session";
import { getMyB2CPermissionsAction } from "./permission-actions";
import { permissionRpc } from "./permission-rpc";
import {
  getMyB2CToday,
  type TeacherB2CMeetingToday,
} from "./teacher-class-queries";

/** Lớp có lịch tuần hôm nay nhưng chưa có buổi theo ngày. */
export type B2CWeeklyAttendance = {
  class_id: string;
  code: string;
  name: string;
  starts_at: string;
  ends_at: string;
};
export type B2CAttendanceOptions = {
  allowed: boolean;
  weekly: B2CWeeklyAttendance[];
  meetings: TeacherB2CMeetingToday[];
};
export async function getB2CAttendanceOptions(): Promise<B2CAttendanceOptions | null> {
  const actor = await requireTeaching("super_admin");
  if (actor.role !== "teacher" && actor.role !== "academic_manager")
    return null;
  const permissions = await getMyB2CPermissionsAction();
  if (!permissions.includes("mark_attendance"))
    return { allowed: false, weekly: [], meetings: [] };
  const [data, weekly] = await Promise.all([
    getMyB2CToday(),
    permissionRpc<B2CWeeklyAttendance[]>("read_b2c_weekly_attendance"),
  ]);
  return {
    allowed: true,
    weekly,
    meetings: data.rows.filter((m) => m.status !== "cancelled"),
  };
}
