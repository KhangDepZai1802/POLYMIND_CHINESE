"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChartNoAxesColumnIncreasing, CalendarCheck, CalendarDays, ChevronLeft,
  ChevronRight, Clock, GraduationCap, LogIn, LogOut,
} from "lucide-react";
import { dateKeyInVN, formatCurrency, formatTime } from "@/lib/dates";
import type { TeachingRow } from "../teaching-schema";
import { lateCheckInLabel, summarizeTeaching, teachingDayStatus } from "../teaching-month";
import { TeachingPhotoPreview } from "./teaching-photo-preview";

const weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const tones = {
  complete: "bg-emerald-500",
  partial: "bg-amber-500",
  planned: "bg-sky-500",
};
const dayStatusLabels = {
  complete: "đủ check-in/out",
  partial: "chưa đủ check-in/out",
  planned: "chưa check-in",
};
const dateLabel = new Intl.DateTimeFormat("vi-VN", {
  weekday: "long", day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC",
});
const hours = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
const arrowStyle = "hover:bg-muted bg-card flex size-11 items-center justify-center rounded-xl border";

type CalendarRow = Omit<TeachingRow, "teacher_id" | "teacher_name" | "check_in_accuracy" | "check_out_accuracy"> & {
  kind?: "shift";
  manualCheckpoints?: boolean;
};

function entryCount(rows: CalendarRow[]) {
  const shifts = rows.filter((row) => row.kind === "shift").length;
  const lessons = rows.length - shifts;
  if (!shifts) return `${lessons} buổi dạy`;
  return lessons ? `${shifts} ca · ${lessons} buổi dạy` : `${shifts} ca`;
}

export function TeachingMonthCalendar({
  month,
  rows,
  canPay,
  today,
  photoUrls,
  shiftPhotoUrls,
}: {
  month: string;
  rows: CalendarRow[];
  canPay: boolean;
  today: string;
  photoUrls?: Record<string, string>;
  shiftPhotoUrls?: Record<string, string>;
}) {
  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5, 7));
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay() + 6) % 7;
  const cellCount = Math.ceil((offset + daysInMonth) / 7) * 7;
  const byDay = new Map<string, CalendarRow[]>();
  for (const row of rows) {
    const key = dateKeyInVN(row.starts_at);
    byDay.set(key, [...(byDay.get(key) ?? []), row]);
  }
  const firstRecorded = [...byDay.keys()].sort()[0];
  const initialDay = today.startsWith(month + "-") ? today : (firstRecorded ?? month + "-01");
  const [selected, setSelected] = useState(initialDay);
  const selectedDay = selected.startsWith(month + "-") ? selected : initialDay;
  const dayRows = byDay.get(selectedDay) ?? [];
  const totals = summarizeTeaching(rows);
  const previous = new Date(Date.UTC(year, monthNumber - 2, 1)).toISOString().slice(0, 7);
  const next = new Date(Date.UTC(year, monthNumber, 1)).toISOString().slice(0, 7);
  const displayMonth = month.slice(5) + "/" + year;
  const stats = [
    { label: "Ca/buổi đã có", value: totals.sessions, Icon: CalendarCheck, color: "text-emerald-600" },
    { label: "Check-in", value: totals.completed + totals.incomplete, Icon: LogIn, color: "text-blue-600" },
    { label: "Check-out", value: totals.completed, Icon: LogOut, color: "text-orange-600" },
    ...(canPay ? [{ label: "Giờ xác nhận", value: hours.format(totals.hours) + " giờ", Icon: Clock, color: "text-violet-600" }] : []),
  ];

  return (
    <section className="space-y-5" aria-labelledby="teaching-calendar-title">
      <div className="rounded-2xl border border-blue-200 bg-blue-50/80 p-3 sm:p-5 dark:border-blue-900 dark:bg-blue-950/40">
        <h2 className="mb-4 flex items-center gap-2 font-bold sm:text-lg">
          <ChartNoAxesColumnIncreasing aria-hidden="true" className="size-5 text-blue-600" />
          Tổng quan tháng {displayMonth}
        </h2>
        <dl className="flex divide-x divide-blue-200 text-center dark:divide-blue-900">
          {stats.map(({ label, value, Icon, color }) => (
            <div key={label} className="flex min-w-0 flex-1 flex-col items-center gap-1 px-1">
              <Icon aria-hidden="true" className={`size-5 sm:size-6 ${color}`} />
              <dt className="text-muted-foreground order-last text-[11px] leading-tight sm:text-sm">{label}</dt>
              <dd className="text-base font-bold sm:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="teaching-calendar-title" className="text-lg font-bold tracking-tight sm:text-2xl">
            Công của tôi · {displayMonth}
          </h2>
          <nav className="flex shrink-0 gap-2" aria-label="Chuyển tháng chấm công">
            <Link className={arrowStyle} href={`/teacher/b2c-teaching?month=${previous}&view=legacy`} aria-label="Tháng trước" scroll={false}>
              <ChevronLeft aria-hidden="true" className="size-5" />
            </Link>
            <Link className={arrowStyle} href={`/teacher/b2c-teaching?month=${next}&view=legacy`} aria-label="Tháng sau" scroll={false}>
              <ChevronRight aria-hidden="true" className="size-5" />
            </Link>
          </nav>
        </div>
        <div className="bg-card rounded-2xl border p-2 sm:p-3">
          <div className="grid grid-cols-7 gap-1 text-center">
            {weekdays.map((day) => (
              <div key={day} className="text-muted-foreground py-2 text-xs font-semibold">{day}</div>
            ))}
            {Array.from({ length: cellCount }, (_, index) => {
              const day = index - offset + 1;
              const date = new Date(Date.UTC(year, monthNumber - 1, day));
              if (day < 1 || day > daysInMonth) {
                return (
                  <span key={index} aria-hidden="true" className="bg-muted text-muted-foreground/60 grid min-h-11 place-items-center rounded-lg text-sm">
                    {date.getUTCDate()}
                  </span>
                );
              }
              const key = date.toISOString().slice(0, 10);
              const entries = byDay.get(key) ?? [];
              const status = entries.length ? teachingDayStatus(entries) : null;
              const hasLateCheckIn = entries.some((row) => row.kind === "shift" && lateCheckInLabel(row.starts_at, row.check_in_at));
              const active = selectedDay === key;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelected(key)}
                  aria-pressed={active}
                  aria-current={key === today ? "date" : undefined}
                  aria-label={`Ngày ${day}/${monthNumber}${status ? `, ${entryCount(entries)}, ${dayStatusLabels[status]}` : ""}${hasLateCheckIn ? ", có check-in trễ" : ""}`}
                  className={`relative min-h-11 min-w-0 rounded-lg border px-0.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-1 sm:min-h-12 ${active ? "border-blue-700 bg-blue-700 text-white" : "hover:bg-muted"}`}
                >
                  {day}
                  {status && <span aria-hidden="true" className={`absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full ${hasLateCheckIn ? "bg-orange-500" : active ? "bg-white" : tones[status]}`} />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="bg-card overflow-hidden rounded-2xl border shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 bg-blue-50 px-3 py-3 sm:px-5 dark:bg-blue-950/40">
          <h3 className="flex items-center gap-2 text-sm font-bold capitalize sm:text-lg">
            <CalendarDays aria-hidden="true" className="size-5 shrink-0 text-blue-600" />
            {dateLabel.format(new Date(selectedDay + "T00:00:00Z"))}
          </h3>
          <span className="bg-card text-muted-foreground rounded-full px-2.5 py-1 text-xs font-medium">{entryCount(dayRows)}</span>
        </div>
        {dayRows.length ? (
          <div key={selectedDay} className="divide-y px-3 sm:px-5">
            {dayRows.map((row) => {
              const late = row.kind === "shift" ? lateCheckInLabel(row.starts_at, row.check_in_at) : null;
              const photos = row.kind === "shift" ? shiftPhotoUrls : photoUrls;
              return (
                <details key={row.id} className="group">
                  <summary className="grid cursor-pointer list-none grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-3 [&::-webkit-details-marker]:hidden sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-x-3">
                    <span className="row-span-2 grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-700 sm:row-span-1 dark:bg-blue-950 dark:text-blue-300">
                      <GraduationCap aria-hidden="true" className="size-5" />
                    </span>
                    <span className="min-w-0 break-words text-sm font-semibold sm:text-base">
                      {row.class_name}
                      <span className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs font-normal sm:text-sm">
                        <Clock aria-hidden="true" className="size-3.5 shrink-0" />
                        {formatTime(row.starts_at)} – {formatTime(row.ends_at)}
                      </span>
                    </span>
                    <span className="col-start-2 row-start-2 flex flex-wrap items-center gap-1.5 sm:col-start-auto sm:row-start-auto">
                      <span className="flex items-center gap-1.5 rounded-full bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-800 sm:text-xs dark:bg-blue-950 dark:text-blue-200">
                        <span aria-hidden="true" className={`size-1.5 rounded-full ${tones[teachingDayStatus([row])]}`} />
                        {row.check_in_at && row.check_out_at ? "Đủ check-in/out" : row.check_in_at ? "Chưa check-out" : "Chưa check-in"}
                      </span>
                      {late && <span className="rounded-full bg-orange-100 px-2 py-1 text-[11px] font-semibold text-orange-900 sm:text-xs dark:bg-orange-950 dark:text-orange-200">{late}</span>}
                      {row.manualCheckpoints && <span className="text-muted-foreground text-xs">Admin bổ sung</span>}
                    </span>
                    <ChevronRight aria-hidden="true" className="text-muted-foreground col-start-3 row-start-1 row-span-2 size-4 group-open:rotate-90 sm:col-start-4 sm:row-span-1" />
                  </summary>
                  <div className="grid grid-cols-2 gap-2 pb-4 text-sm">
                    {[
                      { label: "Check-in", time: row.check_in_at, photo: row.check_in_photo, lat: row.check_in_latitude, lng: row.check_in_longitude },
                      { label: "Check-out", time: row.check_out_at, photo: row.check_out_photo, lat: row.check_out_latitude, lng: row.check_out_longitude },
                    ].map(({ label, time, photo, lat, lng }) => {
                      const url = photo ? photos?.[photo] : undefined;
                      return (
                        <div key={label} className="bg-muted/60 min-w-0 rounded-lg p-2.5">
                          <p className="text-muted-foreground text-xs">{label}</p>
                          <strong>{formatTime(time)}</strong>
                          {lat != null && lng != null && (
                            <a className="text-primary block text-xs underline" href={`https://www.google.com/maps?q=${lat},${lng}`} target="_blank" rel="noreferrer">Xem vị trí</a>
                          )}
                          {url && <TeachingPhotoPreview url={url} label={`ảnh ${label} · ${row.class_name}`} />}
                        </div>
                      );
                    })}
                    {canPay && row.check_in_at && row.check_out_at && (
                      <p className="text-muted-foreground col-span-2">
                        {hours.format(Number(row.teaching_hours ?? 0))} giờ xác nhận
                        {row.hourly_rate != null && row.salary != null && <> · {formatCurrency(row.salary)}</>}
                      </p>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        ) : (
          <p className="text-muted-foreground px-4 py-5 text-sm">
            Ngày này chưa có buổi chấm công được ghi nhận.
          </p>
        )}
      </div>
    </section>
  );
}
