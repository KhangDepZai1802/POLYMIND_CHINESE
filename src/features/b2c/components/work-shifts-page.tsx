import Link from "next/link";
import { notFound } from "next/navigation";
import { formatInTimeZone } from "date-fns-tz";
import {
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  ChartNoAxesColumnIncreasing,
  ChevronRight,
  Clock,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireManager, requireTeaching } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatTime, todayISO } from "@/lib/dates";
import {
  readWorkShifts,
  signWorkShiftPhotos,
  summarizeShiftAttendance,
  type WorkShift,
} from "../server/work-shift-queries";
import { getMyB2CPermissionsAction } from "../server/permission-actions";
import { permissionRpc } from "../server/permission-rpc";
import { TeachingCheckpoint } from "./teaching-checkpoint";
import { TeachingPhotoPreview } from "./teaching-photo-preview";
import { AdminWorkShiftDialog } from "./admin-work-shift-dialog";
import {
  WorkShiftRegistration,
  CancelWorkShift,
  PriceWorkShift,
} from "./work-shift-registration";

const zone = "Asia/Ho_Chi_Minh";
const localDay = (value: string) => formatInTimeZone(value, zone, "yyyy-MM-dd");
const displayDay = (value: string) =>
  formatInTimeZone(value, zone, "dd/MM/yyyy");
const number = (value: number) =>
  Number(value).toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const weekdays = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

function shiftName(startsAt: string, endsAt: string) {
  const range = `${formatTime(startsAt)}-${formatTime(endsAt)}`;
  if (range === "08:00-12:00") return "Ca sáng";
  if (range === "14:00-18:00") return "Ca chiều";
  return "Ca làm";
}

function ShiftCheckpointStatus({
  label,
  time,
}: {
  label: string;
  time: string | null;
}) {
  return (
    <div
      className={`min-w-0 rounded-xl px-2 py-2 text-center text-xs ${time ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" : "bg-muted text-muted-foreground"}`}
    >
      <p className="font-medium">{label}</p>
      <p className="mt-0.5 font-semibold">
        {time ? formatTime(time) : "Chưa thực hiện"}
      </p>
    </div>
  );
}
async function serverNow() {
  return Date.now();
}

function AdminShiftActions({
  row,
  allowed,
}: {
  row: WorkShift;
  allowed: boolean;
}) {
  return (
    <div className="space-y-2">
      {row.hourly_rate == null && <PriceWorkShift id={row.id} />}
      {allowed && (
        <div className="flex flex-wrap gap-2">
          {(["edit", "delete"] as const).map((mode) => (
            <AdminWorkShiftDialog
              key={mode}
              mode={mode}
              shift={{
                id: row.id,
                teacherId: row.teacher_id,
                date: localDay(row.starts_at),
                start: formatTime(row.starts_at),
                end: formatTime(row.ends_at),
                checkedIn: Boolean(row.check_in_at),
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export async function WorkShiftsPage({
  params,
  mine,
  delegated = false,
}: {
  params: Record<string, string | string[] | undefined>;
  mine: boolean;
  delegated?: boolean;
}) {
  const actor = mine || delegated ? await requireTeaching() : await requireManager();
  if (delegated && !(await permissionRpc<boolean>("can_manage_b2c_work_shifts").catch(() => false))) {
    notFound();
  }
  const canManageShifts = !mine && (delegated || actor.role === "super_admin");
  const listView = !mine && params.layout === "list";
  const permissions = mine ? await getMyB2CPermissionsAction() : null;
  const canCheck = !mine || Boolean(permissions?.includes("check_teaching"));
  const canPay = !mine || Boolean(permissions?.includes("view_pay"));
  if (mine && !canCheck && !canPay)
    return (
      <>
        <PageHeader title="Chấm công" />
        <p>Bạn chưa được cấp quyền chấm công B2C.</p>
      </>
    );
  const month =
    typeof params.month === "string" &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)
      ? params.month
      : todayISO().slice(0, 7);
  const today = todayISO();
  const currentMonth = today.slice(0, 7);
  const [result, currentMonthResult, teacherResult] = await Promise.all([
    readWorkShifts(month, mine),
    mine && canCheck && month !== currentMonth
      ? readWorkShifts(currentMonth, true)
      : null,
    delegated
      ? permissionRpc<{ id: string; full_name: string }[]>("list_b2c_work_shift_teachers").then((data) => ({ data, error: null }))
      : canManageShifts
      ? createClient().then((client) =>
          client.from("b2c_teachers").select("id,full_name").order("full_name"),
        )
      : null,
  ]);
  if (teacherResult?.error)
    throw Error("Không tải được danh sách giáo viên B2C.");
  const teachers = teacherResult?.data ?? [];
  const selectedTeacherId =
    !mine && typeof params.teacher === "string" ? params.teacher : undefined;
  const selectedTeacherName =
    result.summary.find((item) => item.teacher_id === selectedTeacherId)
      ?.teacher_name ??
    teachers.find((teacher) => teacher.id === selectedTeacherId)?.full_name;
  const detailRows = mine
    ? result.rows
    : result.rows.filter((row) => row.teacher_id === selectedTeacherId);
  const todayRows = (currentMonthResult ?? result).rows.filter(
    (row) => localDay(row.starts_at) === today,
  );
  const urls = await signWorkShiftPhotos(
    listView ? [] : currentMonthResult ? [...detailRows, ...todayRows] : detailRows,
  );
  const totalHours = result.summary.reduce(
    (sum, item) => sum + Number(item.hours),
    0,
  );
  const totalSalary = result.summary.reduce(
    (sum, item) => sum + Number(item.salary ?? 0),
    0,
  );
  const totalCompleted = result.summary.reduce(
    (sum, item) => sum + Number(item.completed),
    0,
  );
  const pendingPrice = result.rows.filter(
    (row) => row.check_out_at && row.hourly_rate == null,
  ).length;
  const base = mine ? "/teacher/b2c-teaching" : delegated ? "/teacher/b2c-work-shifts" : "/admin/b2c/teaching";
  const monthHref = `${base}?month=${month}${listView ? "&layout=list" : ""}`;
  const now = await serverNow();
  const attendance = mine ? null : summarizeShiftAttendance(result.rows, now);
  const monthlySummary = (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {[
        ["Ca đã đăng ký", result.rows.length],
        ["Ca đã hoàn tất", totalCompleted],
        ["Giờ thực tế", `${number(totalHours)} giờ`],
        ...(canPay ? [["Tiền công", formatCurrency(totalSalary)]] : []),
      ].map(([label, value]) => (
        <div key={String(label)} className="bg-card rounded-xl border p-4">
          <p className="text-muted-foreground text-sm">{label}</p>
          <p className="mt-1 text-xl font-semibold">{value}</p>
        </div>
      ))}
    </div>
  );
  return (
    <div
      className={`min-w-0 space-y-5 ${mine ? "mx-auto w-full max-w-4xl pb-6" : ""}`}
    >
      {mine ? (
        <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-100 to-sky-50 p-4 sm:p-6 dark:from-blue-950 dark:to-sky-950">
          <h1 className="pr-16 text-2xl font-bold tracking-tight sm:text-4xl">
            Chấm công ca làm
          </h1>
          <p className="text-muted-foreground mt-1 pr-16 text-sm sm:pr-28 sm:text-base">
            Đăng ký ca, chụp ảnh và ghi nhận thời gian check-in/check-out.
          </p>
          <div
            aria-hidden="true"
            className="absolute top-5 right-4 rotate-6 text-blue-500 sm:right-8"
          >
            <CalendarCheck className="size-14 rounded-xl bg-white/85 p-2 shadow-sm sm:size-20 dark:bg-blue-900" />
            <Clock className="absolute -right-2 -bottom-2 size-7 rounded-full bg-white p-0.5 ring-2 ring-blue-200 sm:size-9 dark:bg-blue-950 dark:ring-blue-800" />
          </div>
          <nav
            className="relative mt-4 grid max-w-md grid-cols-2 gap-2"
            aria-label="Chế độ xem chấm công B2C"
          >
            <Link
              href={`${base}?month=${month}`}
              aria-current="page"
              className="bg-primary text-primary-foreground flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-center text-sm font-semibold"
            >
              <CalendarPlus aria-hidden="true" className="size-4 shrink-0" />{" "}
              Đăng ký ca
            </Link>
            <Link
              href={`${base}?month=${month}&view=legacy`}
              className="bg-card hover:bg-muted flex min-h-11 items-center justify-center gap-2 rounded-xl border px-2 text-center text-sm font-semibold"
            >
              <ChartNoAxesColumnIncreasing
                aria-hidden="true"
                className="size-4 shrink-0"
              />{" "}
              Công của tôi
            </Link>
          </nav>
        </header>
      ) : (
        <PageHeader
          title="Ca làm & Chấm công B2C"
          description="Ca giáo viên tự đăng ký có hiệu lực ngay. Giờ công tính từ check-in đến check-out."
        />
      )}
      <form
        method="get"
        className={
          mine
            ? "grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:max-w-md"
            : "flex flex-wrap items-center gap-2"
        }
      >
        {selectedTeacherName && (
          <input type="hidden" name="teacher" value={selectedTeacherId} />
        )}
        {listView && <input type="hidden" name="layout" value="list" />}
        <Input
          type="month"
          data-teaching-picker={mine ? "" : undefined}
          name="month"
          aria-label="Tháng chấm công"
          defaultValue={month}
          className={
            mine ? "bg-card h-10 rounded-xl px-2.5 py-0" : "w-auto min-w-44"
          }
        />
        <Button
          type="submit"
          variant="outline"
          className={
            mine
              ? "h-10 shrink-0 gap-1.5 rounded-xl px-2.5 text-xs sm:px-3 sm:text-sm"
              : undefined
          }
        >
          {mine && (
            <CalendarDays
              aria-hidden="true"
              className="hidden size-4 sm:block"
            />
          )}
          Xem tháng
        </Button>
      </form>
      {!mine && monthlySummary}
      {canPay && pendingPrice > 0 && (
        <p className="text-sm text-amber-700 dark:text-amber-300">
          {pendingPrice} ca đã hoàn tất chưa có đơn giá; tổng tiền công chưa gồm
          các ca này.
        </p>
      )}
      {mine && canCheck && <WorkShiftRegistration initialDate={today} />}
      {mine && canCheck && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <CalendarDays aria-hidden="true" className="size-5 text-blue-600" />{" "}
            Ca hôm nay
          </h2>
          {todayRows.length ? (
            <div className="grid gap-3">
              {todayRows.map((row) => {
                const photo = row.check_in_photo
                  ? urls.get(row.check_in_photo)
                  : undefined;
                return (
                  <div
                    key={row.id}
                    className="bg-card min-w-0 space-y-3 rounded-2xl border border-blue-100 p-4 shadow-sm dark:border-blue-900"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="flex items-center gap-2 text-lg font-bold">
                          <Clock
                            aria-hidden="true"
                            className="size-4 text-blue-600"
                          />
                          {formatTime(row.starts_at)}–{formatTime(row.ends_at)}
                        </p>
                        <p className="text-muted-foreground text-sm">
                          {shiftName(row.starts_at, row.ends_at)}
                        </p>
                      </div>
                      <p
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${row.check_in_at ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" : "bg-muted text-muted-foreground"}`}
                      >
                        {row.check_out_at
                          ? "Đã hoàn tất"
                          : row.check_in_at
                            ? "Đang trong ca"
                            : "Chưa check-in"}
                      </p>
                      {!row.check_in_at &&
                        new Date(row.starts_at).getTime() > now && (
                          <CancelWorkShift id={row.id} />
                        )}
                    </div>
                    <div
                      className={`grid items-center gap-3 ${photo ? "grid-cols-[minmax(0,1fr)_auto]" : ""}`}
                    >
                      <div className="grid min-w-0 grid-cols-2 gap-2">
                        <ShiftCheckpointStatus
                          label="Check-in"
                          time={row.check_in_at}
                        />
                        <ShiftCheckpointStatus
                          label="Check-out"
                          time={row.check_out_at}
                        />
                      </div>
                      {photo && (
                        <div className="w-20 sm:w-32">
                          <TeachingPhotoPreview
                            url={photo}
                            label={`Ảnh check-in lúc ${formatTime(row.check_in_at)}`}
                          />
                        </div>
                      )}
                    </div>
                    {row.check_out_at ? (
                      <p>{number(Number(row.work_hours))} giờ thực tế</p>
                    ) : row.check_in_at ? (
                      <TeachingCheckpoint id={row.id} kind="out" shift />
                    ) : new Date(row.starts_at).getTime() - 15 * 60000 <= now &&
                      new Date(row.ends_at).getTime() > now ? (
                      <TeachingCheckpoint id={row.id} kind="in" shift />
                    ) : (
                      <p className="text-muted-foreground text-sm">
                        Check-in mở từ 15 phút trước giờ bắt đầu đến trước khi
                        ca kết thúc.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-muted-foreground bg-card rounded-xl border p-5">
              Hôm nay chưa có ca. Bạn có thể đăng ký ngay ở trên.
            </p>
          )}
        </section>
      )}
      {!mine && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="shift-summary" className="text-lg font-semibold">
              Tổng hợp theo giáo viên
            </h2>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <a href={`/api/export/b2c-work-shifts?month=${month}`}>
                  Xuất Excel
                </a>
              </Button>
              {canManageShifts && teachers.length > 0 && (
                <AdminWorkShiftDialog
                  mode="add"
                  teachers={teachers}
                  teacherId={
                    selectedTeacherName ? selectedTeacherId : undefined
                  }
                  date={month === currentMonth ? today : month + "-01"}
                />
              )}
            </div>
          </div>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-muted">
                <tr>
                  {[
                    "Giáo viên",
                    "Số ca",
                    "Hoàn tất",
                    "Giờ thực tế",
                    "Ngày có công",
                    "Đi trễ",
                    "Thiếu check-in",
                    "Thiếu check-out",
                    "Tiền công",
                    "Ca làm",
                  ].map((label) => (
                    <th key={label} className="px-4 py-3">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.summary.map((item) => (
                  <tr key={item.teacher_id} className="border-t">
                    <td className="px-4 py-3 font-medium">
                      {item.teacher_name}
                    </td>
                    <td className="px-4 py-3">{item.shifts}</td>
                    <td className="px-4 py-3">{item.completed}</td>
                    <td className="px-4 py-3">
                      {number(Number(item.hours))} giờ
                    </td>
                    <td className="px-4 py-3">
                      {attendance?.get(item.teacher_id)?.days.size ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      {attendance?.get(item.teacher_id)?.late ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      {attendance?.get(item.teacher_id)?.missedIn ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      {attendance?.get(item.teacher_id)?.missedOut ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      {formatCurrency(Number(item.salary ?? 0))}
                    </td>
                    <td className="px-4 py-3">
                      <Button asChild variant="outline" size="sm">
                        <Link
                          href={
                            item.teacher_id === selectedTeacherId
                              ? `${monthHref}#shift-summary`
                              : `${monthHref}&teacher=${item.teacher_id}#shift-details`
                          }
                          aria-label={`${item.teacher_id === selectedTeacherId ? "Đóng chi tiết" : "Chi tiết"} ${item.teacher_name}`}
                        >
                          {item.teacher_id === selectedTeacherId
                            ? "Đóng"
                            : "Chi tiết"}
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!result.summary.length && (
              <p className="text-muted-foreground p-5">
                Tháng này chưa có ca đăng ký.
              </p>
            )}
          </div>
        </section>
      )}
      {(mine || selectedTeacherName) && (
        <section
          id={mine ? undefined : "shift-details"}
          className="scroll-mt-20 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              {mine && (
                <CalendarDays
                  aria-hidden="true"
                  className="size-5 text-blue-600"
                />
              )}
              {mine
                ? "Lịch ca đã đăng ký"
                : `Chi tiết ca làm · ${selectedTeacherName}`}
            </h2>
            {!mine && (
              <nav className="flex gap-2" aria-label="Cách hiển thị ca làm">
                {(["cards", "list"] as const).map((layout) => (
                  <Button
                    key={layout}
                    asChild
                    variant={
                      listView === (layout === "list") ? "default" : "outline"
                    }
                    size="sm"
                  >
                    <Link
                      href={`${base}?month=${month}&teacher=${selectedTeacherId}&layout=${layout}#shift-details`}
                      aria-current={
                        listView === (layout === "list") ? "page" : undefined
                      }
                    >
                      {layout === "cards" ? "Dạng thẻ" : "Danh sách"}
                    </Link>
                  </Button>
                ))}
              </nav>
            )}
          </div>
          {listView && detailRows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-muted">
                  <tr>
                    {[
                      "Ngày",
                      "Ca làm",
                      "Check-in",
                      "Check-out",
                      "Giờ thực tế",
                      "Tiền công",
                      "Thao tác",
                    ].map((label) => (
                      <th key={label} scope="col" className="px-3 py-2">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {detailRows.map((row) => (
                    <tr key={row.id} className="border-t align-top">
                      <td className="px-3 py-2 whitespace-nowrap">
                        {displayDay(row.starts_at)}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        {formatTime(row.starts_at)}–{formatTime(row.ends_at)}
                      </td>
                      <td className="px-3 py-2">
                        {formatTime(row.check_in_at)}
                      </td>
                      <td className="px-3 py-2">
                        {formatTime(row.check_out_at)}
                      </td>
                      <td className="px-3 py-2">
                        {number(row.work_hours)} giờ
                        {row.manual_checkpoints && (
                          <p className="text-muted-foreground text-xs">
                            Admin bổ sung
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {row.hourly_rate == null
                          ? "—"
                          : formatCurrency(Number(row.salary ?? 0))}
                      </td>
                      <td className="px-3 py-2">
                        <AdminShiftActions
                          row={row}
                          allowed={canManageShifts}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!listView && (
            <div
              className={
                mine
                  ? "bg-card overflow-hidden rounded-2xl border shadow-sm"
                  : "grid gap-3 md:grid-cols-2 xl:grid-cols-3"
              }
            >
              {detailRows.map((row) => {
                const Container = mine ? "details" : "article";
                return (
                  <Container
                    key={row.id}
                    className={
                      mine
                        ? "group min-w-0 border-b last:border-b-0"
                        : "bg-card min-w-0 rounded-xl border p-4"
                    }
                  >
                    {mine && (
                      <summary className="grid cursor-pointer list-none grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-3 py-3 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,8rem)_minmax(0,8rem)_auto] [&::-webkit-details-marker]:hidden">
                        <span className="rounded-xl bg-blue-50 px-2.5 py-2 text-center text-xs leading-tight font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                          <span className="block">
                            {
                              weekdays[
                                new Date(
                                  localDay(row.starts_at) + "T00:00:00Z",
                                ).getUTCDay()
                              ]
                            }
                          </span>
                          {displayDay(row.starts_at).slice(0, 5)}
                        </span>
                        <span className="min-w-0 text-sm font-semibold">
                          {formatTime(row.starts_at)} –{" "}
                          {formatTime(row.ends_at)}
                          <span className="text-muted-foreground block text-xs font-normal">
                            {shiftName(row.starts_at, row.ends_at)}
                          </span>
                        </span>
                        <div className="col-span-2 col-start-1 row-start-2 grid grid-cols-2 gap-2 sm:col-span-2 sm:col-start-3 sm:row-start-1">
                          <ShiftCheckpointStatus
                            label="Check-in"
                            time={row.check_in_at}
                          />
                          <ShiftCheckpointStatus
                            label="Check-out"
                            time={row.check_out_at}
                          />
                        </div>
                        <ChevronRight
                          aria-hidden="true"
                          className="text-muted-foreground col-start-3 row-start-1 size-4 group-open:rotate-90 sm:col-start-5"
                        />
                      </summary>
                    )}
                    <div className={`space-y-2 ${mine ? "border-t p-3" : ""}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold">
                            {displayDay(row.starts_at)} ·{" "}
                            {formatTime(row.starts_at)}–
                            {formatTime(row.ends_at)}
                          </p>
                          {!mine && (
                            <p className="text-muted-foreground text-sm">
                              {row.teacher_name}
                            </p>
                          )}
                        </div>
                        {mine &&
                          canCheck &&
                          !row.check_in_at &&
                          new Date(row.starts_at).getTime() > now && (
                            <CancelWorkShift id={row.id} />
                          )}
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <p className="text-muted-foreground">Vào</p>
                          <p>
                            {row.check_in_at
                              ? formatTime(row.check_in_at)
                              : "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Ra</p>
                          <p>
                            {row.check_out_at
                              ? formatTime(row.check_out_at)
                              : "—"}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm">
                        {row.check_out_at
                          ? `${number(Number(row.work_hours))} giờ thực tế`
                          : row.check_in_at
                            ? "Đang trong ca"
                            : "Chưa chấm công"}
                        {canPay && row.check_out_at
                          ? ` · ${row.hourly_rate == null ? "Chưa có đơn giá" : formatCurrency(Number(row.salary ?? 0))}`
                          : ""}
                        {row.manual_checkpoints && " · Admin bổ sung"}
                      </p>
                      {!mine && (
                        <AdminShiftActions
                          row={row}
                          allowed={canManageShifts}
                        />
                      )}
                      <div className="flex flex-wrap gap-2">
                        {(["in", "out"] as const).map((kind) => {
                          const path =
                            kind === "in"
                              ? row.check_in_photo
                              : row.check_out_photo;
                          const url = path ? urls.get(path) : undefined;
                          const lat =
                            kind === "in"
                              ? row.check_in_latitude
                              : row.check_out_latitude;
                          const lng =
                            kind === "in"
                              ? row.check_in_longitude
                              : row.check_out_longitude;
                          return (
                            <div key={kind} className="space-y-1">
                              {url && (
                                <TeachingPhotoPreview
                                  url={url}
                                  label={`Ảnh ${kind === "in" ? "check-in" : "check-out"} · ${row.teacher_name}`}
                                />
                              )}
                              {lat != null && lng != null && (
                                <a
                                  className="text-primary block text-xs underline"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  href={`https://www.google.com/maps?q=${lat},${lng}`}
                                >
                                  GPS {Number(lat).toFixed(5)},{" "}
                                  {Number(lng).toFixed(5)}
                                </a>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </Container>
                );
              })}
            </div>
          )}
          {!detailRows.length && (
            <p className="text-muted-foreground rounded-xl border p-5">
              Chưa có ca trong tháng này.
            </p>
          )}
          {mine && result.rows.length > 0 && (
            <details className="bg-card rounded-xl border p-3">
              <summary className="cursor-pointer text-sm font-semibold">
                Tổng công tháng
              </summary>
              <div className="mt-3">{monthlySummary}</div>
            </details>
          )}
        </section>
      )}
    </div>
  );
}
