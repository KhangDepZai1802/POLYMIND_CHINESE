"use server";
import { z } from "zod";
import { requireTeaching } from "@/lib/auth/session";
import {
  WEEKLY_DAYS,
  weeklyScheduleSchema,
  serializeWeeklySlots,
} from "../domain/weekly-schedule";
import { permissionRpc } from "./permission-rpc";
import { revalidateB2CViews } from "./revalidate-views";

type WeeklyScheduleRecord = {
  id: string;
  teacher_name: string | null;
  weekdays_text: string | null;
  time_text: string | null;
  updated_at: string;
  can_change_teacher: boolean;
};

// Quyền edit_schedule trên từng lớp được kiểm tra trong RPC.
export async function readWeeklyScheduleAction(classId: string) {
  await requireTeaching("super_admin");
  return permissionRpc<WeeklyScheduleRecord>("read_b2c_weekly_schedule", {
    p_class_id: z.uuid().parse(classId),
  });
}

export async function saveWeeklyScheduleAction(input: unknown) {
  await requireTeaching("super_admin");
  const parsed = weeklyScheduleSchema.safeParse(input);
  if (!parsed.success)
    return {
      error: parsed.error.issues[0]?.message ?? "Kiểm tra thứ và giờ học.",
    };
  const v = parsed.data;
  try {
    await permissionRpc("save_b2c_weekly_schedule", {
      p_class_id: v.class_id,
      p_teacher_name: v.teacher_name,
      p_weekdays: WEEKLY_DAYS.filter((d) =>
        v.slots.some((s) => s.day === d),
      ).join("-"),
      p_time: serializeWeeklySlots(v.slots),
      p_expected_updated_at: v.expected_updated_at,
    });
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Không lưu được lịch tuần.",
    };
  }
  revalidateB2CViews();
  return { success: "Đã lưu lịch học hằng tuần." };
}
