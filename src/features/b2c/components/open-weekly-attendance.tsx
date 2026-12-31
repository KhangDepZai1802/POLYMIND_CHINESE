"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { openWeeklyAttendanceAction } from "../server/weekly-attendance-actions";

export function OpenWeeklyAttendance({ classId, name }: { classId: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div>
      <Button
        type="button"
        className="min-h-11"
        disabled={busy}
        aria-label={`Điểm danh học viên ${name}`}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            const result = await openWeeklyAttendanceAction(classId);
            if ("href" in result) router.push(result.href);
            else setError(result.error);
          } catch {
            setError("Không kết nối được. Vui lòng thử lại.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Đang mở…" : "Điểm danh học viên"}
      </Button>
      {error && (
        <p role="alert" className="text-destructive mt-2 text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
