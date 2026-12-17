"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  registerWorkShift,
  cancelWorkShift,
  priceWorkShift,
} from "../server/work-shift-actions";

export function WorkShiftRegistration({
  initialDate,
}: {
  initialDate: string;
}) {
  const [date, setDate] = useState(initialDate);
  const [start, setStart] = useState("08:00");
  const [end, setEnd] = useState("12:00");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await registerWorkShift({ date, start, end });
      if (result.error) setError(result.error);
      else {
        toast.success(result.success);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={submit}
      className="bg-card grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end"
    >
      <div className="space-y-1">
        <Label htmlFor="shift-date">Ngày làm</Label>
        <Input
          id="shift-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="shift-start">Bắt đầu</Label>
        <Input
          id="shift-start"
          type="time"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          required
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="shift-end">Kết thúc</Label>
        <Input
          id="shift-end"
          type="time"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          required
        />
      </div>
      <Button disabled={busy} className="min-h-11">
        {busy ? "Đang lưu…" : "Đăng ký ca"}
      </Button>
      {error && (
        <p role="alert" className="text-destructive text-sm sm:col-span-4">
          {error}
        </p>
      )}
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
