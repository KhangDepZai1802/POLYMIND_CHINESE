"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CalendarPlus, ChevronDown, Plus } from "lucide-react";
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

type Shift = { date: string; start: string; end: string };
type Pick = { slot: string; start: string; end: string };

/** Khung giờ chọn nhanh. Một khung có thể gồm nhiều ca (sáng + tối). */
const SLOTS = [
  { key: "off", label: "OFF", dot: "bg-gray-300", segs: [] },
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
] as const;
const CUSTOM = "custom";
const OFF: Pick = { slot: "off", start: "08:00", end: "12:00" };
const PAGE_DAYS = 7;
const MAX_DAYS = 36; // hôm nay + 35 ngày tới, khớp giới hạn của RPC

const weekdayNames = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
];
const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});
const toDate = (date: string) => new Date(date + "T00:00:00Z");

function offsetDate(date: string, offset: number) {
  const value = toDate(date);
  value.setUTCDate(value.getUTCDate() + offset);
  return value.toISOString().slice(0, 10);
}

function timeMinutes(time: string) {
  const [hour = NaN, minute = NaN] = time.split(":").map(Number);
  return hour * 60 + minute;
}

const shiftHours = (s: Shift) =>
  (timeMinutes(s.end) - timeMinutes(s.start)) / 60;

function shiftsOf(date: string, pick: Pick): Shift[] {
  if (pick.slot === CUSTOM) return [{ date, start: pick.start, end: pick.end }];
  const slot = SLOTS.find((item) => item.key === pick.slot);
  return (slot?.segs ?? []).map(([start, end]) => ({ date, start, end }));
}

export function WorkShiftRegistration({
  initialDate,
}: {
  initialDate: string;
}) {
  const [shown, setShown] = useState(PAGE_DAYS);
  const [picks, setPicks] = useState<Record<string, Pick>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const days = Array.from({ length: shown }, (_, i) =>
    offsetDate(initialDate, i),
  );
  const shifts = days.flatMap((day) => shiftsOf(day, picks[day] ?? OFF));
  const totalHours = shifts.reduce((sum, s) => sum + shiftHours(s), 0);
  const invalid = shifts.some((s) => {
    const hours = shiftHours(s);
    return !(hours > 0 && hours <= 12);
  });

  function setPick(day: string, patch: Partial<Pick>) {
    setPicks((current) => ({
      ...current,
      [day]: { ...(current[day] ?? OFF), ...patch },
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next[day];
      return next;
    });
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await registerWorkShifts({ shifts });
      if (result.saved) {
        toast.success(`Đã đăng ký ${result.saved} ca.`);
        router.refresh();
      }
      if (result.error && !result.failed.length) {
        toast.error(result.error);
        return;
      }
      // Ngày lưu xong trở về OFF; ngày có ca lỗi giữ lựa chọn và hiện lý do.
      const failedDays: Record<string, string> = {};
      for (const { date, start, end, reason } of result.failed)
        failedDays[date] = [failedDays[date], `${start}–${end}: ${reason}`]
          .filter(Boolean)
          .join("\n");
      setErrors(failedDays);
      setPicks((current) =>
        Object.fromEntries(
          Object.entries(current).filter(([day]) => day in failedDays),
        ),
      );
      if (result.failed.length)
        toast.error(`${result.failed.length} ca chưa đăng ký được.`);
    } catch {
      toast.error(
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
      <fieldset disabled={busy} className="min-w-0 space-y-3 p-4">
        <ul className="space-y-3">
          {days.map((day) => {
            const pick = picks[day] ?? OFF;
            const slot = SLOTS.find((item) => item.key === pick.slot);
            const off = pick.slot === "off";
            return (
              <li
                key={day}
                className={cn(
                  "space-y-3 rounded-2xl border p-3.5",
                  off
                    ? "bg-background"
                    : "border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/40",
                )}
              >
                <Label htmlFor={`shift-day-${day}`} className="block">
                  <span className="block font-semibold">
                    {weekdayNames[toDate(day).getUTCDay()]}
                  </span>
                  <span className="text-muted-foreground block text-sm font-medium">
                    {dateFormat.format(toDate(day))}
                  </span>
                </Label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 rounded-full border",
                      slot ? slot.dot : "bg-background border-dashed",
                    )}
                  />
                  <NativeSelect
                    id={`shift-day-${day}`}
                    value={pick.slot}
                    className={cn(
                      "h-11 appearance-none pr-9 pl-9 text-base font-semibold",
                      off && "text-muted-foreground",
                    )}
                    onChange={(e) => setPick(day, { slot: e.target.value })}
                  >
                    {SLOTS.map((item) => (
                      <option key={item.key} value={item.key}>
                        {item.label}
                      </option>
                    ))}
                    <option value={CUSTOM}>Chọn giờ khác…</option>
                  </NativeSelect>
                  <ChevronDown
                    aria-hidden="true"
                    className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                  />
                </div>
                {pick.slot === CUSTOM && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="min-w-0 space-y-1.5">
                      <Label htmlFor={`shift-start-${day}`}>Giờ bắt đầu</Label>
                      <Input
                        id={`shift-start-${day}`}
                        type="time"
                        data-teaching-picker=""
                        className="px-2.5 py-0"
                        required
                        value={pick.start}
                        onChange={(e) =>
                          setPick(day, { start: e.target.value })
                        }
                      />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <Label htmlFor={`shift-end-${day}`}>Giờ kết thúc</Label>
                      <Input
                        id={`shift-end-${day}`}
                        type="time"
                        data-teaching-picker=""
                        className="px-2.5 py-0"
                        required
                        value={pick.end}
                        onChange={(e) => setPick(day, { end: e.target.value })}
                      />
                    </div>
                  </div>
                )}
                {errors[day] && (
                  <p
                    role="alert"
                    className="text-destructive text-sm whitespace-pre-line"
                  >
                    {errors[day]}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        {shown < MAX_DAYS && (
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setShown((n) => Math.min(n + PAGE_DAYS, MAX_DAYS))}
          >
            <Plus aria-hidden="true" className="size-4" /> Xem thêm{" "}
            {Math.min(PAGE_DAYS, MAX_DAYS - shown)} ngày
          </Button>
        )}
        <div className="bg-card sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <p className="text-muted-foreground text-sm">
            {shifts.length
              ? `${shifts.length} ca · ${totalHours.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} giờ`
              : "Chọn khung giờ cho ngày muốn làm."}
            {invalid && (
              <span className="text-destructive block text-xs">
                Giờ kết thúc phải sau giờ bắt đầu, tối đa 12 giờ mỗi ca.
              </span>
            )}
          </p>
          <Button
            type="submit"
            disabled={busy || !shifts.length || invalid}
            className="h-10 gap-1.5"
          >
            {busy
              ? "Đang lưu…"
              : shifts.length
                ? `Đăng ký ${shifts.length} ca`
                : "Đăng ký ca"}
          </Button>
        </div>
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
