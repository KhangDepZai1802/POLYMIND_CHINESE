"use server";
import { z } from "zod";
import { requireTeaching } from "@/lib/auth/session";
import { permissionRpc } from "./permission-rpc";
import { revalidateB2CViews } from "./revalidate-views";

/** Tạo (hoặc lấy lại) buổi hôm nay của lớp theo lịch tuần để điểm danh. */
export async function openWeeklyAttendanceAction(
  classId: string,
): Promise<{ error: string } | { href: string }> {
  await requireTeaching();
  if (!z.uuid().safeParse(classId).success)
    return { error: "Lớp không hợp lệ." };
  try {
    const meetingId = await permissionRpc<string>("open_b2c_weekly_attendance", {
      p_class_id: classId,
    });
    revalidateB2CViews();
    return {
      href: `/teacher/b2c-classes/${classId}?tab=attendance&meeting=${meetingId}`,
    };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Không mở được buổi điểm danh.",
    };
  }
}
