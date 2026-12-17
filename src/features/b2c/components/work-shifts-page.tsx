import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/server";
import { requireManager, requireTeaching } from "@/lib/auth/session";
import { formatCurrency, formatTime, todayISO } from "@/lib/dates";
import { permissionRpc } from "../server/permission-rpc";
import { getMyB2CPermissionsAction } from "../server/permission-actions";
import { TeachingCheckpoint } from "./teaching-checkpoint";
import { TeachingPhotoPreview } from "./teaching-photo-preview";
import {
  WorkShiftRegistration,
  CancelWorkShift,
  PriceWorkShift,
} from "./work-shift-registration";

type Shift = {
  id: string;
  teacher_id: string;
  teacher_name: string;
  starts_at: string;
  ends_at: string;
  check_in_at: string | null;
  check_out_at: string | null;
  check_in_photo: string | null;
  check_out_photo: string | null;
  check_in_latitude: number | null;
  check_in_longitude: number | null;
  check_out_latitude: number | null;
  check_out_longitude: number | null;
  work_hours: number;
  salary?: number;
  hourly_rate?: number | null;
};
type Summary = {
  teacher_id: string;
  teacher_name: string;
  shifts: number;
  completed: number;
  hours: number;
  salary?: number;
};
type Result = { rows: Shift[]; summary: Summary[] };
const zone = "Asia/Ho_Chi_Minh";
const localDay = (value: string) => formatInTimeZone(value, zone, "yyyy-MM-dd");
const displayDay = (value: string) =>
  formatInTimeZone(value, zone, "dd/MM/yyyy");
const number = (value: number) =>
  Number(value).toLocaleString("vi-VN", { maximumFractionDigits: 2 });
async function serverNow() {
  return Date.now();
}

export async function WorkShiftsPage({
  params,
  mine,
}: {
  params: Record<string, string | string[] | undefined>;
  mine: boolean;
}) {
  if (mine) await requireTeaching();
  else await requireManager();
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
  const result = await permissionRpc<Result>("read_b2c_work_shifts", {
    p_month: `${month}-01`,
    p_mine: mine,
  });
  const today = todayISO();
  const todayRows = result.rows.filter(
    (row) => localDay(row.starts_at) === today,
  );
  const paths = result.rows.flatMap((row) =>
    [row.check_in_photo, row.check_out_photo].filter((path): path is string =>
      Boolean(path),
    ),
  );
  const signed = paths.length
    ? await (
        await createClient()
      ).storage
        .from("b2c-shift-photos")
        .createSignedUrls(paths, 300)
    : null;
  const urls = new Map(
    (signed?.data ?? [])
      .filter((x) => x.signedUrl)
      .map((x) => [x.path, x.signedUrl]),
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
  const base = mine ? "/teacher/b2c-teaching" : "/admin/b2c/teaching";
  const now = await serverNow();
  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title={mine ? "Chấm công ca làm" : "Ca làm & Chấm công B2C"}
        description={
          mine
            ? "Đăng ký ca, chụp ảnh và ghi vị trí khi check-in/check-out. Giờ công tính theo thời gian thực tế."
            : "Ca giáo viên tự đăng ký có hiệu lực ngay. Giờ công tính từ check-in đến check-out."
        }
      />
      {!mine && (
        <nav
          className="flex flex-wrap gap-2"
          aria-label="Chế độ xem chấm công B2C"
        >
          <Link
            href={`${base}?month=${month}`}
            className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
          >
            Ca làm
          </Link>
          <Link
            href={`${base}?month=${month}&view=legacy`}
            className="rounded-lg border px-4 py-2 text-sm font-medium"
          >
            Buổi dạy cũ
          </Link>
        </nav>
      )}
      <form method="get" className="flex flex-wrap items-center gap-2">
        <Input
          type="month"
          name="month"
          aria-label="Tháng chấm công"
          defaultValue={month}
          className="w-auto min-w-44"
        />
        <Button type="submit" variant="outline">
          Xem tháng
        </Button>
      </form>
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
      {canPay && pendingPrice > 0 && (
        <p className="text-amber-700 text-sm dark:text-amber-300">
          {pendingPrice} ca đã hoàn tất chưa có đơn giá; tổng tiền công chưa gồm các ca này.
        </p>
      )}
      {mine && canCheck && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Đăng ký ca làm</h2>
          <p className="text-muted-foreground text-sm">
            Đăng ký hôm nay hoặc ngày sắp tới, tối đa 12 giờ/ca. Ca có hiệu lực
            ngay; hủy được trước khi ca bắt đầu.
          </p>
          <WorkShiftRegistration initialDate={today} />
        </section>
      )}
      {mine && canCheck && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Ca hôm nay</h2>
          {todayRows.length ? (
            <div className="grid gap-3 lg:grid-cols-2">
              {todayRows.map((row) => (
                <div
                  key={row.id}
                  className="bg-card min-w-0 space-y-3 rounded-xl border p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {formatTime(row.starts_at)}–{formatTime(row.ends_at)}
                      </p>
                      <p className="text-muted-foreground text-sm">
                        {row.check_out_at
                          ? "Đã hoàn tất"
                          : row.check_in_at
                            ? "Đang trong ca"
                            : "Chưa check-in"}
                      </p>
                    </div>
                    {!row.check_in_at &&
                      new Date(row.starts_at).getTime() > now && (
                        <CancelWorkShift id={row.id} />
                      )}
                  </div>
                  {row.check_out_at ? (
                    <p>{number(Number(row.work_hours))} giờ thực tế</p>
                  ) : row.check_in_at ? (
                    <TeachingCheckpoint
                      id={row.id}
                      kind="out"
                      shift
                      previousPhotoUrl={
                        row.check_in_photo
                          ? (urls.get(row.check_in_photo) ?? undefined)
                          : undefined
                      }
                    />
                  ) : new Date(row.starts_at).getTime() - 15 * 60000 <= now &&
                    new Date(row.ends_at).getTime() > now ? (
                    <TeachingCheckpoint id={row.id} kind="in" shift />
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      Check-in mở từ 15 phút trước giờ bắt đầu đến trước khi ca
                      kết thúc.
                    </p>
                  )}
                </div>
              ))}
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
          <h2 className="text-lg font-semibold">Tổng hợp theo giáo viên</h2>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-muted">
                <tr>
                  {[
                    "Giáo viên",
                    "Số ca",
                    "Hoàn tất",
                    "Giờ thực tế",
                    "Tiền công",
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
                      {formatCurrency(Number(item.salary ?? 0))}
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
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">
          {mine ? "Lịch ca trong tháng" : "Chi tiết ca làm"}
        </h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {result.rows.map((row) => (
            <article
              key={row.id}
              className="bg-card min-w-0 space-y-2 rounded-xl border p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    {displayDay(row.starts_at)} · {formatTime(row.starts_at)}–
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
                  <p>{row.check_in_at ? formatTime(row.check_in_at) : "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Ra</p>
                  <p>{row.check_out_at ? formatTime(row.check_out_at) : "—"}</p>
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
              </p>
              {!mine && row.hourly_rate == null && (
                <PriceWorkShift id={row.id} />
              )}
              <div className="flex flex-wrap gap-2">
                {(["in", "out"] as const).map((kind) => {
                  const path =
                    kind === "in" ? row.check_in_photo : row.check_out_photo;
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
                          GPS {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)}
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
        {!result.rows.length && (
          <p className="text-muted-foreground rounded-xl border p-5">
            Chưa có ca trong tháng này.
          </p>
        )}
      </section>
    </div>
  );
}
