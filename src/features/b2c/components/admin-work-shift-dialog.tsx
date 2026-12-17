"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import {
  archiveAdminWorkShift,
  saveAdminWorkShift,
} from "../server/work-shift-actions";

type Teacher = { id: string; full_name: string };
type Schedule = {
  id: string;
  teacherId: string;
  date: string;
  start: string;
  end: string;
  checkedIn: boolean;
};

export function AdminWorkShiftDialog({
  mode,
  date,
  teacherId,
  teachers = [],
  shift,
}: {
  mode: "add" | "edit" | "delete";
  date?: string;
  teacherId?: string;
  teachers?: Teacher[];
  shift?: Schedule;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [manual, setManual] = useState(false);
  const removing = mode === "delete";
  const title =
    mode === "add" ? "Thêm ca làm" : removing ? "Xóa ca làm" : "Sửa ca làm";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const targetTeacher = shift?.teacherId ?? String(form.get("teacher") ?? "");
    const targetDate = shift?.checkedIn
      ? shift.date
      : String(form.get("date") ?? "");
    setBusy(true);
    setError("");
    try {
      const result = removing
        ? await archiveAdminWorkShift({
            id: shift?.id,
            reason: form.get("reason"),
          })
        : await saveAdminWorkShift({
            id: shift?.id ?? null,
            teacherId: targetTeacher,
            date: targetDate,
            start: form.get("start"),
            end: form.get("end"),
            actual: manual
              ? {
                  in: form.get("actual-in"),
                  out: form.get("actual-out"),
                  reason: form.get("reason"),
                }
              : undefined,
          });
      if (result.error) {
        setError(result.error);
        return;
      }
      toast.success(result.success);
      setOpen(false);
      setManual(false);
      if (!removing) {
        const layout = new URLSearchParams(window.location.search).get("layout");
        router.push(
          `?month=${targetDate.slice(0, 7)}&teacher=${targetTeacher}${layout === "list" ? "&layout=list" : ""}#shift-details`,
        );
      }
      router.refresh();
    } catch {
      setError("Không nhận được kết quả. Tải lại để kiểm tra ca làm.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        setOpen(next);
        setError("");
        if (!next) setManual(false);
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant={mode === "add" ? "default" : "outline"}>
          {mode === "edit" ? "Sửa ca" : removing ? "Xóa ca" : title}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {removing
              ? "Ca sẽ được bỏ khỏi lịch và tổng công. Hệ thống giữ lại lịch sử và ảnh chấm công."
              : shift?.checkedIn
                ? "Ca đã check-in. Bạn có thể chỉnh giờ ca trong ngày này."
                : "Chọn khung giờ làm việc trong cùng ngày, tối đa 12 giờ mỗi ca."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <fieldset disabled={busy} className="min-w-0 space-y-3">
            {removing ? (
              <label className="block space-y-1.5 text-sm font-medium">
                <span>Lý do xóa</span>
                <textarea
                  name="reason"
                  required
                  maxLength={1000}
                  rows={3}
                  className="border-input w-full rounded-md border bg-transparent p-2"
                />
              </label>
            ) : (
              <>
                {!shift && (
                  <label className="block space-y-1.5 text-sm font-medium">
                    <span>Giáo viên</span>
                    <select
                      name="teacher"
                      required
                      defaultValue={teacherId ?? ""}
                      className="border-input bg-background h-10 w-full rounded-md border px-2"
                    >
                      <option value="" disabled>
                        Chọn giáo viên
                      </option>
                      {teachers.map((teacher) => (
                        <option key={teacher.id} value={teacher.id}>
                          {teacher.full_name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>Ngày làm</span>
                  <Input
                    type="date"
                    data-teaching-picker=""
                    name="date"
                    required
                    readOnly={shift?.checkedIn}
                    defaultValue={shift?.date ?? date}
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="min-w-0 space-y-1.5 text-sm font-medium">
                    <span>Giờ bắt đầu</span>
                    <Input
                      type="time"
                      data-teaching-picker=""
                      name="start"
                      required
                      defaultValue={shift?.start ?? "08:00"}
                    />
                  </label>
                  <label className="min-w-0 space-y-1.5 text-sm font-medium">
                    <span>Giờ kết thúc</span>
                    <Input
                      type="time"
                      data-teaching-picker=""
                      name="end"
                      required
                      defaultValue={shift?.end ?? "12:00"}
                    />
                  </label>
                </div>
                {!shift && (
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      className="size-4 min-h-0"
                      checked={manual}
                      onChange={(event) => setManual(event.target.checked)}
                    />
                    Bổ sung giờ công thực tế
                  </label>
                )}
                {manual && (
                  <div className="bg-muted/60 space-y-3 rounded-lg p-3">
                    <div className="grid grid-cols-2 gap-3">
                      <label className="min-w-0 space-y-1.5 text-sm">
                        <span>Giờ vào thực tế</span>
                        <Input
                          type="time"
                          data-teaching-picker=""
                          name="actual-in"
                          required
                        />
                      </label>
                      <label className="min-w-0 space-y-1.5 text-sm">
                        <span>Giờ ra thực tế</span>
                        <Input
                          type="time"
                          data-teaching-picker=""
                          name="actual-out"
                          required
                        />
                      </label>
                    </div>
                    <label className="block space-y-1.5 text-sm">
                      <span>Lý do bổ sung</span>
                      <Input name="reason" required maxLength={1000} />
                    </label>
                  </div>
                )}
              </>
            )}
          </fieldset>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setOpen(false)}
            >
              Đóng
            </Button>
            <Button
              type="submit"
              variant={removing ? "destructive" : "default"}
              disabled={busy}
            >
              {busy ? "Đang lưu…" : removing ? "Xác nhận xóa" : "Lưu ca"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
