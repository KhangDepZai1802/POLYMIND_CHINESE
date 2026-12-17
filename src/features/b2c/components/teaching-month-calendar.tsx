"use client";

import { useState } from "react";
import Link from "next/link";
import { dateKeyInVN, formatTime } from "@/lib/dates";
import type { TeachingRow } from "../teaching-schema";
import { summarizeTeaching, teachingDayStatus } from "../teaching-month";

const weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const tones = {
  complete: "border-emerald-300 bg-emerald-50 text-emerald-900",
  partial: "border-amber-300 bg-amber-50 text-amber-900",
  planned: "border-sky-200 bg-sky-50 text-sky-900",
};

export function TeachingMonthCalendar({
  month,
  rows,
  canPay,
  today,
}: {
  month: string;
  rows: TeachingRow[];
  canPay: boolean;
  today: string;
}) {
  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5, 7));
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const offset =
    (new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay() + 6) % 7;
  const byDay = new Map<string, TeachingRow[]>();
  for (const row of rows) {
    const key = dateKeyInVN(row.starts_at);
    byDay.set(key, [...(byDay.get(key) ?? []), row]);
  }
  const firstRecorded = [...byDay.keys()].sort()[0];
  const [selected, setSelected] = useState(
    month === today.slice(0, 7) ? today : (firstRecorded ?? `${month}-01`),
  );
  const selectedDay = selected.startsWith(`${month}-`)
    ? selected
    : (firstRecorded ?? `${month}-01`);
  const dayRows = byDay.get(selectedDay) ?? [];
  const totals = summarizeTeaching(rows);
  const previous = new Date(Date.UTC(year, monthNumber - 2, 1))
    .toISOString()
    .slice(0, 7);
  const next = new Date(Date.UTC(year, monthNumber, 1))
    .toISOString()
    .slice(0, 7);

  return (
    <section
      className="mb-7 space-y-4"
      aria-labelledby="teaching-calendar-title"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">
            Chấm công cá nhân
          </p>
          <h2
            id="teaching-calendar-title"
            className="mt-1 text-xl font-semibold"
          >
            Công của tôi · {monthNumber.toString().padStart(2, "0")}/{year}
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Chọn một ngày để xem từng buổi dạy và thời gian đã ghi nhận.
          </p>
        </div>
        <nav
          className="flex items-center gap-2"
          aria-label="Chuyển tháng chấm công"
        >
          <Link
            className="hover:bg-muted flex min-h-11 min-w-11 items-center justify-center rounded-md border px-3 text-sm"
            href={`/teacher/b2c-teaching?month=${previous}&view=legacy`}
            aria-label="Tháng trước"
          >
            ‹
          </Link>
          <Link
            className="hover:bg-muted flex min-h-11 items-center justify-center rounded-md border px-3 text-sm"
            href="/teacher/b2c-teaching?view=legacy"
          >
            Tháng này
          </Link>
          <Link
            className="hover:bg-muted flex min-h-11 min-w-11 items-center justify-center rounded-md border px-3 text-sm"
            href={`/teacher/b2c-teaching?month=${next}&view=legacy`}
            aria-label="Tháng sau"
          >
            ›
          </Link>
        </nav>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Buổi đã có", totals.sessions],
          ["Đủ check-in/out", totals.completed],
          ["Chưa check-out", totals.incomplete],
          ["Ngày đã check-in", totals.days],
        ].map(([label, value]) => (
          <div key={label} className="bg-card min-w-0 rounded-xl border p-3 sm:p-4">
            <p className="text-muted-foreground text-xs">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      {canPay && (
        <p className="text-muted-foreground text-sm">
          Giờ đã xác nhận:{" "}
          <strong className="text-foreground">
            {totals.hours.toLocaleString("vi-VN", { maximumFractionDigits: 2 })}{" "}
            giờ
          </strong>
          . Chỉ tính buổi đủ check-in và check-out.
        </p>
      )}
      <div className="bg-card min-w-0 rounded-xl border p-2 sm:p-4">
        <div className="min-w-0">
          <div className="text-muted-foreground grid grid-cols-7 gap-0.5 text-center text-xs font-medium sm:gap-1">
            {weekdays.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
            {Array.from({ length: offset }, (_, index) => (
              <div key={`empty-${index}`} aria-hidden="true" />
            ))}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = index + 1;
              const key = `${month}-${String(day).padStart(2, "0")}`;
              const entries = byDay.get(key) ?? [];
              const status = entries.length ? teachingDayStatus(entries) : null;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  aria-pressed={selectedDay === key}
                  aria-label={`Ngày ${day}/${monthNumber}: ${entries.length ? `${entries.length} buổi dạy, ${status === "complete" ? "đủ check-in/out" : status === "partial" ? "chưa đủ check-in/out" : "chưa check-in"}` : "chưa có buổi chấm công"}`}
                  className={`focus-visible:outline-primary flex min-h-12 min-w-0 flex-col items-center justify-center rounded-lg border px-0.5 py-1 text-center transition-colors focus-visible:outline-2 sm:min-h-16 sm:items-start sm:justify-start sm:p-2 sm:text-left ${status ? tones[status] : "border-border hover:bg-muted"} ${selectedDay === key ? "ring-primary ring-2 ring-inset" : ""}`}
                >
                  <span className="text-sm font-semibold">{day}</span>
                  {entries.length > 0 && (
                    <>
                      <span className="mt-0.5 text-[9px] leading-tight font-medium sm:hidden">
                        {status === "complete"
                          ? "Đủ"
                          : status === "partial"
                            ? "Chưa đủ"
                            : "Có lịch"}
                      </span>
                      <span className="mt-1 hidden text-xs sm:block">
                        {entries.length} buổi ·{" "}
                        {status === "complete"
                          ? "Đủ công"
                          : status === "partial"
                            ? "Chưa đủ"
                            : "Chưa vào"}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="text-muted-foreground grid grid-cols-2 gap-x-3 gap-y-2 text-xs sm:flex sm:flex-wrap sm:gap-x-4 sm:gap-y-1">
        <span className="flex items-center gap-1.5"><i aria-hidden="true" className="size-2.5 shrink-0 rounded-sm border border-emerald-300 bg-emerald-50" />Đủ check-in/out</span>
        <span className="flex items-center gap-1.5"><i aria-hidden="true" className="size-2.5 shrink-0 rounded-sm border border-amber-300 bg-amber-50" />Chưa đủ hai bước</span>
        <span className="flex items-center gap-1.5"><i aria-hidden="true" className="size-2.5 shrink-0 rounded-sm border border-sky-200 bg-sky-50" />Có buổi, chưa check-in</span>
        <span>Ngày trống: chưa có dữ liệu chấm công</span>
      </div>
      <div className="space-y-2">
        <h3 className="font-semibold">
          Ngày {selectedDay.slice(8, 10)}/{selectedDay.slice(5, 7)}
        </h3>
        {dayRows.length ? (
          dayRows.map((row) => (
            <article key={row.id} className="bg-card rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-medium">
                  {row.class_name} · {formatTime(row.starts_at)}–
                  {formatTime(row.ends_at)}
                </h4>
                <span className="text-muted-foreground text-xs">
                  {row.check_out_at
                    ? "Đủ check-in/out"
                    : row.check_in_at
                      ? "Chưa check-out"
                      : "Chưa check-in"}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
                <p className="bg-muted rounded-lg p-3">
                  Vào
                  <br />
                  <strong>{formatTime(row.check_in_at)}</strong>
                </p>
                <p className="bg-muted rounded-lg p-3">
                  Ra
                  <br />
                  <strong>{formatTime(row.check_out_at)}</strong>
                </p>
                <p className="bg-muted col-span-2 rounded-lg p-3 sm:col-span-1">
                  Giờ xác nhận
                  <br />
                  <strong>
                    {canPay && row.check_out_at
                      ? `${Number(row.teaching_hours ?? 0).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} giờ`
                      : "—"}
                  </strong>
                </p>
              </div>
            </article>
          ))
        ) : (
          <p className="text-muted-foreground rounded-xl border border-dashed p-5 text-sm">
            Ngày này chưa có buổi chấm công được ghi nhận.
          </p>
        )}
      </div>
    </section>
  );
}
