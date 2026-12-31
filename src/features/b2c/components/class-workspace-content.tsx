"use client";
import NextLink from "next/link";
import { ClassOccupancyProgress } from "./class-occupancy-progress";
import { createContext, useContext, type ComponentProps } from "react";
import type { readClassWorkspaceAction } from "../server/class-workspace-read";
import { AssessmentsPanel } from "./assessments-panel";
import { DeleteCenterRecord } from "./delete-center-record";
import { HomeworkPanel } from "./homework-panel";
import { MonthlyCommentsPanel } from "./monthly-comments-panel";
import { formatInTimeZone } from "date-fns-tz";
import { vi } from "date-fns/locale";
import { formatCurrency, formatDate, formatDateOnly } from "@/lib/dates";
import { PageHeader } from "@/components/shared/page-header";
import { ClassStudentAddDialog } from "./class-student-add-dialog";
import { BackLink } from "@/components/shared/back-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CLASS_TABS,
  MEETING_STATUSES,
  ATTENDANCE_STATUSES,
  type ClassStudent,
  type ClassMeeting,
  type ClassComment,
} from "@/features/b2c/domain/class-workspace";
import { B2C_STUDENT_STATUS_LABELS } from "@/features/b2c/domain/student-status";
import { tuitionPeriodLabel, tuitionRowKey } from "../domain/tuition-dashboard";
import { getB2CProgram } from "@/features/b2c/domain/programs";
import {
  ClassMeetingDialog,
  ClassAttendanceDialog,
  ClassCommentDialog,
  SessionSummaryAdjustmentDialog,
} from "@/features/b2c/components/class-workspace-dialogs";
import {
  TuitionPackageDialog,
  TuitionReceiptsDialog,
} from "@/features/b2c/components/tuition-dialogs";
import { StructuredScheduleDialog } from "@/features/b2c/components/structured-schedule-dialog";
import { WeeklyScheduleDialog } from "./weekly-schedule-dialog";
import { WeeklyScheduleGrid } from "./weekly-schedule-grid";
import { WEEKDAYS } from "@/features/b2c/domain/structured-schedule";
import type { WeeklySlot } from "@/features/b2c/domain/weekly-schedule";
import type { B2CPermission } from "../domain/teacher-permissions";
import {
  TeacherClassManageDialog,
  TeacherStudentManageDialog,
} from "./teacher-management-dialogs";

type Model = Awaited<ReturnType<typeof readClassWorkspaceAction>>;
type Navigate = (filters: Record<string, string>) => void;
const NavigationContext = createContext<Navigate | undefined>(undefined);
const time = (value: string) =>
  formatInTimeZone(value, "Asia/Ho_Chi_Minh", "EEEE, dd/MM/yyyy HH:mm", {
    locale: vi,
  });
function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const navigate = useContext(NavigationContext);
  return (
    <NextLink
      {...props}
      href={href}
      onClick={
        navigate
          ? (event) => {
              if (
                event.button !== 0 ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              navigate(
                Object.fromEntries(
                  new URL(String(href), "http://localhost").searchParams,
                ),
              );
            }
          : props.onClick
      }
    />
  );
}
export function ClassWorkspaceContent({
  model,
  embedded = false,
  onNavigate,
  permissions,
}: {
  model: Model;
  embedded?: boolean;
  onNavigate?: (filters: Record<string, string>) => void;
  permissions?: B2CPermission[];
}) {
  // Trang quản trị không truyền quyền; khu giáo viên luôn truyền.
  const isAdmin = !permissions;
  const can = (permission: B2CPermission) =>
    !permissions || permissions.includes(permission);
  const tabPermission = {
    students: "view_students",
    schedule: "view_schedule",
    attendance: "mark_attendance",
    tuition: "view_tuition",
    comments: "view_comments",
    assessments: "view_assessments",
    homework: "view_assessments",
    monthly_comments: "view_comments",
  } as const;
  const {
    cls,
    schedules,
    result,
    meeting,
    today,
    filters,
    classId,
    base,
    collector,
  } = model;
  const studentRows = result.rows as ClassStudent[],
    scheduleRows = result.rows as ClassMeeting[],
    commentRows = result.rows as ClassComment[];
  const tuitionGroups =
    filters.tab === "tuition"
      ? Array.from(
          studentRows
            .reduce((groups, row) => {
              const group = groups.get(row.student_id);
              if (group) group.periods.push(row);
              else groups.set(row.student_id, { student: row, periods: [row] });
              return groups;
            }, new Map<string, { student: ClassStudent; periods: ClassStudent[] }>())
            .values(),
        )
      : [];
  const structuredWeeklySlots: WeeklySlot[] = schedules.flatMap((schedule) =>
    WEEKDAYS.filter(([value]) => schedule.weekdays.includes(value)).map(([, day]) => ({
      day,
      start_time: schedule.start_time.slice(0, 5),
      end_time: schedule.end_time.slice(0, 5),
    })),
  );
  const href = (tab: string, page = 0, meetingId?: string) =>
    `${base}?${new URLSearchParams({ tab, page: String(page), ...(filters.q ? { q: filters.q } : {}), ...(meetingId ? { meeting: meetingId } : {}) })}`;
  const canAttend =
    can("mark_attendance") &&
    meeting &&
    meeting.status !== "cancelled" &&
    formatInTimeZone(meeting.starts_at, "Asia/Ho_Chi_Minh", "yyyy-MM-dd") <=
      today;
  return (
    <NavigationContext.Provider value={onNavigate}>
      {!embedded && (
        <BackLink
          href={
            permissions ? "/teacher/classes" : `/admin/b2c/${cls.program_slug}`
          }
          label={getB2CProgram(cls.program_slug)?.title ?? "Danh sách lớp"}
        />
      )}
      {!embedded && (
        <PageHeader
          title={cls.name}
          description={`${cls.code} · ${cls.teacher_name ?? "Chưa phân công giáo viên"} · ${[cls.weekdays_text, cls.time_text].filter(Boolean).join(" · ") || "Chưa xếp lịch"}`}
        />
      )}
      <div className="bg-card mb-5 grid gap-3 rounded-xl border p-4 text-sm sm:grid-cols-3">
        <p>
          Giáo viên:{" "}
          <strong>{cls.teacher_name?.trim() || "Chưa phân công"}</strong>
        </p>
        <p className="sm:col-span-2">
          Lịch học hằng tuần:{" "}
          <strong>
            {[cls.weekdays_text, cls.time_text].filter(Boolean).join(" · ") ||
              "Chưa cập nhật"}
          </strong>
        </p>
        <p>
          Sĩ số ghi nhận:{" "}
          <strong>
            {cls.enrolled_count}/{cls.capacity}
          </strong>
          <ClassOccupancyProgress
            count={cls.enrolled_count}
            capacity={cls.capacity}
          />
        </p>
        <p>
          Khai giảng:{" "}
          {cls.start_date ? formatDate(cls.start_date) : "Chưa cập nhật"}
        </p>
        <p>
          Ngày kết thúc khóa học:{" "}
          {cls.end_date ? formatDate(cls.end_date) : "Chưa cập nhật"}
        </p>
        <p>
          Cơ sở:{" "}
          {cls.campus ??
            { offline: "Trực tiếp", online: "Trực tuyến", hybrid: "Kết hợp" }[
              cls.delivery_mode
            ] ??
            cls.delivery_mode}
        </p>
        {cls.notes && (
          <p className="break-words whitespace-pre-wrap sm:col-span-3">
            {cls.notes}
          </p>
        )}
      </div>
      {!embedded && (
        <nav
          aria-label="Chi tiết lớp"
          className="mb-5 flex gap-2 overflow-x-auto pb-2"
        >
          {Object.entries(CLASS_TABS)
            .filter(([tab]) =>
              can(tabPermission[tab as keyof typeof tabPermission]),
            )
            .map(([tab, label]) => (
              <Button
                asChild
                key={tab}
                variant={tab === filters.tab ? "default" : "outline"}
              >
                <Link
                  href={href(
                    tab,
                    0,
                    tab === "attendance" || tab === "comments"
                      ? filters.meeting
                      : undefined,
                  )}
                  aria-current={tab === filters.tab ? "page" : undefined}
                >
                  {label}
                </Link>
              </Button>
            ))}
        </nav>
      )}
      {(can("edit_classes") || (can("edit_students") && filters.tab === "students")) && (
        <div className="mb-4 flex flex-wrap gap-2">
          {can("edit_classes") && <TeacherClassManageDialog classId={classId} />}
          {can("edit_students") && filters.tab === "students" && (
            <ClassStudentAddDialog classId={classId} className={cls.name} today={today} />
          )}
        </div>
      )}
      {["students", "attendance", "tuition"].includes(filters.tab) && (
        <form
          className="mb-4 flex gap-2"
          onSubmit={
            onNavigate
              ? (event) => {
                  event.preventDefault();
                  const values = new FormData(event.currentTarget);
                  const query = new URLSearchParams();
                  values.forEach((value, key) => query.set(key, String(value)));
                  onNavigate(Object.fromEntries(query));
                }
              : undefined
          }
        >
          <input type="hidden" name="tab" value={filters.tab} />
          {filters.meeting && (
            <input type="hidden" name="meeting" value={filters.meeting} />
          )}
          <Input
            name="q"
            aria-label="Tìm học viên của lớp"
            placeholder="Tìm mã, tên, số điện thoại…"
            maxLength={200}
            defaultValue={filters.q}
          />
          <Button>Tìm</Button>
        </form>
      )}
      {filters.tab === "schedule" && (
        <>
          <section
            className="bg-card rounded-xl border p-4 sm:p-5"
            aria-label="Buổi học để điểm danh"
          >
            <h2 className="text-lg font-semibold">
              Buổi học theo ngày · Chọn để điểm danh
            </h2>
            <p className="text-muted-foreground my-3 text-sm">
              Mỗi buổi có ngày và giờ cụ thể. Chọn “Mở điểm danh” ở buổi bạn
              cần.
            </p>
            {can("edit_schedule") && (
              <div className="mb-4 flex flex-wrap gap-3">
                <StructuredScheduleDialog
                  classId={classId}
                  today={today}
                  openingDate={cls.start_date}
                />
                <ClassMeetingDialog
                  classId={classId}
                  teacherName={cls.teacher_name ?? ""}
                  today={today}
                  createLabel="Tạo buổi để điểm danh"
                />
              </div>
            )}
            {!!schedules.length && (
              <section className="bg-card mb-5 rounded-xl border p-4">
                <h2 className="mb-3 font-semibold">Lịch lặp đã lưu</h2>
                <ul className="space-y-2 text-sm">
                  {schedules.map((s) => (
                    <li key={s.id} className="bg-muted/40 rounded-lg p-3">
                      {WEEKDAYS.filter(([v]) => s.weekdays.includes(v))
                        .map(([, l]) => l)
                        .join(" · ")}{" "}
                      · {s.start_time.slice(0, 5)}–{s.end_time.slice(0, 5)} ·{" "}
                      {s.room_name || "Chưa xếp phòng"}
                      <p className="text-muted-foreground text-xs">
                        {formatDateOnly(s.date_from)}–
                        {formatDateOnly(s.date_to)}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <div className="grid gap-3">
              {scheduleRows.map((m) => (
                <section key={m.id} className="bg-card rounded-xl border p-4">
                  <h2 className="font-semibold">
                    {time(m.starts_at)} –{" "}
                    {formatInTimeZone(m.ends_at, "Asia/Ho_Chi_Minh", "HH:mm")}
                  </h2>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {MEETING_STATUSES[m.status]} ·{" "}
                    {m.teacher_name || "Chưa phân công"}
                    {m.teaching_session_id ? " · Liên kết lịch dạy" : ""}
                    {m.schedule_id ? " · Sinh từ lịch lặp" : ""}
                    {` · ${m.room_name || "Chưa xếp phòng"}`}
                  </p>
                  {m.note && (
                    <p className="mt-2 text-sm break-words whitespace-pre-wrap">
                      {m.note}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {can("mark_attendance") && (
                      <Button asChild variant="outline">
                        <Link href={href("attendance", 0, m.id)}>
                          Mở điểm danh
                        </Link>
                      </Button>
                    )}
                    {can("view_comments") && (
                      <Button asChild variant="outline">
                        <Link href={href("comments", 0, m.id)}>
                          Nhận xét buổi
                        </Link>
                      </Button>
                    )}
                    {can("edit_schedule") && !m.teaching_session_id && (
                      <ClassMeetingDialog
                        classId={classId}
                        teacherName={cls.teacher_name ?? ""}
                        today={today}
                        meeting={m}
                      />
                    )}
                    {isAdmin && (
                      <DeleteCenterRecord
                        entity="meeting"
                        id={m.id}
                        name={time(m.starts_at)}
                      />
                    )}
                  </div>
                </section>
              ))}
            </div>
            {!scheduleRows.length && (
              <div className="bg-muted/40 rounded-xl border border-dashed p-5 text-sm">
                <h3 className="font-semibold">Chưa có buổi học để chọn</h3>
                <p className="text-muted-foreground mt-2">
                  {can("edit_schedule")
                    ? "Bấm “Tạo buổi để điểm danh”, nhập ngày và giờ học rồi lưu. Buổi vừa tạo sẽ hiện ở đây để mở điểm danh."
                    : "Nhờ quản lý tạo buổi có ngày và giờ cụ thể cho lớp. Lịch hằng tuần chưa dùng để điểm danh được."}
                </p>
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
              <p>
                {result.total} buổi · Trang {filters.page + 1}/
                {Math.max(1, Math.ceil(result.total / 25))}
              </p>
              <div className="flex gap-3">
                {filters.page > 0 && (
                  <Link href={href("schedule", filters.page - 1)}>
                    Trang trước
                  </Link>
                )}
                {(filters.page + 1) * 25 < result.total && (
                  <Link href={href("schedule", filters.page + 1)}>
                    Trang sau
                  </Link>
                )}
              </div>
            </div>
          </section>
          <section
            className="bg-card mt-5 rounded-xl border p-4"
            aria-label="Lịch học cố định hằng tuần"
          >
            <h2 className="font-semibold">Lịch học hằng tuần</h2>
            {can("edit_schedule") && (
              <div className="mt-3">
                <WeeklyScheduleDialog classId={classId} />
              </div>
            )}
            <WeeklyScheduleGrid
              weekdays={cls.weekdays_text}
              time={cls.time_text}
              teacher={cls.teacher_name}
              slots={structuredWeeklySlots}
            />
            <p className="text-muted-foreground mt-3 text-xs">
              Lịch lặp để tham khảo, không phải nút chọn buổi. Để điểm danh,
              chọn hoặc tạo buổi theo ngày ở phía trên. Vuốt ngang để xem đủ
              T2–CN.
            </p>
          </section>
        </>
      )}
      {filters.tab === "attendance" && (
        <div className="bg-muted/40 mb-4 rounded-lg p-4 text-sm">
          {meeting ? (
            <>
              <h2 className="font-semibold">Bước 2 · Điểm danh học viên</h2>
              <p className="mt-2 font-medium">Buổi {time(meeting.starts_at)}</p>
              {can("view_schedule") && (
                <Button asChild variant="outline" className="my-3">
                  <Link href={href("schedule")}>Đổi buổi học</Link>
                </Button>
              )}
              <p>
                {MEETING_STATUSES[meeting.status]} ·{" "}
                {canAttend
                  ? "Chọn trạng thái từng học viên để lưu điểm danh."
                  : meeting.status === "cancelled"
                    ? "Buổi đã hủy; chỉ xem điểm danh."
                    : "Chưa đến ngày học; chỉ xem. Đến ngày học có thể điểm danh mà không cần chờ giờ bắt đầu."}
              </p>
            </>
          ) : (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Bước 1 · Chọn buổi học</h2>
              <p className="text-muted-foreground">
                Điểm danh cần một buổi có ngày cụ thể, ví dụ hôm nay{" "}
                {formatDateOnly(today)}. Ô lịch hằng tuần chỉ cho biết lịch cố
                định của lớp.
              </p>
              <div className="flex flex-wrap gap-3">
                {can("view_schedule") && (
                  <Button asChild>
                    <Link href={href("schedule")}>Chọn buổi học theo ngày</Link>
                  </Button>
                )}
                {can("edit_schedule") && (
                  <ClassMeetingDialog
                    classId={classId}
                    teacherName={cls.teacher_name ?? ""}
                    today={today}
                    createLabel="Tạo buổi để điểm danh"
                  />
                )}
              </div>
              <p className="text-muted-foreground">
                {can("edit_schedule")
                  ? "Chưa có buổi? Tạo buổi, lưu rồi chọn buổi đó. Sau đó chọn trạng thái từng học viên ở bước 2."
                  : "Nếu chưa có buổi để chọn, nhờ quản lý tạo buổi học theo ngày cho lớp."}
              </p>
            </div>
          )}
          {meeting && result.stats && (
            <p className="mt-2">
              {Object.entries(ATTENDANCE_STATUSES)
                .map(([v, l]) => `${l}: ${result.stats?.[v] ?? 0}`)
                .join(" · ")}{" "}
              · Chưa nhập không được tính là vắng.
            </p>
          )}
        </div>
      )}
      {filters.tab === "students" && can("mark_attendance") && (
        <p className="text-muted-foreground mb-4 text-xs">
          Đã học gồm có mặt, đi muộn và học bù của buổi đã kết thúc. Nghỉ và
          buổi chưa điểm danh không tính là đã học; buổi hủy không tính. Còn lại
          theo số buổi đăng ký, không tự trừ học phí.
        </p>
      )}
      {filters.tab === "tuition" && result.stats && (
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          {[
            ["Phải thu", formatCurrency(result.stats.total_due)],
            ["Đã thu", formatCurrency(result.stats.paid_amount)],
            [
              (result.stats.total_due ?? 0) < (result.stats.paid_amount ?? 0)
                ? "Thu dư"
                : "Còn nợ",
              formatCurrency(
                Math.abs(
                  (result.stats.total_due ?? 0) - (result.stats.paid_amount ?? 0),
                ),
              ),
            ],
          ].map(([l, v]) => (
            <div key={l} className="bg-card rounded-xl border p-4">
              <p className="text-muted-foreground text-sm">{l}</p>
              <strong className="text-xl">{v}</strong>
            </div>
          ))}
          <p className="text-muted-foreground text-xs sm:col-span-3">
            Theo bộ lọc hiện tại · {result.stats.unconfigured} học viên chưa lập
            gói; không tính là miễn phí. Mỗi dải bên dưới là một đợt học phí;
            cùng học viên có thể có nhiều đợt. Điểm danh không tự trừ học phí.
          </p>
        </div>
      )}
      {filters.tab === "attendance" && meeting && (
        <div
          className="mb-4 grid gap-3 md:hidden"
          aria-label="Điểm danh trên điện thoại"
        >
          {studentRows.map((student) => (
            <article
              key={student.enrollment_id}
              className="bg-card rounded-xl border p-4"
            >
              <p className="font-semibold">{student.full_name}</p>
              <p className="text-muted-foreground mt-1 text-xs">
                {student.student_code}
              </p>
              <p className="my-3 text-sm">
                {student.attendance_status
                  ? ATTENDANCE_STATUSES[student.attendance_status]
                  : "Chưa điểm danh"}
              </p>
              {student.attendance_note && (
                <p className="mb-3 text-sm break-words whitespace-pre-wrap">
                  {student.attendance_note}
                </p>
              )}
              {meeting && canAttend && (
                <ClassAttendanceDialog
                  classId={classId}
                  meeting={meeting}
                  student={student}
                />
              )}
            </article>
          ))}
        </div>
      )}
      {filters.tab === "tuition" && (
        <section aria-label="Học phí theo từng đợt" className="mb-4 space-y-3">
          {tuitionGroups.map(({ student, periods }) => (
            <article
              key={student.student_id}
              className="bg-card overflow-hidden rounded-xl border"
            >
              <div className="px-4 py-3">
                <h2 className="font-semibold break-words">{student.full_name}</h2>
                <p className="text-muted-foreground mt-1 font-mono text-xs">
                  {student.student_code}
                </p>
              </div>
              {periods.map((s) => (
                <div key={tuitionRowKey(s)} className="border-t px-4 py-3">
                  <div className="grid gap-4 lg:grid-cols-[minmax(10rem,1.2fr)_repeat(3,minmax(8rem,1fr))] lg:items-center">
                    <h3 className="text-sm font-medium">
                      {tuitionPeriodLabel(s)}
                    </h3>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:contents">
                      <div className="min-w-0 lg:border-l lg:pl-4">
                        <dt className="text-muted-foreground text-xs">Phải thu</dt>
                        <dd className="mt-1 font-medium tabular-nums">
                          {s.total_due === null
                            ? "Chưa lập gói"
                            : formatCurrency(s.total_due)}
                        </dd>
                      </div>
                      <div className="min-w-0 lg:border-l lg:pl-4">
                        <dt className="text-muted-foreground text-xs">Đã thu</dt>
                        <dd className="mt-1 font-medium tabular-nums">
                          {formatCurrency(s.paid_amount ?? 0)}
                        </dd>
                      </div>
                      <div className="col-span-2 min-w-0 sm:col-span-1 lg:border-l lg:pl-4">
                        <dt className="text-muted-foreground text-xs">
                          {s.balance !== null && s.balance < 0
                            ? "Thu dư"
                            : "Còn nợ"}
                        </dt>
                        <dd className="mt-1 font-semibold tabular-nums">
                          {s.balance === null
                            ? "Chưa lập gói"
                            : formatCurrency(Math.abs(s.balance))}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {can("edit_tuition") && (
                      <TuitionPackageDialog
                        classId={classId}
                        row={{
                          ...s,
                          paid_amount: s.paid_amount ?? 0,
                          balance: s.balance ?? 0,
                        }}
                      />
                    )}
                    <TuitionReceiptsDialog
                      canCollect={can("collect_tuition")}
                      classId={classId}
                      row={{
                        ...s,
                        paid_amount: s.paid_amount ?? 0,
                        balance: s.balance ?? 0,
                      }}
                      collector={collector}
                      today={today}
                    />
                  </div>
                </div>
              ))}
            </article>
          ))}
        </section>
      )}
      {(filters.tab === "students" ||
        (filters.tab === "attendance" && !!meeting)) && (
        <div
          className={`bg-card overflow-x-auto rounded-xl border ${filters.tab === "attendance" ? "hidden md:block" : ""}`}
        >
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="bg-muted/60">
              <tr>
                {[
                  "Mã HV",
                  "Học viên",
                  ...(filters.tab === "students"
                    ? [
                        "Trạng thái",
                        "Phụ huynh",
                        "SĐT",
                        "Nhập học",
                        "Hết học phí",
                        "Buổi học",
                      ]
                    : ["Trạng thái điểm danh", "Ghi chú"]),
                  "Thao tác",
                ].map((l) => (
                  <th key={l} scope="col" className="p-3">
                    {l}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {studentRows.map((s) => (
                <tr key={s.enrollment_id} className="border-t align-top">
                  <td className="p-3 font-mono text-xs">{s.student_code}</td>
                  <td className="p-3 font-medium">{s.full_name}</td>
                  {filters.tab === "students" ? (
                    <>
                      <td className="p-3">
                        {B2C_STUDENT_STATUS_LABELS[s.student_status]}
                      </td>
                      <td className="p-3">{s.guardian_name ?? "—"}</td>
                      <td className="p-3">{s.phone ?? "—"}</td>
                      <td className="p-3">
                        {s.enrollment_date
                          ? formatDate(s.enrollment_date)
                          : "—"}
                      </td>
                      <td className="p-3">
                        {s.tuition_end_date
                          ? formatDate(s.tuition_end_date)
                          : "—"}
                      </td>
                      <td className="p-3">
                        {s.session_summary ? (
                          <div className="min-w-44 space-y-1 text-xs">
                            <p>
                              Đăng ký: {s.registered_sessions ?? "Chưa nhập"}
                            </p>
                            <p>Đã học: {s.session_summary.attended}</p>
                            <p>
                              Nghỉ có phép: {s.session_summary.excused} · Không
                              phép: {s.session_summary.absent}
                            </p>
                            <p>
                              Học bù: {s.session_summary.makeup} (đã tính trong
                              đã học)
                            </p>
                            <p className="font-semibold">
                              {s.session_summary.remaining !== null &&
                              s.session_summary.remaining < 0
                                ? `Vượt đăng ký: ${-s.session_summary.remaining}`
                                : `Còn lại: ${s.session_summary.remaining ?? "Chưa xác định"}`}
                            </p>
                          </div>
                        ) : (
                          "—"
                        )}
                        {can("edit_students") && <div className="mt-2"><SessionSummaryAdjustmentDialog classId={classId} student={s} /></div>}
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="p-3">
                        {s.attendance_status
                          ? ATTENDANCE_STATUSES[s.attendance_status]
                          : "Chưa điểm danh"}
                      </td>
                      <td className="max-w-64 p-3 break-words whitespace-pre-wrap">
                        {s.attendance_note ?? "—"}
                      </td>
                    </>
                  )}
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      {filters.tab === "attendance" &&
                        meeting &&
                        canAttend && (
                          <ClassAttendanceDialog
                            classId={classId}
                            meeting={meeting}
                            student={s}
                          />
                        )}
                      {can("write_comments") && (
                        <ClassCommentDialog
                          classId={classId}
                          student={s}
                          meeting={
                            meeting?.status !== "cancelled" ? meeting : null
                          }
                        />
                      )}
                      {permissions && can("edit_students") && (
                        <TeacherStudentManageDialog
                          classId={classId}
                          enrollmentId={s.enrollment_id}
                        />
                      )}
                      {isAdmin && filters.tab === "students" && (
                        <DeleteCenterRecord
                          entity="enrollment"
                          id={s.enrollment_id}
                          name={`${s.full_name} · ${cls.name}`}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {filters.tab === "comments" && (
        <>
          <div className="mb-4 flex flex-wrap gap-3">
            {can("write_comments") && (
              <Button asChild variant="outline">
                <Link
                  href={href(
                    meeting && can("mark_attendance")
                      ? "attendance"
                      : "students",
                    0,
                    meeting?.id,
                  )}
                >
                  Chọn học viên để thêm nhận xét
                </Link>
              </Button>
            )}
            {meeting && (
              <>
                <p className="text-sm">
                  Nhận xét buổi {time(meeting.starts_at)}
                </p>
                <Link
                  href={href("comments")}
                  className="text-primary text-sm underline"
                >
                  Tất cả nhận xét
                </Link>
              </>
            )}
          </div>
          <div className="grid gap-3">
            {commentRows.map((n) => (
              <article key={n.id} className="bg-card rounded-xl border p-4">
                <h2 className="font-semibold">
                  {n.full_name} · {n.student_code}
                </h2>
                <p className="text-muted-foreground mt-1 text-xs">
                  {n.actor_name} · {time(n.created_at)}
                  {n.meeting_starts_at
                    ? ` · Buổi ${time(n.meeting_starts_at)}`
                    : " · Nhận xét chung"}
                </p>
                <p className="mt-3 text-sm break-words whitespace-pre-wrap">
                  {n.content}
                </p>
              </article>
            ))}
          </div>
        </>
      )}
      {filters.tab === "assessments" && can("view_assessments") && (
        <AssessmentsPanel
          key={classId}
          classId={classId}
          today={today}
          canGrade={can("grade_assessments")}
          canDelete={isAdmin}
        />
      )}
      {filters.tab === "homework" && can("view_assessments") && (
        <HomeworkPanel key={classId} classId={classId} canManage={can("grade_assessments")} />
      )}
      {filters.tab === "monthly_comments" && can("view_comments") && (
        <MonthlyCommentsPanel
          key={classId}
          classId={classId}
          today={today}
          canWrite={can("write_comments")}
          canShare={can("share_monthly_comments")}
        />
      )}
      {!result.rows.length &&
        !["schedule", "assessments", "homework", "monthly_comments"].includes(
          filters.tab,
        ) && (
          <p className="text-muted-foreground py-8 text-center">
            Chưa có dữ liệu phù hợp trong mục{" "}
            {CLASS_TABS[filters.tab].toLowerCase()}.
          </p>
        )}
      {!["schedule", "assessments", "homework", "monthly_comments"].includes(
        filters.tab,
      ) && (
        <div className="mt-4 flex flex-wrap justify-between gap-3 text-sm">
          <p>
            {result.total} kết quả · Trang {filters.page + 1}/
            {Math.max(1, Math.ceil(result.total / 25))}
          </p>
          <div className="flex gap-3">
            {filters.page > 0 && (
              <Link href={href(filters.tab, filters.page - 1, filters.meeting)}>
                Trang trước
              </Link>
            )}
            {(filters.page + 1) * 25 < result.total && (
              <Link href={href(filters.tab, filters.page + 1, filters.meeting)}>
                Trang sau
              </Link>
            )}
          </div>
        </div>
      )}
    </NavigationContext.Provider>
  );
}
