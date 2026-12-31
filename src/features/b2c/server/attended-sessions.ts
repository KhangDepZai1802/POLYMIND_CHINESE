import "server-only";
import { createClient } from "@/lib/supabase/server";
import { dbErrorToMessage } from "@/lib/action-state";

type Summary = {
  attended: number;
  absent: number;
  excused: number;
  makeup: number;
};
type SummaryRow = { enrollment_id: string; session_summary: Summary | null };
export type AttendedSessionsEdit = {
  attended: number;
  /** Số người dùng đang thấy lúc mở form. */
  expected: number;
  reason: string;
};

/**
 * Chuẩn bị chỉnh số buổi đã học, giữ nguyên số đăng ký, nghỉ và học bù đang có.
 * Đọc và kiểm tra trước, trả `save` để ghi sau khi phần ghi danh đã lưu xong.
 */
export async function prepareAttendedSessionsEdit(
  enrollmentId: string,
  edit: AttendedSessionsEdit,
): Promise<{ error: string } | { save: () => Promise<string | null> }> {
  const client = await createClient();
  const enrollment = await client
    .from("b2c_enrollments")
    .select("class_id,registered_sessions,student:b2c_students(code)")
    .eq("id", enrollmentId)
    .maybeSingle();
  const failed = { error: "Không tải được số buổi hiện tại. Vui lòng thử lại." };
  if (enrollment.error || !enrollment.data?.student) return failed;
  const { class_id, registered_sessions, student } = enrollment.data;

  const [workspace, adjustments] = await Promise.all([
    client.rpc("read_b2c_class_workspace", {
      p_class_id: class_id,
      p_tab: "students",
      p_page: 0,
      p_query: student.code,
    }),
    client.rpc(
      "read_b2c_session_summary_adjustments" as never,
      { p_class_id: class_id } as never,
    ),
  ]);
  if (workspace.error || adjustments.error) return failed;
  const counted = (
    workspace.data as unknown as { rows: SummaryRow[] }
  ).rows.find((row) => row.enrollment_id === enrollmentId)?.session_summary;
  const adjusted = (adjustments.data as Record<string, Summary> | null)?.[
    enrollmentId
  ];
  const current = adjusted ?? counted;
  if (!current) return failed;
  if (current.attended !== edit.expected)
    return {
      error: `Số buổi đã học vừa đổi thành ${current.attended}. Tải lại trang rồi chỉnh lại.`,
    };

  return {
    save: async () => {
      const { error } = await client.rpc(
        "save_b2c_session_summary_adjustment" as never,
        {
          p_data: {
            class_id,
            enrollment_id: enrollmentId,
            registered_sessions,
            attended: edit.attended,
            absent: current.absent,
            excused: current.excused,
            // Học bù là một phần của đã học nên không được lớn hơn.
            makeup: Math.min(current.makeup, edit.attended),
            reason: edit.reason,
          },
        } as never,
      );
      return error ? dbErrorToMessage(error) : null;
    },
  };
}
