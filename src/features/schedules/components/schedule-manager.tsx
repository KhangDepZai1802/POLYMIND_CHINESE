"use client";

import Link from "next/link";
import { useId, useState } from "react";
import {
  AlertCircle,
  BookOpenCheck,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Clock3,
  List,
  MoreHorizontal,
  Pencil,
  Plus,
  Repeat,
  Trash2,
  Wand2,
  XCircle,
} from "lucide-react";

import {
  formatCalendarDay,
  formatCalendarPeriod,
  getMonthGridDateKeys,
  getWeekDateKeys,
  getWeekDaySlots,
  monthKey,
  pickInitialDateKey,
  pickMonthFocusDateKey,
  shiftCalendarAnchor,
  type CalendarView,
} from "@/features/schedules/calendar";
import {
  cancelSessionAction,
  createManualSessionAction,
  createScheduleAction,
  deleteAllSessionsAction,
  deleteScheduleAction,
  deleteSessionAction,
  generateSessionsAction,
  rescheduleSessionWithMakeupAction,
  updateScheduleAction,
} from "@/features/schedules/server/actions";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { SubmitButton } from "@/components/shared/submit-button";
import { useConfirmSubmit } from "@/components/shared/confirmation-provider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ActionState } from "@/lib/action-state";
import {
  WEEKDAYS,
  dateKeyInVN,
  formatClock,
  formatDate,
  formatDateTime,
  formatTime,
  todayISO,
  weekdayLabel,
} from "@/lib/dates";
import {
  ATTENDANCE_STATUS_LABELS,
  ATTENDANCE_STATUS_TONE,
  SESSION_STATUS_LABELS,
  SESSION_STATUS_TONE,
} from "@/lib/domain/labels";
import { useFormAction } from "@/lib/use-form-action";
import { cn } from "@/lib/utils";

type SessionStatus = "scheduled" | "completed" | "cancelled" | "rescheduled";

type Schedule = {
  id: string;
  weekday: number;
  start_time: string;
  end_time: string;
  effective_from: string | null;
  effective_to: string | null;
};

export type SessionCalendarRecord = {
  id: string;
  session_number: number;
  starts_at: string;
  ends_at: string;
  status: SessionStatus;
  topic: string | null;
  lesson?: { id: string; title: string } | null;
  lesson_log?: string | null;
  myAttendance?: {
    status: "present" | "late" | "absent" | "excused";
    note?: string | null;
  } | null;
};

type SessionCalendarMode = "admin" | "teacher" | "student";

type LessonOption = { id: string; label: string };

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-destructive text-xs">{message}</p>;
}

export function ScheduleManager({
  classId,
  plannedSessionCount,
  hasStartDate,
  schedules,
  sessions,
  lessons,
}: {
  classId: string;
  plannedSessionCount: number | null;
  hasStartDate: boolean;
  schedules: Schedule[];
  sessions: SessionCalendarRecord[];
  lessons: LessonOption[];
}) {
  const isFlexible = schedules.length === 0;
  const generated = sessions.length;
  const canAddManualSession =
    isFlexible &&
    (plannedSessionCount === null || generated < plannedSessionCount);

  // Lớp chưa chốt số buổi / ngày khai giảng thì RPC sẽ từ chối — nói trước cho
  // admin thay vì để họ bấm rồi ăn lỗi đỏ.
  const blockedReason = !hasStartDate
    ? "Lớp chưa có ngày khai giảng."
    : plannedSessionCount === null
      ? "Lớp chưa chốt số buổi dự kiến."
      : null;

  return (
    <div className="space-y-5">
      {/* --- Lịch lặp --- */}
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">Lịch lặp</CardTitle>
            <p className="text-muted-foreground mt-1 text-sm">
              Khuôn để sinh buổi học: thứ mấy, mấy giờ. Sửa khuôn{" "}
              <strong>không</strong> làm đổi các buổi đã sinh.
            </p>
          </div>
          <ScheduleDialog classId={classId} />
        </CardHeader>

        <CardContent className="p-0">
          {isFlexible ? (
            <div className="border-t px-5 py-4">
              <p className="text-sm font-medium">
                Lớp linh hoạt — không có lịch lặp
              </p>
              <p className="text-muted-foreground mt-1 text-sm">
                Đây là trạng thái <strong>hợp lệ</strong>, không phải thiếu dữ
                liệu: có lớp học theo lịch do khách hàng chốt từng buổi. Thêm
                từng buổi ở phần “Buổi học” bên dưới.
              </p>
            </div>
          ) : (
            <ul className="divide-y border-t">
              {schedules.map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                  <Repeat
                    className="text-muted-foreground size-4 shrink-0"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      {weekdayLabel(s.weekday)} · {formatClock(s.start_time)}–
                      {formatClock(s.end_time)}
                    </p>
                    {(s.effective_from || s.effective_to) && (
                      <p className="text-muted-foreground text-xs">
                        Áp dụng {formatDate(s.effective_from)} →{" "}
                        {formatDate(s.effective_to)}
                      </p>
                    )}
                  </div>
                  <ScheduleDialog classId={classId} schedule={s} />
                  <DeleteScheduleButton
                    id={s.id}
                    classId={classId}
                    label={`${weekdayLabel(s.weekday)} ${formatClock(s.start_time)}`}
                  />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* --- Sinh buổi học --- */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sinh buổi học</CardTitle>
          <p className="text-muted-foreground mt-1 text-sm">
            Đã sinh <strong>{generated}</strong>
            {plannedSessionCount ? `/${plannedSessionCount}` : ""} buổi. Bấm
            nhiều lần không sinh trùng — chống trùng bằng ràng buộc ở DB.
          </p>
        </CardHeader>
        <CardContent>
          {blockedReason ? (
            <Alert variant="destructive">
              <AlertCircle className="size-4" aria-hidden />
              <AlertDescription>
                {blockedReason} Vào “Sửa lớp” bổ sung trước khi sinh buổi.
              </AlertDescription>
            </Alert>
          ) : (
            <GenerateButton classId={classId} disabled={isFlexible} />
          )}
        </CardContent>
      </Card>

      {/* --- Buổi học --- */}
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">Buổi học ({generated})</CardTitle>
            <p className="text-muted-foreground mt-1 text-sm">
              Giờ hiển thị theo múi giờ Việt Nam. Khi nghỉ học và có ngày bù,
              dùng nút lịch trên chính buổi cần nghỉ để giữ nguyên tổng số buổi.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {generated > 0 && <DeleteAllSessionsButton classId={classId} />}
            {canAddManualSession && (
              <ManualSessionDialog classId={classId} lessons={lessons} />
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {sessions.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="Chưa có buổi học nào"
              description={
                isFlexible
                  ? "Lớp linh hoạt: thêm từng buổi bằng nút “Thêm buổi”."
                  : "Bấm “Sinh buổi học” để tạo buổi từ lịch lặp."
              }
            />
          ) : (
            <SessionCalendar
              mode="admin"
              classId={classId}
              sessions={sessions}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function SessionCalendar({
  classId,
  sessions,
  mode = "admin",
}: {
  classId?: string;
  sessions: SessionCalendarRecord[];
  mode?: SessionCalendarMode;
}) {
  const currentDateKey = todayISO();
  const lastSessionNumber = sessions.reduce(
    (highest, session) => Math.max(highest, session.session_number),
    0,
  );
  const [view, setView] = useState<CalendarView>("week");
  const [anchorKey, setAnchorKey] = useState(() =>
    pickInitialDateKey(
      sessions.map((session) => dateKeyInVN(session.starts_at)),
      currentDateKey,
    ),
  );

  const sessionsByDate = new Map<string, SessionCalendarRecord[]>();
  for (const session of sessions) {
    const dateKey = dateKeyInVN(session.starts_at);
    const dateSessions = sessionsByDate.get(dateKey) ?? [];
    dateSessions.push(session);
    sessionsByDate.set(dateKey, dateSessions);
  }
  for (const dateSessions of sessionsByDate.values()) {
    dateSessions.sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  }

  const move = (amount: number) => {
    if (view === "compact") return;
    setAnchorKey((current) => shiftCalendarAnchor(current, view, amount));
  };

  return (
    <div className="border-t">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        {/* `w-full` dưới `sm`: ba nút giãn đều thành một dải phân đoạn đầy bề
            ngang, mỗi nút vẫn ≥44px cho ngón tay. Từ `sm` trở lên giữ nguyên
            dạng cụm nút ôm sát chữ như cũ. */}
        <div
          className="bg-muted inline-flex w-full rounded-lg p-1 sm:w-fit"
          role="group"
          aria-label="Kiểu hiển thị thời khóa biểu"
        >
          <ViewButton
            active={view === "compact"}
            icon={<List className="size-4" aria-hidden />}
            label="Tối giản"
            onClick={() => setView("compact")}
          />
          <ViewButton
            active={view === "week"}
            icon={<CalendarRange className="size-4" aria-hidden />}
            label="Tuần"
            onClick={() => setView("week")}
          />
          <ViewButton
            active={view === "month"}
            icon={<CalendarDays className="size-4" aria-hidden />}
            label="Tháng"
            onClick={() => setView("month")}
          />
        </div>

        {view !== "compact" && (
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              onClick={() => move(-1)}
              aria-label={
                view === "week" ? "Xem tuần trước" : "Xem tháng trước"
              }
            >
              <ChevronLeft className="size-4" aria-hidden />
            </Button>
            {/* Dưới `sm` nhãn kỳ ăn hết chỗ thừa để ‹ › nằm hai mép; `min-w-40`
                chỉ bật lại từ `sm` — ở 375px nó ép cả cụm tràn ra ngoài. */}
            <p
              className="min-w-0 flex-1 text-center text-sm font-semibold sm:min-w-40 sm:flex-none"
              aria-live="polite"
            >
              {formatCalendarPeriod(anchorKey, view)}
            </p>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              onClick={() => move(1)}
              aria-label={view === "week" ? "Xem tuần sau" : "Xem tháng sau"}
            >
              <ChevronRight className="size-4" aria-hidden />
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={() => setAnchorKey(currentDateKey)}
            >
              Hôm nay
            </Button>
          </div>
        )}
      </div>

      {view === "compact" && (
        <ul className="divide-y border-t">
          {sessions.map((session) => (
            <SessionRow
              key={session.id}
              classId={classId}
              session={session}
              mode={mode}
              lastSessionNumber={lastSessionNumber}
            />
          ))}
        </ul>
      )}

      {/* Dưới `xl` là bố cục dọc, từ `xl` trở lên giữ NGUYÊN hai lưới cũ.
          Vì sao mốc là `xl` chứ không phải `lg`: lưới tuần cần 1050px bề rộng
          thật, mà ở khung 1024px vùng nội dung còn chưa tới 800px — chuyển ở
          `lg` thì laptop nhỏ vẫn phải vuốt ngang, đúng cái đang muốn bỏ. */}
      {view === "week" && (
        <>
          <WeekDayList
            classId={classId}
            mode={mode}
            anchorKey={anchorKey}
            currentDateKey={currentDateKey}
            sessionsByDate={sessionsByDate}
            lastSessionNumber={lastSessionNumber}
          />
          <WeekCalendar
            classId={classId}
            mode={mode}
            anchorKey={anchorKey}
            currentDateKey={currentDateKey}
            sessionsByDate={sessionsByDate}
            lastSessionNumber={lastSessionNumber}
          />
        </>
      )}

      {view === "month" && (
        <>
          <MonthDayPicker
            classId={classId}
            mode={mode}
            anchorKey={anchorKey}
            currentDateKey={currentDateKey}
            sessionsByDate={sessionsByDate}
            lastSessionNumber={lastSessionNumber}
          />
          <MonthCalendar
            anchorKey={anchorKey}
            currentDateKey={currentDateKey}
            sessionsByDate={sessionsByDate}
          />
        </>
      )}
    </div>
  );
}

/**
 * Chế độ Tuần cho màn hẹp: **bảy ngày xếp DỌC** thay vì bảy cột ngang.
 *
 * Lưới 7 cột là bố cục của màn rộng — ép vào 375px thì cần 1050px, tức hơn ba
 * màn hình vuốt ngang để đọc đúng hai buổi học, mà năm cột còn lại chỉ chứa
 * dòng chữ "Không có buổi học". Xếp dọc thì cả tuần lọt trong một màn.
 *
 * Ngày không có buổi **vẫn hiện**, dạng một dòng ~32px (user chốt 2026-08-05):
 * ẩn hẳn thì danh sách ngắn hơn nhưng mất cảm giác "đây là cả một tuần" và
 * người xem không còn biết mình đang đứng ở tuần nào.
 */
function WeekDayList({
  classId,
  mode,
  anchorKey,
  currentDateKey,
  sessionsByDate,
  lastSessionNumber,
}: {
  classId?: string;
  mode: SessionCalendarMode;
  anchorKey: string;
  currentDateKey: string;
  sessionsByDate: Map<string, SessionCalendarRecord[]>;
  lastSessionNumber: number;
}) {
  const slots = getWeekDaySlots(anchorKey, sessionsByDate, currentDateKey);

  return (
    <ul className="border-t min-[1360px]:hidden">
      {slots.map((slot) => {
        const weekday = WEEKDAYS[slot.weekdayIndex];
        const dayLabel = formatCalendarDay(slot.dateKey, "dd/MM");

        if (slot.items.length === 0) {
          return (
            <li
              key={slot.dateKey}
              className={cn(
                "text-muted-foreground flex items-center gap-2 border-b px-4 py-2 text-xs",
                slot.isToday && "border-l-primary bg-primary/5 border-l-4",
              )}
            >
              <span className="text-foreground font-medium tabular-nums">
                {weekday?.short} · {dayLabel}
              </span>
              <span>— không có buổi</span>
              {slot.isToday && (
                <StatusBadge className="ml-auto" label="Hôm nay" tone="info" />
              )}
            </li>
          );
        }

        return (
          <li
            key={slot.dateKey}
            className={cn(
              "border-b p-3",
              slot.isToday && "border-l-primary bg-primary/5 border-l-4",
            )}
          >
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold tabular-nums">
                {weekday?.label} · {dayLabel}
              </h3>
              {slot.isToday ? (
                <StatusBadge label="Hôm nay" tone="info" />
              ) : (
                <span className="text-muted-foreground text-xs">
                  {slot.items.length} buổi
                </span>
              )}
            </div>
            <div className="mt-2 space-y-2">
              {slot.items.map((session) => (
                <DaySessionCard
                  key={session.id}
                  classId={classId}
                  mode={mode}
                  session={session}
                  lastSessionNumber={lastSessionNumber}
                />
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Thẻ buổi học của bố cục dọc — dùng CHUNG cho chế độ Tuần và panel chi tiết
 * ngày của chế độ Tháng, để hai chỗ không bao giờ hiển thị lệch nhau.
 *
 * Thẻ rộng hết bề ngang nên cụm nút *Hủy buổi* / *Xóa buổi* của admin luôn đủ
 * chỗ: lỗi tràn nút `UX-SCHED-1` (03/08) sinh ra từ chỗ thẻ bị nhốt trong cột
 * 150px, ở đây **không còn cột hẹp để tràn**.
 */
function DaySessionCard({
  classId,
  mode,
  session,
  lastSessionNumber,
}: {
  classId?: string;
  mode: SessionCalendarMode;
  session: SessionCalendarRecord;
  lastSessionNumber: number;
}) {
  const cancelled = session.status === "cancelled";

  return (
    <article
      className={cn(
        "bg-card rounded-lg border border-l-4 p-3 shadow-sm",
        cancelled
          ? "border-l-muted-foreground/40 opacity-70"
          : "border-l-primary",
      )}
    >
      <div className="flex items-baseline gap-2">
        <Clock3
          className="text-muted-foreground size-3.5 shrink-0 self-center"
          aria-hidden
        />
        <span className="text-sm font-semibold tabular-nums">
          {formatTime(session.starts_at)}–{formatTime(session.ends_at)}
        </span>
        <span className="text-muted-foreground ml-auto text-xs font-semibold">
          Buổi {session.session_number}
        </span>
      </div>
      <p className="text-muted-foreground mt-1 text-xs">
        {sessionTitle(session)}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge
          label={SESSION_STATUS_LABELS[session.status]}
          tone={SESSION_STATUS_TONE[session.status]}
        />
        <div className="ml-auto flex items-center gap-2">
          <SessionTrailing
            classId={classId}
            mode={mode}
            session={session}
            lastSessionNumber={lastSessionNumber}
          />
        </div>
      </div>
    </article>
  );
}

/**
 * Chế độ Tháng cho màn hẹp: **giữ lưới, bỏ chữ ra khỏi ô**.
 *
 * Lưới tháng vẫn đáng là lưới — đó là giá trị riêng của chế độ này. Cái làm nó
 * cần 840px là chữ nhét trong ô ("08:00 · Buổi 2") và tiêu đề cột viết đủ ("Thứ
 * Hai"). Rút ô còn *số ngày + chấm*, tiêu đề còn "T2" thì 7 cột vừa trong
 * 343px mà mỗi ô vẫn ≥44px cho ngón tay. Chạm một ngày → chi tiết hiện ngay
 * dưới lưới. Đây cũng là cách lịch trên iOS/Android làm.
 */
function MonthDayPicker({
  classId,
  mode,
  anchorKey,
  currentDateKey,
  sessionsByDate,
  lastSessionNumber,
}: {
  classId?: string;
  mode: SessionCalendarMode;
  anchorKey: string;
  currentDateKey: string;
  sessionsByDate: Map<string, SessionCalendarRecord[]>;
  lastSessionNumber: number;
}) {
  const days = getMonthGridDateKeys(anchorKey);
  const activeMonth = monthKey(anchorKey);
  const [picked, setPicked] = useState<string | null>(null);

  // Ngày chọn suy ra từ props chứ không đồng bộ bằng `useEffect`: đổi tháng thì
  // ngày đã chọn thuộc tháng cũ, tự động rơi về ngày mặc định của tháng mới.
  const focusKey =
    picked && monthKey(picked) === activeMonth
      ? picked
      : pickMonthFocusDateKey(anchorKey, sessionsByDate.keys(), currentDateKey);
  const focusSessions = sessionsByDate.get(focusKey) ?? [];

  return (
    <div className="border-t xl:hidden">
      <div className="grid grid-cols-7 gap-0.5 p-2">
        {WEEKDAYS.map((weekday) => (
          <div
            key={weekday.value}
            className="text-muted-foreground py-1 text-center text-[11px] font-semibold"
          >
            {weekday.short}
          </div>
        ))}

        {days.map((dateKey) => {
          const dateSessions = sessionsByDate.get(dateKey) ?? [];
          const isToday = dateKey === currentDateKey;
          const isOutside = monthKey(dateKey) !== activeMonth;
          const isFocus = dateKey === focusKey;

          return (
            <button
              key={dateKey}
              type="button"
              aria-pressed={isFocus}
              aria-label={`${formatCalendarDay(dateKey, "dd/MM/yyyy")} — ${
                dateSessions.length === 0
                  ? "không có buổi học"
                  : `${dateSessions.length} buổi học`
              }`}
              onClick={() => setPicked(dateKey)}
              className={cn(
                "focus-visible:ring-ring flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg text-sm tabular-nums focus-visible:ring-2 focus-visible:outline-none",
                isOutside && "text-muted-foreground/60",
                isFocus && "ring-primary bg-accent font-semibold ring-2",
              )}
            >
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full leading-none",
                  isToday && "bg-primary text-primary-foreground font-semibold",
                )}
              >
                {formatCalendarDay(dateKey, "d")}
              </span>
              {/* Chấm là chỉ dấu PHỤ — trạng thái thật đọc được bằng chữ ở panel
                  bên dưới, nên người mù màu không mất thông tin nào. */}
              <span className="flex h-1.5 items-center gap-0.5" aria-hidden>
                {dateSessions.slice(0, 3).map((session) => (
                  <span
                    key={session.id}
                    className={cn(
                      "size-1.5 rounded-full",
                      session.status === "cancelled"
                        ? "ring-muted-foreground/60 ring-1 ring-inset"
                        : "bg-primary",
                    )}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 px-3 pb-2 text-[11px]">
        <span className="flex items-center gap-1.5">
          <span className="bg-primary size-1.5 rounded-full" aria-hidden />
          Có buổi
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="ring-muted-foreground/60 size-1.5 rounded-full ring-1 ring-inset"
            aria-hidden
          />
          Đã hủy
        </span>
      </p>

      <div className="border-t p-3">
        <h3 className="text-sm font-semibold">
          {formatCalendarDay(focusKey, "EEEE, dd/MM/yyyy")}
        </h3>
        {focusSessions.length === 0 ? (
          <p className="text-muted-foreground mt-1 text-xs">
            Không có buổi học trong ngày này.
          </p>
        ) : (
          <div className="mt-2 space-y-2">
            {focusSessions.map((session) => (
              <DaySessionCard
                key={session.id}
                classId={classId}
                mode={mode}
                session={session}
                lastSessionNumber={lastSessionNumber}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ViewButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant={active ? "secondary" : "ghost"}
      size="sm"
      className="min-h-11"
      aria-pressed={active}
      onClick={onClick}
    >
      {icon}
      {label}
    </Button>
  );
}

function WeekCalendar({
  classId,
  mode,
  anchorKey,
  currentDateKey,
  sessionsByDate,
  lastSessionNumber,
}: {
  classId?: string;
  mode: SessionCalendarMode;
  anchorKey: string;
  currentDateKey: string;
  sessionsByDate: Map<string, SessionCalendarRecord[]>;
  lastSessionNumber: number;
}) {
  const days = getWeekDateKeys(anchorKey);

  return (
    /* Mốc `min-[1360px]` KHÔNG phải số làm tròn cho đẹp — đo bằng Chromium:
       vùng nội dung ≈ bề rộng màn − 306px (thanh bên + lề). Ở **1280px** vùng
       nội dung chỉ **974px** trong khi lưới cần **1050px**, tức màn 1280 VẪN
       phải kéo ngang 76px; ở **1440px** thì vừa (đo được 0). Nên ranh giới thật
       nằm ở 1050 + 306 = **1356px**, làm tròn lên 1360. Dùng `xl` (1280) là để
       lọt đúng cái lỗi đang đi sửa. */
    <div className="hidden overflow-x-auto border-t min-[1360px]:block">
      {/* 1050px = 150px/cột. Không phải số làm tròn cho đẹp: một thẻ buổi học
          cần ~116px bề rộng trong lòng thẻ (150 − 16 padding cột − 2 viền − 16
          padding thẻ) để chứa được phần rộng nhất của nó là badge trạng thái
          (~101px, `whitespace-nowrap` nên không co được) và cụm 2 nút icon
          (84px chuột / 96px cảm ứng). Ở 840px cũ mỗi cột chỉ 120px → lòng thẻ
          86px, badge lẫn nút đều tràn ra ngoài viền thẻ. */}
      <div className="grid min-w-[1050px] grid-cols-7">
        {days.map((dateKey, index) => {
          const dateSessions = sessionsByDate.get(dateKey) ?? [];
          const isToday = dateKey === currentDateKey;

          return (
            <section
              key={dateKey}
              className="min-h-80 border-l first:border-l-0"
              aria-label={`${WEEKDAYS[index]?.label}, ${formatCalendarDay(dateKey, "dd/MM/yyyy")}`}
            >
              <div
                className={cn(
                  "border-b px-3 py-2 text-center",
                  isToday && "bg-primary text-primary-foreground",
                )}
              >
                <p className="text-xs font-medium uppercase">
                  {WEEKDAYS[index]?.short}
                </p>
                <p className="mt-0.5 text-lg font-semibold">
                  {formatCalendarDay(dateKey, "dd")}
                </p>
              </div>
              <div className="space-y-2 p-2">
                {dateSessions.length === 0 ? (
                  <p className="text-muted-foreground py-6 text-center text-xs">
                    Không có buổi học
                  </p>
                ) : (
                  dateSessions.map((session) => (
                    <WeekSessionCard
                      key={session.id}
                      classId={classId}
                      mode={mode}
                      session={session}
                      lastSessionNumber={lastSessionNumber}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function WeekSessionCard({
  classId,
  mode,
  session,
  lastSessionNumber,
}: {
  classId?: string;
  mode: SessionCalendarMode;
  session: SessionCalendarRecord;
  lastSessionNumber: number;
}) {
  return (
    <article
      className={cn(
        "bg-card rounded-lg border p-2 shadow-sm",
        session.status === "cancelled" && "opacity-60",
      )}
    >
      <div className="flex items-center gap-1 text-xs font-semibold tabular-nums">
        <Clock3 className="size-3.5 shrink-0" aria-hidden />
        {formatTime(session.starts_at)}–{formatTime(session.ends_at)}
      </div>
      <p className="mt-1 text-sm font-semibold">
        Buổi {session.session_number}
      </p>
      <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs">
        {sessionTitle(session)}
      </p>
      {/* `flex-wrap` + `mr-auto`, KHÔNG phải `justify-between`: cả badge lẫn cụm
          nút đều `shrink-0`, nên một hàng cứng chỉ hoạt động khi cột ≥223px —
          hẹp hơn thì cụm nút bị đẩy tràn ra ngoài viền thẻ, đè lên cột bên cạnh
          (đúng lỗi đã thấy khi zoom / trên laptop và điện thoại). Cho phép xuống
          hàng thì nút rơi xuống dưới badge; `mr-auto` giữ badge sát trái và
          `justify-end` giữ nút sát phải ở CẢ hai trường hợp. */}
      <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
        <StatusBadge
          className="mr-auto"
          label={SESSION_STATUS_LABELS[session.status]}
          tone={SESSION_STATUS_TONE[session.status]}
        />
        <SessionTrailing
          classId={classId}
          mode={mode}
          session={session}
          lastSessionNumber={lastSessionNumber}
        />
      </div>
    </article>
  );
}

function MonthCalendar({
  anchorKey,
  currentDateKey,
  sessionsByDate,
}: {
  anchorKey: string;
  currentDateKey: string;
  sessionsByDate: Map<string, SessionCalendarRecord[]>;
}) {
  const days = getMonthGridDateKeys(anchorKey);
  const activeMonth = monthKey(anchorKey);

  return (
    <div className="hidden overflow-x-auto border-t xl:block">
      <div className="min-w-[840px]">
        <div className="grid grid-cols-7 border-b">
          {WEEKDAYS.map((weekday) => (
            <div
              key={weekday.value}
              className="border-l px-2 py-2 text-center text-xs font-semibold first:border-l-0"
            >
              {weekday.label}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((dateKey) => {
            const dateSessions = sessionsByDate.get(dateKey) ?? [];
            const isToday = dateKey === currentDateKey;
            const isOutside = monthKey(dateKey) !== activeMonth;

            return (
              <section
                key={dateKey}
                className={cn(
                  "min-h-32 border-b border-l p-2 first:border-l-0",
                  isOutside && "bg-muted/30 text-muted-foreground",
                )}
                aria-label={formatCalendarDay(dateKey, "dd/MM/yyyy")}
              >
                <span
                  className={cn(
                    "inline-flex size-7 items-center justify-center rounded-full text-sm font-medium",
                    isToday && "bg-primary text-primary-foreground",
                  )}
                >
                  {formatCalendarDay(dateKey, "d")}
                </span>
                <div className="mt-1 space-y-1">
                  {dateSessions.slice(0, 3).map((session) => (
                    <div
                      key={session.id}
                      className={cn(
                        "bg-primary/10 text-primary truncate rounded px-1.5 py-1 text-xs font-medium",
                        session.status === "cancelled" &&
                          "bg-muted text-muted-foreground line-through",
                      )}
                      title={`Buổi ${session.session_number} · ${SESSION_STATUS_LABELS[session.status]}`}
                    >
                      {formatTime(session.starts_at)} · Buổi{" "}
                      {session.session_number}
                    </div>
                  ))}
                  {dateSessions.length > 3 && (
                    <p className="text-muted-foreground px-1 text-xs">
                      +{dateSessions.length - 3} buổi khác
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SessionRow({
  classId,
  mode,
  session,
  lastSessionNumber,
}: {
  classId?: string;
  mode: SessionCalendarMode;
  session: SessionCalendarRecord;
  lastSessionNumber: number;
}) {
  return (
    <li className="flex items-center gap-3 px-5 py-3">
      <span className="bg-muted flex size-8 shrink-0 items-center justify-center rounded text-xs font-semibold">
        {session.session_number}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium">
            {formatDateTime(session.starts_at)}
          </p>
          <StatusBadge
            label={SESSION_STATUS_LABELS[session.status]}
            tone={SESSION_STATUS_TONE[session.status]}
          />
        </div>
        <p className="text-muted-foreground truncate text-xs">
          {sessionTitle(session)}
        </p>
      </div>

      <SessionTrailing
        classId={classId}
        mode={mode}
        session={session}
        lastSessionNumber={lastSessionNumber}
        showTeacherLabel
      />
    </li>
  );
}

function sessionTitle(session: SessionCalendarRecord) {
  return (
    session.lesson?.title ??
    session.topic ??
    session.lesson_log ??
    "Chưa gắn bài học"
  );
}

function SessionTrailing({
  classId,
  mode,
  session,
  lastSessionNumber,
  showTeacherLabel = false,
}: {
  classId?: string;
  mode: SessionCalendarMode;
  session: SessionCalendarRecord;
  lastSessionNumber: number;
  showTeacherLabel?: boolean;
}) {
  if (mode === "admin" && classId) {
    return (
      <SessionActions
        classId={classId}
        session={session}
        lastSessionNumber={lastSessionNumber}
      />
    );
  }

  if (mode === "teacher") {
    return (
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {classId && session.status === "scheduled" && (
          <RescheduleSessionDialog
            classId={classId}
            session={session}
            affectedCount={Math.max(1, lastSessionNumber - session.session_number + 1)}
          />
        )}
        <Button
          asChild
          size="sm"
          variant="outline"
          className={cn(!showTeacherLabel && "min-h-11 min-w-11 p-0")}
        >
          <Link href={`/teacher/sessions/${session.id}`}>
            <BookOpenCheck className="size-4" aria-hidden />
            <span className={cn(!showTeacherLabel && "sr-only")}>Nhật ký</span>
          </Link>
        </Button>
      </div>
    );
  }

  if (mode === "student" && session.myAttendance) {
    return (
      <StatusBadge
        label={ATTENDANCE_STATUS_LABELS[session.myAttendance.status]}
        tone={ATTENDANCE_STATUS_TONE[session.myAttendance.status]}
      />
    );
  }

  return null;
}

function SessionActions({
  classId,
  session,
  lastSessionNumber,
}: {
  classId: string;
  session: SessionCalendarRecord;
  lastSessionNumber: number;
}) {
  // Buổi đã dạy: không cho xóa ở UI, và DB cũng chặn (migration 22). Ẩn nút chỉ
  // là lịch sự — chốt chặn thật nằm ở trigger.
  const canDelete = session.status === "scheduled";
  const canCancel = session.status === "scheduled";
  const canReschedule = session.status === "scheduled";

  return (
    <div className="flex shrink-0 items-center gap-2">
      {canReschedule && (
        <RescheduleSessionDialog
          classId={classId}
          session={session}
          affectedCount={Math.max(
            1,
            lastSessionNumber - session.session_number + 1,
          )}
        />
      )}

      {(canCancel || canDelete) && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Thao tác khác cho buổi ${session.session_number}`}
            >
              <MoreHorizontal className="size-4" aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            {canCancel && (
              <SessionMenuAction
                action={cancelSessionAction}
                id={session.id}
                classId={classId}
                icon={<XCircle className="size-4" aria-hidden />}
                label="Hủy buổi, không xếp học bù"
                confirmLabel="Hủy buổi"
                confirmMessage={`Hủy Buổi ${session.session_number} mà không xếp học bù? Buổi vẫn được giữ trong lịch sử.`}
              />
            )}
            {canCancel && canDelete && <DropdownMenuSeparator />}
            {canDelete && (
              <SessionMenuAction
                action={deleteSessionAction}
                id={session.id}
                classId={classId}
                icon={<Trash2 className="size-4" aria-hidden />}
                label="Xóa buổi sinh nhầm"
                confirmLabel="Xóa buổi sinh nhầm"
                confirmMessage={`Xóa hẳn Buổi ${session.session_number}? Chỉ dùng khi buổi được sinh nhầm, không dùng cho nghỉ học hoặc học bù.`}
                destructive
              />
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

function SessionMenuAction({
  action,
  id,
  classId,
  icon,
  label,
  confirmLabel,
  confirmMessage,
  destructive = false,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  id: string;
  classId: string;
  icon: React.ReactNode;
  label: string;
  confirmLabel: string;
  confirmMessage: string;
  destructive?: boolean;
}) {
  const { formAction } = useFormAction(action, { toastError: true });
  const confirmAction = useConfirmSubmit({
    title: "Xác nhận thao tác",
    description: confirmMessage,
    confirmLabel,
    variant: "destructive",
  });

  return (
    <form action={formAction} onSubmit={confirmAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="class_id" value={classId} />
      <DropdownMenuItem
        asChild
        variant={destructive ? "destructive" : "default"}
      >
        <button type="submit" className="w-full cursor-pointer">
          {icon}
          {label}
        </button>
      </DropdownMenuItem>
    </form>
  );
}

function RescheduleSessionDialog({
  classId,
  session,
  affectedCount,
}: {
  classId: string;
  session: SessionCalendarRecord;
  affectedCount: number;
}) {
  const [open, setOpen] = useState(false);
  const [requestId, setRequestId] = useState("");
  const { state, formAction } = useFormAction(
    rescheduleSessionWithMakeupAction,
    { onSuccess: () => setOpen(false) },
  );
  const fe = state.fieldErrors ?? {};

  const handleOpenChange = (next: boolean) => {
    if (next) setRequestId(crypto.randomUUID());
    setOpen(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Nghỉ học và xếp lịch bù cho buổi ${session.session_number}`}
        >
          <CalendarClock className="size-4" aria-hidden />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Nghỉ học / xếp lịch bù · Buổi {session.session_number}
          </DialogTitle>
          <DialogDescription>
            Ngày nghỉ hiện tại: {formatDateTime(session.starts_at)}. Hệ thống sẽ
            bỏ ngày này và dời lịch từ Buổi {session.session_number} đến cuối
            khóa.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="class_id" value={classId} />
          <input type="hidden" name="session_id" value={session.id} />
          <input type="hidden" name="request_id" value={requestId} />

          {state.error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" aria-hidden />
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}

          <Alert>
            <CalendarClock className="size-4" aria-hidden />
            <AlertDescription>
              <strong>Tổng số buổi vẫn giữ nguyên.</strong> {affectedCount} buổi
              từ Buổi {session.session_number} đến Buổi{" "}
              {lastLabel(session, affectedCount)}
              sẽ được gán lại ngày; ID, bài học và điểm danh không đổi.
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label htmlFor={`makeup-start-${session.id}`}>
              Bắt đầu buổi bù *
            </Label>
            <DateTimePicker
              id={`makeup-start-${session.id}`}
              name="new_starts_at"
              placeholder="Chọn ngày giờ"
            />
            <FieldError message={fe["new_starts_at"]} />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`makeup-end-${session.id}`}>
              Kết thúc buổi bù *
            </Label>
            <DateTimePicker
              id={`makeup-end-${session.id}`}
              name="new_ends_at"
              placeholder="Chọn ngày giờ"
            />
            <FieldError message={fe["new_ends_at"]} />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`makeup-reason-${session.id}`}>Lý do nghỉ *</Label>
            <Textarea
              id={`makeup-reason-${session.id}`}
              name="reason"
              rows={3}
              maxLength={500}
              placeholder="Ví dụ: Nghỉ theo thông báo của đơn vị"
            />
            <FieldError message={fe["reason"]} />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Đóng
            </Button>
            <SubmitButton>Xác nhận đổi lịch</SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function lastLabel(session: SessionCalendarRecord, affectedCount: number) {
  return session.session_number + affectedCount - 1;
}

export function GenerateButton({
  classId,
  disabled,
}: {
  classId: string;
  disabled: boolean;
}) {
  const { formAction } = useFormAction(generateSessionsAction, {
    toastError: true,
  });

  return (
    <form action={formAction}>
      <input type="hidden" name="class_id" value={classId} />
      <SubmitButton disabled={disabled}>
        <Wand2 className="size-4" aria-hidden />
        Sinh buổi học
      </SubmitButton>
      {disabled && (
        <p className="text-muted-foreground mt-2 text-xs">
          Lớp chưa có lịch lặp — không có khuôn nào để sinh. Thêm lịch lặp, hoặc
          thêm buổi thủ công nếu đây là lớp linh hoạt.
        </p>
      )}
    </form>
  );
}

function DeleteAllSessionsButton({ classId }: { classId: string }) {
  const { formAction } = useFormAction(deleteAllSessionsAction, {
    toastError: true,
  });
  const confirmDeleteAll = useConfirmSubmit({
    title: "Xóa tất cả buổi chưa dạy?",
    description:
      "Buổi đã dạy, đã điểm danh, hoặc đã từng xếp lịch bù sẽ được giữ lại. Các buổi chưa dạy sẽ bị xóa.",
    confirmLabel: "Xóa tất cả",
    variant: "destructive",
  });

  return (
    <form action={formAction} onSubmit={confirmDeleteAll}>
      <input type="hidden" name="class_id" value={classId} />
      <Button type="submit" variant="outline" size="sm">
        <Trash2 className="text-destructive size-4" aria-hidden />
        Xóa tất cả
      </Button>
    </form>
  );
}

export function DeleteScheduleButton({
  id,
  classId,
  label,
}: {
  id: string;
  classId: string;
  label: string;
}) {
  const { formAction } = useFormAction(deleteScheduleAction, {
    toastError: true,
  });
  const confirmDelete = useConfirmSubmit({
    title: `Xóa lịch lặp “${label}”?`,
    description: "Các buổi đã sinh từ lịch này vẫn được giữ nguyên.",
    confirmLabel: "Xóa lịch lặp",
    variant: "destructive",
  });

  return (
    <form action={formAction} onSubmit={confirmDelete}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="class_id" value={classId} />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        aria-label={`Xóa lịch lặp ${label}`}
      >
        <Trash2 className="text-destructive size-4" aria-hidden />
      </Button>
    </form>
  );
}

export function ScheduleDialog({
  classId,
  schedule,
}: {
  classId: string;
  schedule?: Schedule;
}) {
  const [open, setOpen] = useState(false);
  const fieldPrefix = useId();
  const { state, formAction } = useFormAction(schedule ? updateScheduleAction : createScheduleAction, {
    onSuccess: () => setOpen(false),
  });

  const fe = state.fieldErrors ?? {};

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="min-h-11">
          {schedule ? <Pencil className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
          {schedule ? "Sửa" : "Thêm lịch lặp"}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{schedule ? "Sửa lịch lặp" : "Thêm lịch lặp"}</DialogTitle>
          <DialogDescription>
            Sửa khuôn thứ và giờ học. Các buổi đã tạo không tự đổi ngày giờ; hãy dùng nút đổi lịch ở từng buổi cần dời.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="class_id" value={classId} />
          {schedule && <input type="hidden" name="id" value={schedule.id} />}

          {state.error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" aria-hidden />
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor={`${fieldPrefix}-weekday`}>Thứ *</Label>
            <Select name="weekday" defaultValue={String(schedule?.weekday ?? 2)}>
              <SelectTrigger id={`${fieldPrefix}-weekday`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WEEKDAYS.map((w) => (
                  <SelectItem key={w.value} value={String(w.value)}>
                    {w.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={fe["weekday"]} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor={`${fieldPrefix}-start_time`}>Giờ bắt đầu *</Label>
              <Input
                id={`${fieldPrefix}-start_time`}
                name="start_time"
                type="time"
                required
                defaultValue={schedule?.start_time.slice(0, 5) ?? "18:00"}
              />
              <FieldError message={fe["start_time"]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${fieldPrefix}-end_time`}>Giờ kết thúc *</Label>
              <Input
                id={`${fieldPrefix}-end_time`}
                name="end_time"
                type="time"
                required
                defaultValue={schedule?.end_time.slice(0, 5) ?? "20:00"}
              />
              <FieldError message={fe["end_time"]} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor={`${fieldPrefix}-effective_from`}>Áp dụng từ</Label>
              <DatePicker
                id={`${fieldPrefix}-effective_from`}
                name="effective_from"
                placeholder="Chọn ngày"
                defaultValue={schedule?.effective_from ?? undefined}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${fieldPrefix}-effective_to`}>Áp dụng đến</Label>
              <DatePicker
                id={`${fieldPrefix}-effective_to`}
                name="effective_to"
                placeholder="Chọn ngày"
                defaultValue={schedule?.effective_to ?? undefined}
              />
              <FieldError message={fe["effective_to"]} />
            </div>
          </div>
          <p className="text-muted-foreground text-xs">
            Để trống nếu lịch áp dụng suốt khóa. Dùng khi lớp đổi khung giờ giữa
            chừng.
          </p>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Hủy
            </Button>
            <SubmitButton>{schedule ? "Lưu lịch lặp" : "Thêm lịch"}</SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ManualSessionDialog({
  classId,
  lessons,
}: {
  classId: string;
  lessons: LessonOption[];
}) {
  const [open, setOpen] = useState(false);
  const { state, formAction } = useFormAction(createManualSessionAction, {
    onSuccess: () => setOpen(false),
  });

  const fe = state.fieldErrors ?? {};

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <CalendarPlus className="size-4" aria-hidden />
          Thêm buổi
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm buổi học</DialogTitle>
          <DialogDescription>
            Chỉ dùng cho lớp linh hoạt không có lịch lặp. Với nghỉ học hoặc học
            bù, dùng nút “Nghỉ học / xếp lịch bù” trên buổi cần nghỉ. Nhập giờ
            Việt Nam.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="class_id" value={classId} />

          {state.error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" aria-hidden />
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="starts_at">Bắt đầu *</Label>
            <DateTimePicker
              id="starts_at"
              name="starts_at"
              placeholder="Chọn ngày giờ"
            />
            <FieldError message={fe["starts_at"]} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ends_at">Kết thúc *</Label>
            <DateTimePicker
              id="ends_at"
              name="ends_at"
              placeholder="Chọn ngày giờ"
            />
            <FieldError message={fe["ends_at"]} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lesson_id">Bài học</Label>
            <Select name="lesson_id" defaultValue="none">
              <SelectTrigger id="lesson_id" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Chưa gắn bài học</SelectItem>
                {lessons.map((l) => (
                  <SelectItem key={l.id} value={l.id}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="topic">Nội dung dự kiến</Label>
            <Textarea id="topic" name="topic" rows={2} />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Hủy
            </Button>
            <SubmitButton>Thêm buổi</SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
