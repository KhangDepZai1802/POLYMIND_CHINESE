"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CalendarDays, CalendarPlus, Clock, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { cn } from "@/lib/utils";
import {
  registerWorkShifts,
  cancelWorkShift,
  priceWorkShift,
} from "../server/work-shift-actions";

const weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const shortWeekdays = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const modeOptions = [
  { value: "single", label: "Một ngày" },
  { value: "week", label: "Theo tuần" },
  { value: "range", label: "Nhiều ngày" },
  { value: "free", label: "Tự do" },
] as const;
type Mode = (typeof modeOptions)[number]["value"];
type Shift = { date: string; start: string; end: string };

/** Khung giờ chọn nhanh. Một khung có thể gồm nhiều ca (sáng + tối). */
const SLOTS = [
  {
    key: "8-17",
    label: "8h - 17h",
    dot: "bg-pink-200",
    segs: [["08:00", "17:00"]],
  },
  {
    key: "13-21",
    label: "13h - 21h",
    dot: "bg-yellow-200",
    segs: [["13:00", "21:00"]],
  },
  {
    key: "8-12+17-21",
    label: "8h - 12h, 17h - 21h",
    dot: "bg-blue-800",
    segs: [
      ["08:00", "12:00"],
      ["17:00", "21:00"],
    ],
  },
  {
    key: "8-12",
    label: "8h - 12h",
    dot: "bg-green-200",
    segs: [["08:00", "12:00"]],
  },
  {
    key: "13-17",
    label: "13h - 17h",
    dot: "bg-sky-200",
    segs: [["13:00", "17:00"]],
  },
  {
    key: "17-21",
    label: "17h - 21h",
    dot: "bg-purple-200",
    segs: [["17:00", "21:00"]],
  },
  { key: "off", label: "OFF", dot: "bg-gray-300", segs: [] },
] as const;
const CUSTOM = "custom";

const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeZone: "UTC",
});
const formatDate = (date: string) =>
  dateFormat.format(new Date(date + "T00:00:00Z"));

function offsetDate(date: string, offset: number) {
  const value = new Date(date + "T00:00:00Z");
  if (Number.isNaN(value.getTime())) return date;
  value.setUTCDate(value.getUTCDate() + offset);
  return value.toISOString().slice(0, 10);
}

function weekdayOf(date: string) {
  const value = new Date(date + "T00:00:00Z");
  return Number.isNaN(value.getTime()) ? "" : shortWeekdays[value.getUTCDay()];
}

function timeMinutes(time: string) {
  const [hour = NaN, minute = NaN] = time.split(":").map(Number);
  return hour * 60 + minute;
}

const shiftHours = (s: Shift) =>
  (timeMinutes(s.end) - timeMinutes(s.start)) / 60;

/** Các ca (giờ bắt đầu, kết thúc) của một lựa chọn khung giờ. */
function segments(
  slot: string,
  start: string,
  end: string,
): [string, string][] {
  if (slot === CUSTOM) return [[start, end]];
  const found = SLOTS.find((item) => item.key === slot);
  return found ? found.segs.map(([s, e]) => [s, e]) : [];
}

function SlotPicker({
  id,
  label,
  value,
  allowOff,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  allowOff: boolean;
  onChange: (value: string) => void;
}) {
  const slot = SLOTS.find((item) => item.key === value);
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "size-5 shrink-0 rounded-full border",
            slot ? slot.dot : "bg-background border-dashed",
          )}
        />
        <NativeSelect
          id={id}
          value={value}
          className="px-2"
          onChange={(e) => onChange(e.target.value)}
        >
          {SLOTS.filter((item) => allowOff || item.key !== "off").map(
            (item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ),
          )}
          <option value={CUSTOM}>Chọn giờ khác</option>
        </NativeSelect>
      </div>
    </div>
  );
}

type Row = {
  id: number;
  date: string;
  slot: string;
  start: string;
  end: string;
};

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
  const [slot, setSlot] = useState("8-12");
  const [rows, setRows] = useState<Row[]>(() => [
    { id: 0, date: initialDate, slot: "8-12", start: "08:00", end: "12:00" },
  ]);
  const lastRowId = useRef(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retryShifts, setRetryShifts] = useState<Shift[]>([]);
  const router = useRouter();
  const limit = offsetDate(initialDate, 35);
  const weekStart = date
    ? offsetDate(date, -((new Date(date + "T00:00:00Z").getUTCDay() + 6) % 7))
    : "";
  const dates: string[] = [];
  if (date && mode !== "free") {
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
  const inWindow = (day: string) => day >= initialDate && day <= limit;
  const eligibleDates = dates.filter(inWindow);
  const shifts: Shift[] =
    mode === "free"
      ? rows.flatMap((row) =>
          row.date
            ? segments(row.slot, row.start, row.end).map(([s, e]) => ({
                date: row.date,
                start: s,
                end: e,
              }))
            : [],
        )
      : eligibleDates.flatMap((day) =>
          segments(slot, start, end).map(([s, e]) => ({
            date: day,
            start: s,
            end: e,
          })),
        );
  const plannedShifts = retryShifts.length ? retryShifts : shifts;
  const plannedDays = new Set(plannedShifts.map((s) => s.date)).size;
  const totalHours = plannedShifts.reduce((sum, s) => sum + shiftHours(s), 0);
  const allValid = plannedShifts.every((s) => {
    const hours = shiftHours(s);
    return hours > 0 && hours <= 12 && inWindow(s.date);
  });
  const hourLabel = (value: number) =>
    value.toLocaleString("vi-VN", { maximumFractionDigits: 2 }) + " giờ";

  function resetFeedback() {
    setError("");
    setRetryShifts([]);
  }

  function updateRow(id: number, patch: Partial<Row>) {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
    resetFeedback();
  }

  function addRow() {
    setRows((current) => {
      const last = current.at(-1);
      lastRowId.current += 1;
      return [
        ...current,
        {
          id: lastRowId.current,
          date: last ? offsetDate(last.date, 1) : initialDate,
          slot: last?.slot ?? "8-12",
          start: last?.start ?? "08:00",
          end: last?.end ?? "12:00",
        },
      ];
    });
    resetFeedback();
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await registerWorkShifts({ shifts: plannedShifts });
      if (result.saved) {
        toast.success(`Đã đăng ký ${result.saved} ca.`);
        router.refresh();
      }
      setRetryShifts(
        result.failed.map(({ date, start, end }) => ({ date, start, end })),
      );
      if (result.error) setError(result.error);
      else if (result.failed.length) {
        setError(
          result.failed
            .map(
              ({ date, start, end, reason }) =>
                `${formatDate(date)} ${start}–${end}: ${reason}`,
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
          className="bg-muted grid grid-cols-4 gap-1 rounded-xl p-1"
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
        {mode === "free" ? (
          <div className="space-y-3">
            <p className="text-muted-foreground text-xs">
              Mỗi dòng một ngày, chọn khung giờ riêng cho từng ngày.
            </p>
            <ul className="space-y-3">
              {rows.map((row, index) => (
                <li
                  key={row.id}
                  className="grid grid-cols-[1fr_1fr_auto] items-end gap-2 rounded-xl border p-2.5"
                >
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor={`shift-row-date-${row.id}`}>
                      Ngày {index + 1}
                      {row.date && (
                        <span className="text-muted-foreground font-normal">
                          {" "}
                          · {weekdayOf(row.date)}
                        </span>
                      )}
                    </Label>
                    <Input
                      id={`shift-row-date-${row.id}`}
                      type="date"
                      data-teaching-picker=""
                      min={initialDate}
                      max={limit}
                      className="px-2.5 py-0"
                      required
                      value={row.date}
                      onChange={(e) =>
                        updateRow(row.id, { date: e.target.value })
                      }
                    />
                  </div>
                  <SlotPicker
                    id={`shift-row-slot-${row.id}`}
                    label="Khung giờ"
                    value={row.slot}
                    allowOff
                    onChange={(value) => updateRow(row.id, { slot: value })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Xóa ngày ${index + 1}`}
                    disabled={rows.length === 1}
                    onClick={() => {
                      setRows((current) =>
                        current.filter((item) => item.id !== row.id),
                      );
                      resetFeedback();
                    }}
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </Button>
                  {row.slot === CUSTOM && (
                    <div className="col-span-2 grid grid-cols-2 gap-2">
                      <div className="min-w-0 space-y-1.5">
                        <Label htmlFor={`shift-row-start-${row.id}`}>
                          Giờ bắt đầu
                        </Label>
                        <Input
                          id={`shift-row-start-${row.id}`}
                          type="time"
                          data-teaching-picker=""
                          className="px-2.5 py-0"
                          required
                          value={row.start}
                          onChange={(e) =>
                            updateRow(row.id, { start: e.target.value })
                          }
                        />
                      </div>
                      <div className="min-w-0 space-y-1.5">
                        <Label htmlFor={`shift-row-end-${row.id}`}>
                          Giờ kết thúc
                        </Label>
                        <Input
                          id={`shift-row-end-${row.id}`}
                          type="time"
                          data-teaching-picker=""
                          className="px-2.5 py-0"
                          required
                          value={row.end}
                          onChange={(e) =>
                            updateRow(row.id, { end: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <Button type="button" variant="outline" onClick={addRow}>
              <Plus aria-hidden="true" className="size-4" /> Thêm ngày
            </Button>
          </div>
        ) : (
          <>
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
                <SlotPicker
                  id="shift-preset"
                  label="Ca làm"
                  value={slot}
                  allowOff={false}
                  onChange={setSlot}
                />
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
            {mode !== "single" && (
              <SlotPicker
                id="shift-preset"
                label="Ca làm"
                value={slot}
                allowOff={false}
                onChange={setSlot}
              />
            )}
            {slot === CUSTOM && (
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
                    onChange={(e) => setStart(e.target.value)}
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
                    onChange={(e) => setEnd(e.target.value)}
                  />
                </div>
              </div>
            )}
          </>
        )}
        {mode !== "single" && (
          <>
            <div className="space-y-2 rounded-xl bg-blue-50 p-3 text-sm dark:bg-blue-950">
              <h3 className="font-semibold">Thông tin đăng ký</h3>
              <dl className="grid grid-cols-3 gap-2">
                {[
                  ["Số ngày", plannedDays + " ngày"],
                  ["Số ca làm", plannedShifts.length + " ca"],
                  [
                    "Tổng dự kiến",
                    totalHours > 0 ? hourLabel(totalHours) : "—",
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
              {plannedShifts.length ? (
                <ul className="max-h-44 divide-y overflow-auto rounded-xl border text-sm">
                  {plannedShifts.map((shift) => (
                    <li
                      key={`${shift.date}-${shift.start}-${shift.end}`}
                      className="flex items-center justify-between gap-2 px-3 py-2.5"
                    >
                      <span className="flex items-center gap-2">
                        <CalendarDays
                          aria-hidden="true"
                          className="size-4 text-blue-600"
                        />
                        {weekdayOf(shift.date)}, {formatDate(shift.date)}
                      </span>
                      <span className="font-medium">
                        {shift.start} – {shift.end}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Chưa có ca làm hợp lệ trong các ngày đã chọn.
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
            {mode === "single" && slot !== CUSTOM
              ? plannedShifts.map((s) => `${s.start} – ${s.end}`).join(", ")
              : "Tối đa 12 giờ mỗi ca."}
          </p>
          <Button
            type="submit"
            disabled={busy || !plannedShifts.length || !allValid}
            className="h-10 gap-1.5 px-2.5 text-xs sm:px-3 sm:text-sm"
          >
            <Plus aria-hidden="true" className="size-4" />
            {busy
              ? "Đang lưu…"
              : retryShifts.length
                ? `Thử lại ${retryShifts.length} ca`
                : mode === "single"
                  ? "Đăng ký ca"
                  : `Xác nhận đăng ký ${plannedShifts.length} ca`}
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
