import { render, screen, within, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/features/b2c/server/archive-actions", () => ({ archiveCenterRecordAction: vi.fn() }));
vi.mock("@/features/b2c/components/homework-panel", () => ({ HomeworkPanel: () => null }));
vi.mock("@/features/b2c/server/monthly-comment-actions", () => ({
  readMonthlyCommentsAction: vi.fn(),
  readMonthlyCommentDetailAction: vi.fn(),
  saveMonthlyCommentAction: vi.fn(),
  confirmMonthlyCommentDeliveryAction: vi.fn(),
}));
vi.mock("@/features/b2c/server/assessment-actions", () => ({
  readB2CAssessmentsAction: vi.fn(),
  readB2CAssessmentHistoryAction: vi.fn(),
  saveB2CAssessmentAction: vi.fn(),
}));
vi.mock("@/features/b2c/components/weekly-schedule-dialog", () => ({
  WeeklyScheduleDialog: () => <button>Sửa lịch học hằng tuần</button>,
}));
vi.mock("@/features/b2c/components/class-student-add-dialog", () => ({
  ClassStudentAddDialog: () => <button>Thêm học viên</button>,
}));
import { ClassWorkspaceContent } from "@/features/b2c/components/class-workspace-content";
import type { ComponentProps } from "react";
vi.mock("@/features/b2c/components/class-workspace-dialogs", () => ({
  SessionSummaryAdjustmentDialog: () => null,
  ClassMeetingDialog: () => null,
  ClassCommentDialog: () => null,
  ClassAttendanceDialog: () => <button>Điểm danh</button>,
}));
vi.mock("@/features/b2c/components/structured-schedule-dialog", () => ({
  StructuredScheduleDialog: () => null,
}));
vi.mock("@/features/b2c/components/teacher-management-dialogs", () => ({
  TeacherClassManageDialog: () => null,
  TeacherStudentManageDialog: () => null,
}));
vi.mock("@/features/b2c/components/tuition-dialogs", () => ({
  TuitionPackageDialog: () => null,
  TuitionReceiptsDialog: () => null,
}));
type Model = ComponentProps<typeof ClassWorkspaceContent>["model"];
const model: Model = {
  classId: "class-a",
  base: "/teacher/b2c-classes/class-a",
  collector: "GV",
  today: "2026-10-15",
  schedules: [],
  cls: {
    id: "class-a",
    code: "B2C-A",
    name: "Lớp A",
    program_slug: "tieng-anh",
    capacity: 15,
    enrolled_count: 1,
    start_date: null,
    end_date: null,
    delivery_mode: "offline",
    campus: null,
    teacher_name: "GV",
    weekdays_text: null,
    time_text: null,
    notes: null,
  },
  filters: { tab: "attendance", page: 0, q: "" },
  meeting: {
    id: "meeting-a",
    class_id: "class-a",
    teaching_session_id: null,
    starts_at: "2026-10-14T10:00:00+07:00",
    ends_at: "2026-10-14T11:00:00+07:00",
    teacher_name: "GV",
    status: "completed",
    note: "",
    updated_at: "2026-10-14T04:00:00Z",
  },
  result: {
    total: 1,
    stats: { makeup: 1 },
    rows: [
      {
        enrollment_id: "enrollment-a",
        student_id: "student-a",
        student_code: "HV001",
        full_name: "Học viên A",
        phone: null,
        guardian_name: null,
        student_status: "studying",
        enrollment_date: null,
        tuition_end_date: null,
        registered_sessions: null,
        class_name: "Lớp A",
        attendance_id: "attendance-a",
        attendance_status: "makeup",
        attendance_note: "Học bù buổi trước",
        attendance_updated_at: null,
        package_id: null,
        sessions: null,
        unit_price: null,
        discount: null,
        discount_reason: null,
        total_due: null,
        paid_amount: null,
        balance: null,
      },
    ],
  },
};
afterEach(cleanup);
describe("B2C mobile attendance", () => {
  it("lets teachers edit the weekly schedule only with edit_schedule", () => {
    const schedule: Model = {
      ...model,
      filters: { tab: "schedule", page: 0, q: "" },
      result: { rows: [], total: 0, stats: null },
    };
    const view = render(<ClassWorkspaceContent model={schedule} permissions={["view_schedule", "edit_schedule"]} />);
    expect(screen.getByRole("button", { name: "Sửa lịch học hằng tuần" })).toBeInTheDocument();
    view.rerender(<ClassWorkspaceContent model={schedule} permissions={["view_schedule"]} />);
    expect(screen.queryByRole("button", { name: "Sửa lịch học hằng tuần" })).toBeNull();
  });
  it("offers deletion to admins only", () => {
    const students = { ...model, filters: { tab: "students" as const, page: 0, q: "" } };
    const schedule: Model = {
      ...model,
      filters: { tab: "schedule", page: 0, q: "" },
      result: { rows: [model.meeting!], total: 1, stats: null } as unknown as Model["result"],
    };
    const admin = render(<ClassWorkspaceContent model={students} />);
    expect(screen.getByRole("button", { name: "Xóa học viên khỏi lớp Học viên A · Lớp A" })).toBeInTheDocument();
    admin.rerender(<ClassWorkspaceContent model={schedule} />);
    expect(screen.getByRole("button", { name: /^Xóa buổi học/ })).toBeInTheDocument();
    const permissions = ["view_students", "edit_students", "view_schedule", "edit_schedule", "delete_center_records"] as const;
    admin.rerender(<ClassWorkspaceContent model={students} permissions={[...permissions]} />);
    expect(screen.queryByRole("button", { name: /^Xóa/ })).toBeNull();
    admin.rerender(<ClassWorkspaceContent model={schedule} permissions={[...permissions]} />);
    expect(screen.queryByRole("button", { name: /^Xóa/ })).toBeNull();
  });
  it("asks for a dated meeting before showing an unmarked roster", () => {
    render(<ClassWorkspaceContent model={{ ...model, meeting: null }} />);
    expect(
      screen.getByRole("heading", { name: "Bước 1 · Chọn buổi học" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Chọn buổi học theo ngày" }),
    ).toHaveAttribute("href", expect.stringContaining("tab=schedule"));
    expect(
      screen.queryByLabelText("Điểm danh trên điện thoại"),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Học viên A")).not.toBeInTheDocument();
  });
  it("shows dated meetings before the reference weekly schedule without a collapsed panel", () => {
    render(
      <ClassWorkspaceContent
        model={{
          ...model,
          filters: { tab: "schedule", page: 0, q: "" },
          result: { rows: [], total: 0, stats: null },
        }}
      />,
    );
    const dated = screen.getByRole("region", { name: "Buổi học để điểm danh" });
    const weekly = screen.getByRole("region", {
      name: "Lịch học cố định hằng tuần",
    });
    expect(
      dated.compareDocumentPosition(weekly) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(dated.closest("details")).toBeNull();
    expect(screen.getByText("Chưa có buổi học để chọn")).toBeInTheDocument();
  });
  it.each([5, -1, null])(
    "shows per-student attendance totals and remaining %s",
    (remaining) => {
      const next: Model = {
        ...model,
        filters: { tab: "students", page: 0, q: "" },
        result: {
          ...model.result,
          rows: [
            {
              ...model.result.rows[0],
              session_summary: {
                attended: 3,
                absent: 1,
                excused: 2,
                makeup: 1,
                remaining,
              },
            } as Model["result"]["rows"][number],
          ],
        },
      };
      render(<ClassWorkspaceContent model={next} />);
      expect(screen.getByText("Đã học: 3")).toBeInTheDocument();
      expect(
        screen.getByText("Nghỉ có phép: 2 · Không phép: 1"),
      ).toBeInTheDocument();
      expect(
        screen.getByText("Học bù: 1 (đã tính trong đã học)"),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          remaining === null
            ? "Còn lại: Chưa xác định"
            : remaining < 0
              ? "Vượt đăng ký: 1"
              : "Còn lại: 5",
        ),
      ).toBeInTheDocument();
    },
  );
  it("shows the student's status, note and attendance action in a mobile card", () => {
    render(
      <ClassWorkspaceContent
        model={model}
        permissions={[
          "view_classes",
          "view_students",
          "view_schedule",
          "mark_attendance",
        ]}
      />,
    );
    const cards = within(screen.getByLabelText("Điểm danh trên điện thoại"));
    expect(cards.getByText("Học viên A")).toBeInTheDocument();
    expect(cards.getByText("Học bù")).toBeInTheDocument();
    expect(cards.getByText("Học bù buổi trước")).toBeInTheDocument();
    expect(
      cards.getByRole("button", { name: "Điểm danh" }),
    ).toBeInTheDocument();
  });
  it.each(["future", "cancelled", "revoked"])(
    "does not offer marking when %s",
    (reason) => {
      const next = { ...model, meeting: { ...model.meeting! } };
      if (reason === "future")
        next.meeting.starts_at = "2026-10-16T10:00:00+07:00";
      if (reason === "cancelled") next.meeting.status = "cancelled";
      render(
        <ClassWorkspaceContent
          model={next}
          permissions={
            reason === "revoked"
              ? ["view_classes", "view_students", "view_schedule"]
              : [
                  "view_classes",
                  "view_students",
                  "view_schedule",
                  "mark_attendance",
                ]
          }
        />,
      );
      expect(
        within(screen.getByLabelText("Điểm danh trên điện thoại")).queryByRole(
          "button",
          { name: "Điểm danh" },
        ),
      ).not.toBeInTheDocument();
    },
  );
});
