"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CalendarDays, CalendarPlus, Clock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  registerWorkShifts,
  cancelWorkShift,
  priceWorkShift,
} from "../server/work-shift-actions";

const weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const modeOptions = [
  { value: "single", label: "Một ngày" },
  { value: "week", label: "Theo tuần" },
  { value: "range", label: "Nhiều ngày" },
] as const;
type Mode = (typeof modeOptions)[number]["value"];
const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeZone: "UTC",
});

function offsetDate(date: string, offset: number) {
  const value = new Date(date + "T00:00:00Z");
  value.setUTCDate(value.getUTCDate() + offset);
  return value.toISOString().slice(0, 10);
}

function timeMinutes(time: string) {
  const [hour = NaN, minute = NaN] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function WorkShiftRegistration({
  initialDate,
}: {
  initialDate: string;
}) {
  const [mode, setMode] = useState<Mode>("single");
  const [date, setDate] = useState(initialDate);
  const [endDate, setEndDate] = useState(initialDate);
  const [days, setDays] = useState([0, 1, 2, 3, 4]);
  const [start, setStart] = useState("08:00");
  const [end, setEnd] = useState("12:00");
  const [preset, setPreset] = useState("morning");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retryDates, setRetryDates] = useState<string[]>([]);
  const router = useRouter();
  const limit = offsetDate(initialDate, 35);
  const weekStart = date
    ? offsetDate(date, -((new Date(date + "T00:00:00Z").getUTCDay() + 6) % 7))
    : "";
  const dates: string[] = [];
  if (date) {
    if (mode === "single") dates.push(date);
    if (mode === "week") {
      dates.push(...[...days].sort().map((day) => offsetDate(weekStart, day)));
    }
    if (mode === "range") {
      for (
        let day = date;
        day <= endDate && day <= limit;
        day = offsetDate(day, 1)
      )
        dates.push(day);
    }
  }
  const eligibleDates = dates.filter(
    (day) => day >= initialDate && day <= limit,
  );
  const hours = (timeMinutes(end) - timeMinutes(start)) / 60;
  const plannedDates = retryDates.length ? retryDates : eligibleDates;
  const hourLabel = (value: number) =>
    value.toLocaleString("vi-VN", { maximumFractionDigits: 2 }) + " giờ";

  function resetFeedback() {
    setError("");
    setRetryDates([]);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await registerWorkShifts({
        dates: plannedDates,
        start,
        end,
      });
      if (result.saved) {
        toast.success(`Đã đăng ký ${result.saved} ca.`);
        router.refresh();
      }
      setRetryDates(result.failed.map((item) => item.date));
      if (result.error) setError(result.error);
      else if (result.failed.length) {
        setError(
          result.failed
            .map(
              ({ date, reason }) =>
                `${dateFormat.format(new Date(date + "T00:00:00Z"))}: ${reason}`,
            )
            .join("\n"),
        );
      }
    } catch {
      setError(
        "Không nhận được kết quả đăng ký. Tải lại lịch để kiểm tra các ca đã lưu.",
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      aria-label="Đăng ký ca làm"
      onSubmit={submit}
      className="bg-card overflow-hidden rounded-2xl border border-blue-100 shadow-sm dark:border-blue-900"
    >
      <h2 className="flex items-center gap-2 bg-blue-50 px-4 py-3 text-lg font-bold dark:bg-blue-950">
        <CalendarPlus aria-hidden="true" className="size-5 text-blue-600" />{" "}
        Đăng ký ca làm
      </h2>
      <fieldset
        disabled={busy}
        className="min-w-0 space-y-4 p-4"
        onChange={resetFeedback}
      >
        <div
          role="group"
          aria-label="Hình thức đăng ký"
          className="bg-muted grid grid-cols-3 gap-1 rounded-xl p-1"
        >
          {modeOptions.map(({ value, label }) => (
            <Button
              key={value}
              type="button"
              variant={mode === value ? "default" : "ghost"}
              aria-pressed={mode === value}
              className="min-h-10 min-w-0 px-1 text-xs sm:text-sm"
              onClick={() => {
                setMode(value);
                resetFeedback();
              }}
            >
              {label}
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-2 items-end gap-2.5">
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="shift-date">
              {mode === "single"
                ? "Ngày làm"
                : mode === "week"
                  ? "Chọn ngày trong tuần"
                  : "Từ ngày"}
            </Label>
            <Input
              id="shift-date"
              type="date"
              data-teaching-picker=""
              min={initialDate}
              max={limit}
              className="px-2.5 py-0"
              required
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (e.target.value > endDate) setEndDate(e.target.value);
              }}
            />
          </div>
          {mode === "single" ? (
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="shift-preset">Ca làm</Label>
              <select
                id="shift-preset"
                value={preset}
                className="border-input bg-background block h-10 w-full min-w-0 rounded-md border px-2 text-base md:text-sm"
                onChange={(e) => {
                  const value = e.target.value;
                  setPreset(value);
                  if (value === "morning") {
                    setStart("08:00");
                    setEnd("12:00");
                  }
                  if (value === "afternoon") {
                    setStart("14:00");
                    setEnd("18:00");
                  }
                }}
              >
                <option value="morning">Ca sáng</option>
                <option value="afternoon">Ca chiều</option>
                <option value="custom">Chọn giờ khác</option>
              </select>
            </div>
          ) : (
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="shift-end-date">Đến ngày</Label>
              <Input
                id="shift-end-date"
                type="date"
                data-teaching-picker=""
                min={date}
                max={limit}
                className="px-2.5 py-0"
                required
                readOnly={mode === "week"}
                value={
                  mode === "week"
                    ? weekStart
                      ? offsetDate(weekStart, 6)
                      : ""
                    : endDate
                }
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          )}
        </div>
        {mode === "week" && (
          <div
            role="group"
            aria-label="Chọn các ngày làm việc"
            className="grid grid-cols-7 gap-1"
          >
            {weekdays.map((label, index) => (
              <Button
                key={label}
                type="button"
                variant={days.includes(index) ? "default" : "secondary"}
                aria-pressed={days.includes(index)}
                className="min-h-11 min-w-0 px-0 text-xs sm:text-sm"
                onClick={() => {
                  setDays(
                    days.includes(index)
                      ? days.filter((day) => day !== index)
                      : [...days, index],
                  );
                  resetFeedback();
                }}
              >
                {label}
              </Button>
            ))}
          </div>
        )}
        {(mode !== "single" || preset === "custom") && (
          <div className="grid grid-cols-2 items-end gap-2.5">
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="shift-start">Giờ bắt đầu</Label>
              <Input
                id="shift-start"
                type="time"
                data-teaching-picker=""
                className="px-2.5 py-0"
                required
                value={start}
                onChange={(e) => {
                  setStart(e.target.value);
                  setPreset("custom");
                }}
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="shift-end">Giờ kết thúc</Label>
              <Input
                id="shift-end"
                type="time"
                data-teaching-picker=""
                className="px-2.5 py-0"
                required
                value={end}
                onChange={(e) => {
                  setEnd(e.target.value);
                  setPreset("custom");
                }}
              />
            </div>
          </div>
        )}
        {mode !== "single" && (
          <>
            <div className="space-y-2 rounded-xl bg-blue-50 p-3 text-sm dark:bg-blue-950">
              <h3 className="font-semibold">Thông tin đăng ký</h3>
              <dl className="grid grid-cols-3 gap-2">
                {[
                  ["Số ca làm", plannedDates.length + " ca"],
                  ["Giờ mỗi ca", hours > 0 ? hourLabel(hours) : "—"],
                  [
                    "Tổng dự kiến",
                    hours > 0 ? hourLabel(hours * plannedDates.length) : "—",
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-muted-foreground text-xs">{label}</dt>
                    <dd className="mt-1 font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Danh sách ca sẽ đăng ký</h3>
              {plannedDates.length ? (
                <ul className="max-h-44 divide-y overflow-auto rounded-xl border text-sm">
                  {plannedDates.map((day) => (
                    <li
                      key={day}
                      className="flex items-center justify-between gap-2 px-3 py-2.5"
                    >
                      <span className="flex items-center gap-2">
                        <CalendarDays
                          aria-hidden="true"
                          className="size-4 text-blue-600"
                        />
                        {dateFormat.format(new Date(day + "T00:00:00Z"))}
                      </span>
                      <span className="font-medium">
                        {start} – {end}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Chưa có ngày làm hợp lệ trong khoảng đã chọn.
                </p>
              )}
              {eligibleDates.length < dates.length && (
                <p className="text-muted-foreground text-xs">
                  Chỉ hiển thị ngày từ hôm nay đến 35 ngày tới.
                </p>
              )}
            </div>
          </>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <Clock aria-hidden="true" className="size-4" />
            {mode === "single" && preset !== "custom"
              ? `${start} – ${end}`
              : "Tối đa 12 giờ mỗi ca."}
          </p>
          <Button
            type="submit"
            disabled={
              busy || !plannedDates.length || !(hours > 0 && hours <= 12)
            }
            className="h-10 gap-1.5 px-2.5 text-xs sm:px-3 sm:text-sm"
          >
            <Plus aria-hidden="true" className="size-4" />
            {busy
              ? "Đang lưu…"
              : retryDates.length
                ? `Thử lại ${retryDates.length} ca`
                : mode === "single"
                  ? "Đăng ký ca"
                  : `Xác nhận đăng ký ${plannedDates.length} ca`}
          </Button>
        </div>
        {error && (
          <p
            role="alert"
            className="text-destructive max-h-36 overflow-auto text-sm whitespace-pre-line"
          >
            {error}
          </p>
        )}
      </fieldset>
    </form>
  );
}

export function CancelWorkShift({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          const result = await cancelWorkShift(id);
          if (result.error) toast.error(result.error);
          else {
            toast.success(result.success);
            router.refresh();
          }
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? "Đang hủy…" : "Hủy ca"}
    </Button>
  );
}

export function PriceWorkShift({ id }: { id: string }) {
  const [rate, setRate] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return (
    <form
      className="flex flex-wrap gap-2"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        try {
          const result = await priceWorkShift(id, rate);
          if (result.error) toast.error(result.error);
          else {
            toast.success(result.success);
            router.refresh();
          }
        } finally {
          setBusy(false);
        }
      }}
    >
      <Input
        type="number"
        inputMode="numeric"
        min="0"
        step="1"
        placeholder="Đơn giá / giờ"
        aria-label="Đơn giá ca mỗi giờ"
        value={rate}
        onChange={(event) => setRate(event.target.value)}
        className="max-w-40"
        required
      />
      <Button type="submit" variant="outline" size="sm" disabled={busy}>
        {busy ? "Đang lưu…" : "Lưu đơn giá"}
      </Button>
    </form>
  );
}
