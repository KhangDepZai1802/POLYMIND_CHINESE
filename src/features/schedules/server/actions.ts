"use server";

import { revalidatePath } from "next/cache";

import {
  classScheduleSchema,
  manualSessionSchema,
  rescheduleSessionWithMakeupSchema,
  updateClassScheduleSchema,
} from "@/features/schedules/schema";
import {
  dbErrorToMessage,
  zodToActionState,
  type ActionState,
} from "@/lib/action-state";
import { logAudit } from "@/lib/audit";
import { requireManager, requireRole } from "@/lib/auth/session";
import { fromLocalInput } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

/**
 * Lịch lặp + sinh buổi học.
 *
 * Ranh giới quan trọng: `class_schedules` là **khuôn** (thứ mấy, mấy giờ),
 * `class_sessions` là **buổi có thật trên trục thời gian**. Sửa khuôn KHÔNG tự
 * đổi các buổi đã sinh — muốn áp lịch mới thì xóa buổi chưa dạy rồi sinh lại.
 * Nếu để sửa khuôn tự động ghi đè buổi đã sinh thì mọi thay đổi lịch sẽ âm thầm
 * dời cả những buổi giáo viên đã dạy xong.
 */

function revalidateClass(classId: string) {
  revalidatePath("/admin/schedule");
  revalidatePath(`/admin/classes/${classId}`);
  revalidatePath(`/teacher/classes/${classId}`);
}

async function requireScheduleEditor() {
  return requireRole("super_admin", "academic_manager", "teacher");
}

export async function createScheduleAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireScheduleEditor();

  const parsed = classScheduleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodToActionState(parsed.error);

  const supabase = await createClient();

  const { error } = await supabase.from("class_schedules").insert(parsed.data);
  if (error) return { error: dbErrorToMessage(error) };

  await logAudit(supabase, {
    action: "class.schedule.create",
    resourceType: "class",
    resourceId: parsed.data.class_id,
    after: {
      weekday: parsed.data.weekday,
      start_time: parsed.data.start_time,
      end_time: parsed.data.end_time,
    },
  });

  revalidateClass(parsed.data.class_id);
  return { success: "Đã thêm lịch lặp." };
}

export async function updateScheduleAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireScheduleEditor();
  const parsed = updateClassScheduleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodToActionState(parsed.error);

  const { id, class_id, ...changes } = parsed.data;
  const supabase = await createClient();
  const { data: before, error: readError } = await supabase
    .from("class_schedules")
    .select("weekday, start_time, end_time, effective_from, effective_to")
    .eq("id", id)
    .eq("class_id", class_id)
    .maybeSingle();
  if (readError) return { error: dbErrorToMessage(readError) };
  if (!before) return { error: "Không tìm thấy lịch lặp của lớp này." };

  const { data: updated, error } = await supabase
    .from("class_schedules")
    .update(changes)
    .eq("id", id)
    .eq("class_id", class_id)
    .select("id")
    .maybeSingle();
  if (error) return { error: dbErrorToMessage(error) };
  if (!updated) return { error: "Bạn không có quyền sửa lịch lặp này." };

  await logAudit(supabase, {
    action: "class.schedule.update",
    resourceType: "class",
    resourceId: class_id,
    before,
    after: changes,
  });
  revalidateClass(class_id);
  return { success: "Đã sửa lịch lặp. Các buổi đã tạo vẫn giữ ngày giờ cũ." };
}

export async function deleteScheduleAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireScheduleEditor();

  const id = formData.get("id");
  const classId = formData.get("class_id");
  if (typeof id !== "string" || typeof classId !== "string") {
    return { error: "Thiếu thông tin lịch." };
  }

  const supabase = await createClient();

  // `class_sessions.schedule_id` là ON DELETE SET NULL → các buổi ĐÃ SINH từ lịch
  // này vẫn còn nguyên, chỉ mất con trỏ về khuôn. Đúng ý: xóa khuôn không được
  // làm bốc hơi buổi học có thật (và điểm danh của nó).
  const { data: deleted, error } = await supabase
    .from("class_schedules")
    .delete()
    .eq("id", id)
    .eq("class_id", classId)
    .select("id")
    .maybeSingle();

  if (error) return { error: dbErrorToMessage(error) };
  if (!deleted) return { error: "Không tìm thấy lịch lặp hoặc bạn không có quyền xóa." };

  await logAudit(supabase, {
    action: "class.schedule.delete",
    resourceType: "class",
    resourceId: classId,
  });

  revalidateClass(classId);
  return { success: "Đã xóa lịch lặp. Các buổi đã sinh vẫn được giữ nguyên." };
}

/**
 * Sinh buổi học từ lịch lặp — **idempotent**.
 *
 * RPC `generate_class_sessions` chống trùng bằng `ON CONFLICT` trên unique index
 * `(class_id, session_number)`, không bằng check ở app. Bấm nút hai lần thì lần
 * hai trả về 0 buổi mới — đó là kết quả ĐÚNG, không phải lỗi, và UI phải nói rõ
 * như vậy thay vì ném ra thông báo đỏ.
 */
export async function generateSessionsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireScheduleEditor();

  const classId = formData.get("class_id");
  if (typeof classId !== "string") return { error: "Thiếu mã lớp." };

  const supabase = await createClient();

  // Đếm TRƯỚC để giải thích được vì sao ra 0 buổi: lớp linh hoạt (không có lịch
  // lặp) và lớp đã đủ buổi đều trả 0, nhưng là hai chuyện hoàn toàn khác nhau.
  const [{ count: scheduleCount }, { count: sessionCount }] = await Promise.all(
    [
      supabase
        .from("class_schedules")
        .select("id", { count: "exact", head: true })
        .eq("class_id", classId),
      supabase
        .from("class_sessions")
        .select("id", { count: "exact", head: true })
        .eq("class_id", classId),
    ],
  );

  const { data: created, error } = await supabase.rpc(
    "generate_class_sessions",
    { p_class_id: classId },
  );

  if (error) return { error: dbErrorToMessage(error) };

  revalidateClass(classId);

  if ((created ?? 0) > 0) {
    return { success: `Đã sinh ${created} buổi học.` };
  }

  if ((scheduleCount ?? 0) === 0) {
    return {
      success:
        "Lớp chưa có lịch lặp nên không sinh buổi nào. Lớp linh hoạt thì thêm buổi thủ công bên dưới.",
    };
  }

  if ((sessionCount ?? 0) > 0) {
    return { success: "Lớp đã đủ số buổi dự kiến — không sinh thêm buổi nào." };
  }

  return {
    success:
      "Không sinh được buổi nào: lịch lặp không rơi vào ngày nào kể từ ngày khai giảng.",
  };
}

/** Buổi học thêm tay — lối đi cho lớp linh hoạt không có lịch lặp. */
export async function createManualSessionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireManager();

  const parsed = manualSessionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodToActionState(parsed.error);

  const { class_id, starts_at, ends_at, topic, lesson_id } = parsed.data;
  const supabase = await createClient();

  const [classResult, sessionsResult] = await Promise.all([
    supabase
      .from("classes")
      .select("planned_session_count")
      .eq("id", class_id)
      .maybeSingle(),
    supabase
      .from("class_sessions")
      .select("session_number")
      .eq("class_id", class_id)
      .order("session_number", { ascending: false }),
  ]);

  if (classResult.error) {
    return { error: dbErrorToMessage(classResult.error) };
  }
  if (sessionsResult.error) {
    return { error: dbErrorToMessage(sessionsResult.error) };
  }

  const classRecord = classResult.data;
  const existing = sessionsResult.data;

  const lastNumber = existing?.[0]?.session_number ?? 0;
  const plannedCount = classRecord?.planned_session_count ?? null;

  if (plannedCount !== null && (existing?.length ?? 0) >= plannedCount) {
    return {
      error: `Lớp đã đủ ${plannedCount} buổi. Nếu lớp nghỉ học, hãy dùng “Nghỉ học / xếp lịch bù” trên buổi cần nghỉ.`,
    };
  }

  if (plannedCount !== null && lastNumber + 1 > plannedCount) {
    return {
      error:
        "Dãy số buổi đang bị thiếu ở giữa. Hệ thống không tự đoán số; hãy dùng “Nghỉ học / xếp lịch bù”.",
    };
  }

  const { error } = await supabase.from("class_sessions").insert({
    class_id,
    session_number: lastNumber + 1,
    // Giờ VN từ form → UTC. DB luôn lưu UTC.
    starts_at: fromLocalInput(starts_at).toISOString(),
    ends_at: fromLocalInput(ends_at).toISOString(),
    topic,
    lesson_id,
  });

  if (error) {
    // Hai admin cùng thêm buổi một lúc → cùng đọc ra `session_number` cũ. Unique
    // index (class_id, session_number) chặn ở DB, app-level check thì không.
    return {
      error:
        error.code === "23505"
          ? "Vừa có buổi khác được thêm cùng lúc. Bấm thêm lại lần nữa."
          : dbErrorToMessage(error),
    };
  }

  await logAudit(supabase, {
    action: "class.session.create_manual",
    resourceType: "class",
    resourceId: class_id,
    after: { starts_at, ends_at },
  });

  revalidateClass(class_id);
  return { success: "Đã thêm buổi học." };
}

/**
 * Nghỉ một ngày + thêm ngày bù mà KHÔNG sinh thêm session_number.
 * Mutation dời nhiều row nên bắt buộc đi qua một RPC transaction ở DB.
 */
export async function rescheduleSessionWithMakeupAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireScheduleEditor();

  const parsed = rescheduleSessionWithMakeupSchema.safeParse(
    Object.fromEntries(formData),
  );
  if (!parsed.success) return zodToActionState(parsed.error);

  const {
    class_id,
    session_id,
    request_id,
    new_starts_at,
    new_ends_at,
    reason,
  } = parsed.data;
  const supabase = await createClient();

  const { data: affected, error } = await supabase.rpc(
    "reschedule_class_session_with_makeup",
    {
      p_session_id: session_id,
      p_new_starts_at: fromLocalInput(new_starts_at).toISOString(),
      p_new_ends_at: fromLocalInput(new_ends_at).toISOString(),
      p_reason: reason,
      p_request_id: request_id,
    },
  );

  if (error) return { error: dbErrorToMessage(error) };

  revalidateClass(class_id);
  return {
    success: `Đã xếp lịch bù và dời ${affected ?? 0} buổi. Tổng số buổi không thay đổi.`,
  };
}

/**
 * Xóa TẤT CẢ buổi học sinh nhầm của một lớp — CHỈ buổi chưa dạy & chưa điểm danh.
 *
 * Giữ nguyên luật "không hard delete lịch sử": buổi `completed` và buổi đã có
 * điểm danh được GIỮ LẠI. Ta lọc sẵn danh sách xóa được ở app để lệnh delete
 * không bị trigger `prevent_session_delete_with_history` (migration 22) làm hỏng
 * cả mẻ (delete là một câu lệnh — một buổi vướng lịch sử thì cả mẻ rollback).
 *
 * 🔴 Cùng lý do đó, phải lọc thêm buổi từng là GỐC của một lần "Nghỉ học / xếp
 * lịch bù": `class_session_schedule_changes.source_session_id` là FK
 * **ON DELETE RESTRICT** (migration 91). Bản đầu chỉ phòng cho trigger nên một
 * buổi vướng lịch bù làm rollback cả 35 buổi còn lại, và người dùng chỉ thấy
 * "Không thể thực hiện vì dữ liệu đang được sử dụng ở nơi khác" — không có cách
 * nào biết buổi nào vướng. Đo thật trên LOP-01 ngày 2026-08-20.
 */
export async function deleteAllSessionsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireManager();

  const classId = formData.get("class_id");
  if (typeof classId !== "string") return { error: "Thiếu mã lớp." };

  const supabase = await createClient();

  // Ứng viên xóa: buổi `scheduled` (chưa dạy). Buổi completed/cancelled không đụng.
  const { data: candidates, error: fetchError } = await supabase
    .from("class_sessions")
    .select("id")
    .eq("class_id", classId)
    .eq("status", "scheduled");
  if (fetchError) return { error: dbErrorToMessage(fetchError) };

  const candidateIds = (candidates ?? []).map((s) => s.id);
  if (candidateIds.length === 0) {
    return { success: "Không có buổi nào chưa dạy để xóa." };
  }

  // Trong số đó, bỏ ra hai nhóm phải giữ lại — mỗi nhóm vì một ràng buộc khác
  // nhau ở DB, nên đếm riêng để nói đúng lý do cho người dùng.
  const [attendedResult, rescheduledResult] = await Promise.all([
    supabase
      .from("attendance_records")
      .select("session_id")
      .in("session_id", candidateIds),
    supabase
      .from("class_session_schedule_changes")
      .select("source_session_id")
      .in("source_session_id", candidateIds),
  ]);

  if (attendedResult.error) {
    return { error: dbErrorToMessage(attendedResult.error) };
  }
  if (rescheduledResult.error) {
    return { error: dbErrorToMessage(rescheduledResult.error) };
  }

  const attendedIds = new Set(
    (attendedResult.data ?? []).map((a) => a.session_id),
  );
  const rescheduledIds = new Set(
    (rescheduledResult.data ?? [])
      .map((h) => h.source_session_id)
      .filter((id) => !attendedIds.has(id)),
  );

  const deletableIds = candidateIds.filter(
    (id) => !attendedIds.has(id) && !rescheduledIds.has(id),
  );

  const keptNote = [
    attendedIds.size > 0
      ? ` Giữ lại ${attendedIds.size} buổi đã có điểm danh.`
      : "",
    rescheduledIds.size > 0
      ? ` Giữ lại ${rescheduledIds.size} buổi có vết xếp lịch bù (xóa sẽ mất lịch sử đổi lịch — hãy hủy buổi thay vì xóa).`
      : "",
  ].join("");

  if (deletableIds.length === 0) {
    return {
      success: `Không xóa buổi nào — mọi buổi chưa dạy đều đang giữ lịch sử.${keptNote}`,
    };
  }

  const { error } = await supabase
    .from("class_sessions")
    .delete()
    .in("id", deletableIds);
  if (error) return { error: dbErrorToMessage(error) };

  await logAudit(supabase, {
    action: "class.session.delete_all",
    resourceType: "class",
    resourceId: classId,
    after: {
      deleted: deletableIds.length,
      kept_attendance: attendedIds.size,
      kept_reschedule: rescheduledIds.size,
    },
  });

  revalidateClass(classId);
  return { success: `Đã xóa ${deletableIds.length} buổi chưa dạy.${keptNote}` };
}

/** Hủy buổi — GIỮ lại vết. Đây là cách đúng để bỏ một buổi đã có lịch sử. */
export async function cancelSessionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireManager();

  const id = formData.get("id");
  const classId = formData.get("class_id");
  if (typeof id !== "string" || typeof classId !== "string") {
    return { error: "Thiếu thông tin buổi học." };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("class_sessions")
    .update({ status: "cancelled" })
    .eq("id", id);

  if (error) return { error: dbErrorToMessage(error) };

  await logAudit(supabase, {
    action: "class.session.cancel",
    resourceType: "class_session",
    resourceId: id,
    after: { status: "cancelled" },
  });

  revalidateClass(classId);
  return { success: "Đã hủy buổi học. Buổi vẫn nằm trong lịch sử." };
}

/**
 * Xóa buổi — chỉ dùng cho buổi SINH NHẦM (chưa dạy, chưa điểm danh).
 *
 * Trigger `prevent_session_delete_with_history` (migration 22) chặn ở DB nếu buổi
 * đã dạy hoặc đã có điểm danh: `attendance_records` đang ON DELETE CASCADE, để
 * xóa tự do thì mất luôn điểm danh mà không ai hay.
 */
export async function deleteSessionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireManager();

  const id = formData.get("id");
  const classId = formData.get("class_id");
  if (typeof id !== "string" || typeof classId !== "string") {
    return { error: "Thiếu thông tin buổi học." };
  }

  const supabase = await createClient();

  const { error } = await supabase.from("class_sessions").delete().eq("id", id);
  if (error) return { error: dbErrorToMessage(error) };

  await logAudit(supabase, {
    action: "class.session.delete",
    resourceType: "class_session",
    resourceId: id,
  });

  revalidateClass(classId);
  return { success: "Đã xóa buổi học." };
}
