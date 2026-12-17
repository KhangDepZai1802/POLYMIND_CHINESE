import Link from "next/link";
import Image from "next/image";
import { CalendarCheck, CalendarDays, Clock } from "lucide-react";
import { formatInTimeZone } from "date-fns-tz";
import { PageHeader } from "@/components/shared/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate, formatTime, todayISO } from "@/lib/dates";
import { requireManager, requireTeaching } from "@/lib/auth/session";
import type { TeachingPage, TeachingRow } from "@/features/b2c/teaching-schema";
import { TeachingCheckpoint } from "@/features/b2c/components/teaching-checkpoint";
import { getMyB2CPermissionsAction } from "../server/permission-actions";
import { permissionRpc } from "../server/permission-rpc";
import { readWorkShifts, signWorkShiftPhotos } from "../server/work-shift-queries";
import { TeachingSetup } from "./teaching-setup";
import { CheckinWindow } from "./checkin-window";
import { TeachingPhotoPreview } from "./teaching-photo-preview";
import { DeleteTeachingSession } from "./delete-teaching-session";
import { TeachingMonthCalendar } from "./teaching-month-calendar";
import { TeachingAdminSummary } from "./teaching-admin-summary";
export async function B2CTeachingPage({
  params,
  mine,
}: {
  params: Record<string, string | string[] | undefined>;
  mine: boolean;
}) {
  const actor = mine ? await requireTeaching() : await requireManager();
  const canDelete = !mine && actor.role === "super_admin";
  const permissions = mine ? await getMyB2CPermissionsAction() : null;
  const canPay = !permissions || permissions.includes("view_pay");
  const hasCheckPermission = !permissions || permissions.includes("check_teaching");
  const personalHistory = mine && params.view === "legacy";
  const canCheck = hasCheckPermission && !personalHistory;
  if (mine && !canPay && !hasCheckPermission)
    return (
      <>
        <PageHeader title="Chấm công" />
        <p>
          Bạn chưa được cấp quyền chấm công hoặc xem tiền công. Liên hệ quản lý
          để được phân quyền.
        </p>
      </>
    );
  const month =
    typeof params.month === "string" &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)
      ? params.month
      : todayISO().slice(0, 7);
  const n = typeof params.page === "string" ? Number(params.page) : 0;
  const page = Number.isSafeInteger(n) && n >= 0 && n <= 1000000 ? n : 0;
  const client = await createClient();
  const { data, error } = await client.rpc("get_b2c_teaching_page", {
    p_month: `${month}-01`,
    p_page: page,
    p_mine: mine,
  });
  if (error) throw Error("Không tải được giờ dạy.");
  const result = data as unknown as TeachingPage;
  const summaryView = !mine && params.view === "legacy-summary";
  let monthRows: TeachingRow[] = result.rows;
  if (mine || summaryView) {
    const pages = Math.ceil(result.total / 50);
    const all: TeachingRow[] = [];
    for (let index = 0; index < pages; index += 1) {
      if (index === page) {
        all.push(...result.rows);
      } else {
        const response = await client.rpc("get_b2c_teaching_page", {
          p_month: `${month}-01`,
          p_page: index,
          p_mine: mine,
        });
        if (response.error)
          throw Error("Không tải đủ dữ liệu chấm công trong tháng.");
        all.push(...(response.data as unknown as TeachingPage).rows);
      }
    }
    monthRows = all;
  }
  const meetings =
    mine && canCheck
      ? await permissionRpc<
          {
            id: string;
            class_id?: string;
            source?: "weekly";
            class_name: string;
            starts_at: string;
            ends_at: string;
            teaching_session_id: string | null;
            check_in_at: string | null;
            check_out_at: string | null;
            can_start: boolean;
          }[]
        >("read_b2c_checkin_meetings")
      : [];
  const paths = (personalHistory ? monthRows : result.rows).flatMap((s) =>
    [s.check_in_photo, s.check_out_photo].filter((p): p is string =>
      Boolean(p),
    ),
  );
  const signed = paths.length
    ? await client.storage.from("b2c-check-photos").createSignedUrls(paths, 300)
    : null;
  const urls = new Map(
    (signed?.data ?? [])
      .filter((x) => x.signedUrl)
      .map((x) => [x.path, x.signedUrl]),
  );
  if (personalHistory) {
    const { rows: shifts } = await readWorkShifts(month, true);
    const shiftPhotoUrls = await signWorkShiftPhotos(shifts);
    const calendarRows = [
      ...monthRows,
      ...shifts.map((shift) => ({
        id: `shift:${shift.id}`,
        kind: "shift" as const,
        class_name: "Ca làm",
        starts_at: shift.starts_at,
        ends_at: shift.ends_at,
        check_in_at: shift.check_in_at,
        check_out_at: shift.check_out_at,
        manualCheckpoints: shift.manual_checkpoints,
        check_in_photo: shift.check_in_photo,
        check_out_photo: shift.check_out_photo,
        check_in_latitude: shift.check_in_latitude,
        check_in_longitude: shift.check_in_longitude,
        check_out_latitude: shift.check_out_latitude,
        check_out_longitude: shift.check_out_longitude,
        teaching_hours: shift.work_hours,
        hourly_rate: shift.hourly_rate ?? null,
        salary: shift.salary ?? null,
      })),
    ].sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
    return (
      <div className="mx-auto w-full max-w-4xl min-w-0 space-y-4 pb-6" data-teaching-page>
        <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-100 to-sky-50 p-4 sm:p-6 dark:from-blue-950 dark:to-sky-950">
          <div className="relative z-10 pr-16 sm:pr-28">
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">Chấm công</h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">Ghi nhận thời gian dạy và công ca làm</p>
          </div>
          <div aria-hidden="true" className="absolute top-5 right-4 rotate-6 text-blue-500 sm:top-6 sm:right-8">
            <CalendarCheck className="size-14 rounded-xl bg-white/85 p-2 shadow-sm sm:size-20 dark:bg-blue-900" />
            <Clock className="absolute -right-2 -bottom-2 size-7 rounded-full bg-white p-0.5 ring-2 ring-blue-200 sm:size-9 dark:bg-blue-950 dark:ring-blue-800" />
          </div>
          <nav className="relative z-10 mt-4 grid max-w-sm grid-cols-2 gap-2" aria-label="Chế độ xem chấm công B2C">
            <Link href={`/teacher/b2c-teaching?month=${month}`} className="bg-card hover:bg-muted flex min-h-11 items-center justify-center rounded-xl border px-2 text-center text-sm font-semibold">
              Đăng ký ca
            </Link>
            <Link href={`/teacher/b2c-teaching?month=${month}&view=legacy`} aria-current="page" className="flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-2 text-center text-sm font-semibold text-white">
              Công của tôi
            </Link>
          </nav>
        </header>
        <form method="get" className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:max-w-md">
          <input type="hidden" name="view" value="legacy" />
          <Input key={month} type="month" data-teaching-picker="" name="month" aria-label="Tháng chấm công" defaultValue={month} className="bg-card h-10 rounded-xl px-2.5 py-0" />
          <Button type="submit" variant="outline" className="h-10 shrink-0 gap-1.5 rounded-xl border-blue-300 px-2.5 text-xs text-blue-700 sm:px-3 sm:text-sm dark:text-blue-300">
            <CalendarDays aria-hidden="true" className="hidden size-4 sm:block" />
            Xem tháng
          </Button>
        </form>
        <TeachingMonthCalendar
          key={month}
          month={month}
          rows={calendarRows}
          canPay={canPay}
          today={todayISO()}
          photoUrls={Object.fromEntries(urls)}
          shiftPhotoUrls={Object.fromEntries(shiftPhotoUrls)}
        />
      </div>
    );
  }
  let options: {
    classes: { id: string; name: string }[];
    teachers: { id: string; full_name: string }[];
  } | null = null;
  if (!mine) {
    const [classes, teachers] = await Promise.all([
      client
        .from("b2c_classes")
        .select("id,name")
        .in("status", ["active", "planned", "paused"])
        .order("name"),
      client
        .from("b2c_teachers")
        .select("id,full_name")
        .not("source_teacher_id", "is", null)
        .order("full_name"),
    ]);
    if (classes.error || teachers.error)
      throw Error("Không tải được danh sách lớp/giảng viên.");
    options = { classes: classes.data ?? [], teachers: teachers.data ?? [] };
  }
  const base = mine ? "/teacher/b2c-teaching" : "/admin/b2c/teaching";
  const href = (next: number) =>
    `${base}?${new URLSearchParams({ month, page: String(next), view: summaryView ? "legacy-summary" : "legacy" })}`;
  return (
    <div className="w-full max-w-full min-w-0" data-teaching-page>
      <PageHeader
        title={mine ? "Chấm công" : "Buổi dạy cũ"}
        description="Dữ liệu buổi dạy trước khi chuyển sang đăng ký ca làm. Chấm công mới thực hiện tại mục Ca làm."
      />
      {!mine && (
        <nav
          className="mb-5 flex flex-wrap gap-2"
          aria-label="Chế độ xem chấm công"
        >
          <Link href={`/admin/b2c/teaching?month=${month}`} className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted">Ca làm hiện tại</Link>
          <Link
            href={`/admin/b2c/teaching?month=${month}&view=legacy`}
            aria-current={!summaryView ? "page" : undefined}
            className={`rounded-lg border px-4 py-2 text-sm font-medium ${!summaryView ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}
          >
            Chi tiết buổi dạy
          </Link>
          <Link
            href={`/admin/b2c/teaching?month=${month}&view=legacy-summary`}
            aria-current={summaryView ? "page" : undefined}
            className={`rounded-lg border px-4 py-2 text-sm font-medium ${summaryView ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}
          >
            Bảng tổng hợp
          </Link>
        </nav>
      )}
      {mine && canCheck && (
        <section className="mb-5 space-y-3" aria-label="Chấm công hôm nay">
          <h2 className="text-lg font-semibold">Buổi dạy hôm nay</h2>
          {meetings.length ? (
            meetings.map((m) => {
              const session = result.rows.find(
                (row) => row.id === m.teaching_session_id,
              );
              const checkInUrl = session?.check_in_photo
                ? urls.get(session.check_in_photo)
                : undefined;
              const checkOutUrl = session?.check_out_photo
                ? urls.get(session.check_out_photo)
                : undefined;
              return (
                <Card key={m.id} className="min-w-0 py-4 sm:py-6">
                  <CardContent className="min-w-0 space-y-3 px-4 sm:px-6">
                    <p className="font-semibold break-words">
                      {m.class_name} · {formatTime(m.starts_at)}–
                      {formatTime(m.ends_at)}
                    </p>
                    {m.check_in_at && m.class_id && (
                      <Button asChild size="sm" className="w-full sm:w-auto">
                        <Link
                          href={`/teacher/b2c-classes/${m.class_id}?tab=attendance&meeting=${m.id}`}
                        >
                          Điểm danh học viên
                        </Link>
                      </Button>
                    )}
                    {m.check_out_at ? (
                      <div className="space-y-2">
                        <p className="font-medium text-emerald-700 dark:text-emerald-300">
                          Đã hoàn tất chấm công
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            {
                              label: "Check-in",
                              url: checkInUrl,
                            },
                            {
                              label: "Check-out",
                              url: checkOutUrl,
                            },
                          ].map(({ label, url }) =>
                            url ? (
                              <a
                                key={label}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="space-y-1"
                              >
                                <p className="text-xs font-medium">{label}</p>
                                <Image
                                  src={url}
                                  alt={`Ảnh ${label}`}
                                  width={240}
                                  height={135}
                                  unoptimized
                                  className="aspect-video w-full rounded-lg border object-cover"
                                />
                              </a>
                            ) : null,
                          )}
                        </div>
                      </div>
                    ) : (
                      <CheckinWindow
                        startsAt={m.starts_at}
                        endsAt={m.ends_at}
                        checkedIn={Boolean(m.check_in_at)}
                      >
                        {m.teaching_session_id ? (
                          <TeachingCheckpoint
                            id={m.teaching_session_id}
                            kind={m.check_in_at ? "out" : "in"}
                            previousPhotoUrl={
                              m.check_in_at
                                ? (checkInUrl ?? undefined)
                                : undefined
                            }
                          />
                        ) : (
                          <TeachingSetup
                            meetingId={m.source === "weekly" ? undefined : m.id}
                            classId={
                              m.source === "weekly" ? m.class_id : undefined
                            }
                          />
                        )}
                      </CheckinWindow>
                    )}
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <p className="text-muted-foreground">
              Hôm nay chưa có lịch dạy được phân công với giờ bắt đầu và kết
              thúc hợp lệ.
            </p>
          )}
        </section>
      )}
      <form
        method="get"
        className="mb-4 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex"
      >
        {!mine && <input type="hidden" name="view" value={summaryView ? "legacy-summary" : "legacy"} />}
        <Input
          type="month"
          name="month"
          aria-label="Tháng chấm công"
          defaultValue={month}
          className="min-h-11 w-full max-w-full min-w-0 sm:w-48"
        />
        <Button type="submit" variant="outline" className="min-h-11 shrink-0">
          Xem tháng
        </Button>
      </form>
      {mine && (
        <TeachingMonthCalendar
          month={month}
          rows={monthRows}
          canPay={canPay}
          today={todayISO()}
        />
      )}
      {summaryView && (
        <TeachingAdminSummary
          rows={monthRows}
          teachers={options?.teachers ?? []}
          month={month}
        />
      )}
      {!summaryView && (
        <>
          {canPay && Number(result.pending_price_count) > 0 && (
            <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
              Có {result.pending_price_count} buổi đã đủ check-in/out đang chờ
              cập nhật đơn giá. Tổng tiền công bên dưới chưa bao gồm các buổi
              này.
            </p>
          )}
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              ["Buổi trong lịch", String(result.total)],
              [
                "Giờ đã xác nhận",
                Number(result.hours).toLocaleString("vi-VN", {
                  maximumFractionDigits: 2,
                }),
              ],
              ["Tiền công đã ghi nhận", formatCurrency(Number(result.salary))],
            ]
              .filter(([label]) => canPay || label === "Buổi trong lịch")
              .map(([label, value]) => (
                <Card
                  key={label}
                  className="min-w-0 py-4 last:col-span-full sm:py-6 sm:last:col-span-1"
                >
                  <CardContent className="px-4 sm:px-6">
                    <p className="text-muted-foreground text-sm">{label}</p>
                    <p className="mt-1 text-xl font-semibold break-words">
                      {value}
                    </p>
                  </CardContent>
                </Card>
              ))}
          </div>
          {mine && canCheck && (
            <p className="text-muted-foreground mb-4 text-sm">
              Chụp ảnh tại buổi dạy. Check-in từ 15 phút trước giờ dạy đến trước
              giờ kết thúc; check-out sau giờ kết thúc, trong cùng ngày. Buổi
              thiếu một trong hai bước chưa được tính giờ và tiền công.
            </p>
          )}
          <div
            className="relative w-full max-w-full min-w-0 overflow-x-auto lg:rounded-lg lg:border"
            tabIndex={0}
            role="region"
            aria-label="Danh sách buổi dạy trong tháng"
          >
            <table
              role="table"
              className="block w-full text-left text-sm lg:table lg:min-w-[950px]"
            >
              <caption className="sr-only">
                {mine ? "Buổi dạy và chấm công" : "Buổi dạy và chấm công"}
              </caption>
              <thead
                role="rowgroup"
                className="bg-muted sr-only lg:not-sr-only lg:table-header-group"
              >
                <tr role="row">
                  {[
                    "Buổi dạy",
                    "Giảng viên",
                    "Check-in",
                    "Check-out",
                    ...(canPay ? ["Đơn giá / giờ", "Giờ / Tiền công"] : []),
                    ...(mine && canCheck ? ["Chấm công"] : []),
                    ...(canDelete ? ["Thao tác"] : []),
                  ].map((h) => (
                    <th
                      key={h}
                      scope="col"
                      role="columnheader"
                      className="px-4 py-3"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup" className="grid gap-3 lg:table-row-group">
                {result.rows.length ? (
                  result.rows.map((s) => (
                    <tr
                      key={s.id}
                      role="row"
                      className="bg-card grid min-w-0 grid-cols-2 rounded-lg border p-4 align-top lg:table-row lg:rounded-none lg:border-0 lg:border-t lg:bg-transparent lg:p-0"
                    >
                      <td
                        role="cell"
                        className="col-span-2 min-w-0 pb-2 break-words lg:table-cell lg:px-4 lg:py-3"
                      >
                        <p className="font-semibold">{s.class_name}</p>
                        <p>
                          {formatDate(s.starts_at)} · {formatTime(s.starts_at)}–
                          {formatTime(s.ends_at)}
                        </p>
                      </td>
                      <td
                        role="cell"
                        className="col-span-2 min-w-0 pb-3 break-words lg:table-cell lg:px-4 lg:py-3"
                      >
                        <span
                          aria-hidden="true"
                          className="text-muted-foreground lg:hidden"
                        >
                          Giảng viên:{" "}
                        </span>
                        {s.teacher_name}
                      </td>
                      {[s.check_in_at, s.check_out_at].map((time, i) => {
                        const photo =
                          i === 0 ? s.check_in_photo : s.check_out_photo;
                        const latitude =
                          i === 0 ? s.check_in_latitude : s.check_out_latitude;
                        const longitude =
                          i === 0
                            ? s.check_in_longitude
                            : s.check_out_longitude;
                        const accuracy =
                          i === 0 ? s.check_in_accuracy : s.check_out_accuracy;
                        const url = photo ? urls.get(photo) : null;
                        return (
                          <td
                            key={i}
                            role="cell"
                            className="min-w-0 border-t py-3 pr-2 break-words lg:table-cell lg:border-0 lg:px-4"
                          >
                            <p
                              aria-hidden="true"
                              className="mb-1 font-medium lg:hidden"
                            >
                              {i === 0 ? "Check-in" : "Check-out"}
                            </p>
                            <p>
                              {time
                                ? `${formatDate(time)} · ${formatTime(time)}`
                                : "Chưa ghi nhận"}
                            </p>
                            {latitude != null && longitude != null ? (
                              <a
                                href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary block text-xs underline"
                              >
                                GPS {Number(latitude).toFixed(6)},{" "}
                                {Number(longitude).toFixed(6)}
                                {accuracy != null
                                  ? ` · ±${Math.round(Number(accuracy))} m`
                                  : ""}
                              </a>
                            ) : time ? (
                              <p className="text-muted-foreground text-xs">
                                Ảnh cũ chưa có vị trí
                              </p>
                            ) : null}
                            {url && (
                              <TeachingPhotoPreview
                                url={url}
                                label={`Ảnh ${i === 0 ? "check-in" : "check-out"} · ${s.teacher_name} · ${s.class_name}`}
                              />
                            )}
                            {photo && !url && (
                              <p className="text-destructive mt-2 text-xs">
                                Không tải được ảnh. Tải lại trang để thử lại.
                              </p>
                            )}
                          </td>
                        );
                      })}
                      {canPay && (
                        <>
                          <td
                            role="cell"
                            className="min-w-0 border-t py-3 pr-2 break-words lg:table-cell lg:border-0 lg:px-4"
                          >
                            <p
                              aria-hidden="true"
                              className="text-muted-foreground mb-1 lg:hidden"
                            >
                              Đơn giá / giờ
                            </p>
                            {s.hourly_rate == null
                              ? "Chờ cập nhật đơn giá"
                              : formatCurrency(Number(s.hourly_rate))}
                            {!mine && s.hourly_rate == null && (
                              <TeachingSetup sessionId={s.id} />
                            )}
                          </td>
                          <td
                            role="cell"
                            className="min-w-0 border-t py-3 break-words lg:table-cell lg:border-0 lg:px-4"
                          >
                            <p
                              aria-hidden="true"
                              className="text-muted-foreground mb-1 lg:hidden"
                            >
                              Giờ / Tiền công
                            </p>
                            {s.check_out_at ? (
                              <>
                                <p>
                                  {Number(s.teaching_hours).toLocaleString(
                                    "vi-VN",
                                    {
                                      maximumFractionDigits: 2,
                                    },
                                  )}{" "}
                                  giờ
                                </p>
                                <p className="font-medium">
                                  {s.hourly_rate == null
                                    ? "Chờ cập nhật đơn giá"
                                    : formatCurrency(Number(s.salary))}
                                </p>
                              </>
                            ) : (
                              "Chưa đủ check-in/out"
                            )}
                          </td>
                        </>
                      )}
                      {mine && canCheck && (
                        <td
                          role="cell"
                          className="col-span-2 min-w-0 border-t pt-3 break-words lg:table-cell lg:border-0 lg:px-4 lg:py-3"
                        >
                          {s.check_out_at ? (
                            "Đã hoàn tất"
                          ) : formatInTimeZone(
                              s.starts_at,
                              "Asia/Ho_Chi_Minh",
                              "yyyy-MM-dd",
                            ) === todayISO() ? (
                            <CheckinWindow
                              startsAt={s.starts_at}
                              endsAt={s.ends_at}
                              checkedIn={Boolean(s.check_in_at)}
                            >
                              <TeachingCheckpoint
                                id={s.id}
                                kind={s.check_in_at ? "out" : "in"}
                                previousPhotoUrl={
                                  s.check_in_at && s.check_in_photo
                                    ? (urls.get(s.check_in_photo) ?? undefined)
                                    : undefined
                                }
                              />
                            </CheckinWindow>
                          ) : (
                            "Chưa đến ngày / đã qua ngày"
                          )}
                        </td>
                      )}
                      {canDelete && (
                        <td
                          role="cell"
                          className="col-span-2 min-w-0 border-t pt-3 lg:table-cell lg:border-0 lg:px-4 lg:py-3"
                        >
                          <DeleteTeachingSession
                            id={s.id}
                            label={`${s.class_name} · ${s.teacher_name} · ${formatDate(s.starts_at)} ${formatTime(s.starts_at)}`}
                          />
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr role="row" className="block lg:table-row">
                    <td
                      role="cell"
                      colSpan={
                        4 +
                        (canPay ? 2 : 0) +
                        (mine && canCheck ? 1 : 0) +
                        (canDelete ? 1 : 0)
                      }
                      className="text-muted-foreground block rounded-lg border p-4 text-center lg:table-cell lg:rounded-none lg:border-0 lg:py-10"
                    >
                      Chưa có buổi dạy cũ trong tháng này.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex justify-between text-sm">
            {page > 0 ? <Link href={href(page - 1)}>← Trước</Link> : <span />}
            <span>
              Trang {page + 1}/{Math.max(1, Math.ceil(result.total / 50))}
            </span>
            {(page + 1) * 50 < result.total ? (
              <Link href={href(page + 1)}>Sau →</Link>
            ) : (
              <span />
            )}
          </div>
        </>
      )}
    </div>
  );
}
