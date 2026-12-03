"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { reportSessionOffAction } from "../server/actions";

export function SessionOffReport({ sessionId, updatedAt, recordedReason }: {
  sessionId: string;
  updatedAt: string;
  recordedReason?: string | null;
}) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentReason, setSentReason] = useState<string | null>(null);
  const savedReason = recordedReason ?? sentReason;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await reportSessionOffAction({
        sessionId, expectedUpdatedAt: updatedAt, reason, confirmed,
      });
      if (result.error) setError(result.error);
      else {
        setSentReason(reason.trim());
        router.refresh();
      }
    } catch {
      setError("Chưa xác nhận được kết quả. Bạn có thể thử gửi lại hoặc tải lại trang.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader><CardTitle>Báo nghỉ lớp</CardTitle></CardHeader>
      <CardContent className="grid gap-4">
        {savedReason ? (
          <div className="grid gap-3" role="status">
            <div><StatusBadge label="Nghỉ" tone="neutral" /></div>
            <p className="whitespace-pre-wrap break-words">{savedReason}</p>
            <p className="text-muted-foreground text-sm">Đã ghi nhận nghỉ. Buổi này không tính vào số buổi đã dạy.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <p className="text-muted-foreground text-sm">
              Dùng khi cả lớp không học. Sau khi gửi, lịch hiển thị “Nghỉ”, không tính buổi đã dạy và không yêu cầu điểm danh.
            </p>
            <div className="grid gap-2">
              <label htmlFor="off-reason" className="text-sm font-medium">Lý do nghỉ <span aria-hidden>*</span></label>
              <Textarea id="off-reason" required maxLength={2000} value={reason}
                disabled={busy} onChange={(event) => setReason(event.target.value)}
                aria-describedby={error ? "off-error" : undefined} />
            </div>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-sm">
              <input type="checkbox" required checked={confirmed} disabled={busy}
                onChange={(event) => setConfirmed(event.target.checked)} className="mt-0.5 size-5 shrink-0 accent-primary" />
              Tôi xác nhận buổi này không diễn ra. Báo nghỉ đã gửi sẽ được khóa; cần điều chỉnh thì liên hệ bộ phận đào tạo.
            </label>
            {error && <p id="off-error" role="alert" className="text-destructive text-sm">{error}</p>}
            <Button type="submit" disabled={busy || !reason.trim() || !confirmed} className="min-h-11 justify-self-start">
              {busy ? "Đang gửi…" : "Gửi báo nghỉ"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
