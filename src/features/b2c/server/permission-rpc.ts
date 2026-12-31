import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

// Forward migration RPCs, typed here until the next full database type generation.
type PermissionRpc =
  | "register_b2c_work_shift"
  | "save_b2c_admin_work_shift"
  | "archive_b2c_admin_work_shift"
  | "can_manage_b2c_work_shifts"
  | "list_b2c_work_shift_teachers"
  | "cancel_b2c_work_shift"
  | "price_b2c_work_shift"
  | "check_b2c_work_shift"
  | "read_b2c_work_shifts"
  | "read_my_b2c_tuition"
  | "read_b2c_student_account"
  | "find_b2c_student_login"
  | "link_b2c_student_account"
  | "prepare_b2c_homework_upload"
  | "create_b2c_homework"
  | "update_b2c_homework"
  | "archive_b2c_homework"
  | "submit_b2c_homework"
  | "read_b2c_homework_page"
  | "read_b2c_homework_submissions"
  | "read_b2c_homework_submission_history"
  | "read_b2c_homework_file"
  | "archive_b2c_teaching_session"
  | "archive_b2c_center_record"
  | "read_center_b2c_student_data"
  | "save_center_b2c_student_data"
  | "can_manage_b2c_parents"
  | "read_teacher_b2c_parents_page"
  | "can_add_b2c_students"
  | "can_create_b2c_teacher_accounts"
  | "read_b2c_enrollment_classes"
  | "read_center_b2c_tuition_page"
  | "get_b2c_tuition_period_page"
  | "read_center_b2c_tuition_period_page"
  | "read_b2c_class_tuition_periods"
  | "save_b2c_tuition_period"
  | "start_b2c_tuition_period"
  | "save_b2c_tuition_package_amounts"
  | "save_b2c_tuition_period_amounts"
  | "start_b2c_tuition_period_amounts"
  | "start_b2c_tuition_period_with_end_date"
  | "archive_b2c_admission"
  | "read_b2c_nps_admin"
  | "find_b2c_nps_classes"
  | "save_b2c_nps_survey"
  | "issue_b2c_nps_invitation"
  | "revoke_b2c_nps_invitation"
  | "read_b2c_certificate_results"
  | "write_b2c_certificate_result"
  | "read_b2c_certificate_history"
  | "find_b2c_certificate_students"
  | "read_b2c_monthly_comments"
  | "read_b2c_monthly_comment_detail"
  | "write_b2c_monthly_comment"
  | "save_b2c_parent_with_email"
  | "read_b2c_assessments"
  | "write_b2c_assessment"
  | "read_b2c_assessment_history"
  | "read_b2c_enrollment_lifecycle"
  | "write_b2c_enrollment_lifecycle"
  | "read_b2c_checkin_meetings"
  | "prepare_b2c_meeting_checkin"
  | "prepare_b2c_weekly_checkin"
  | "price_b2c_teaching_session"
  | "add_b2c_class_student"
  | "find_b2c_enrollment_students"
  | "correct_b2c_tuition"
  | "save_b2c_tuition_package_with_reason"
  | "read_b2c_tuition_corrections"
  | "get_my_b2c_permissions"
  | "has_b2c_permission"
  | "read_b2c_permission_admin"
  | "save_b2c_teacher_permissions"
  | "read_teacher_b2c_workspace"
  | "read_b2c_permitted_receipts"
  | "save_teacher_b2c_class"
  | "read_teacher_b2c_class_edit"
  | "read_b2c_class_teacher_options"
  | "assign_b2c_class_teacher"
  | "read_teacher_b2c_student_edit"
  | "save_teacher_b2c_student"
  | "read_b2c_session_summary_adjustments"
  | "read_b2c_attended_sessions"
  | "read_b2c_weekly_attendance"
  | "open_b2c_weekly_attendance"
  | "delete_b2c_unused_record"
  | "read_b2c_weekly_schedule"
  | "save_b2c_weekly_schedule";
export async function permissionRpc<T>(
  name: PermissionRpc,
  args: Record<string, Json | undefined> = {},
): Promise<T> {
  const client = await createClient();
  const { data, error } = await client.rpc(name as never, args as never);
  if (error)
    throw new Error(
      ["42501", "40001", "P0001", "22023", "23505", "23514"].includes(
        error.code,
      )
        ? error.message
        : "Không xử lý được yêu cầu. Vui lòng thử lại.",
    );
  return data as T;
}
