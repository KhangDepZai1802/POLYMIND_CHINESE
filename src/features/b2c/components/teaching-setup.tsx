"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  prepareMeetingCheckin,
  prepareWeeklyCheckin,
  priceTeachingSession,
} from "../server/teaching-actions";

export function TeachingSetup({
  meetingId,
  classId,
  sessionId,
}: {
  meetingId?: string;
  classId?: string;
  sessionId?: string;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  function run(form?: FormData) {
    start(async () => {
      const result = classId
        ? await prepareWeeklyCheckin(classId)
        : meetingId
          ? await prepareMeetingCheckin(meetingId)
          : await priceTeachingSession(form!);
      if ("success" in result && result.success) {
        toast.success(result.success);
        router.refresh();
      } else toast.error("error" in result ? result.error : "Không thực hiện được.");
    });
  }
  if (meetingId || classId)
    return (
      <Button disabled={pending} onClick={() => run()}>
        {pending ? "Đang mở…" : "Mở check-in"}
      </Button>
    );
  return (
    <form action={run} className="mt-2 space-y-2">
      <input type="hidden" name="id" value={sessionId} />
      <Input
        aria-label="Đơn giá cho buổi dạy"
        name="rate"
        type="number"
        min="0"
        max="999999999999"
        step="1"
        required
        placeholder="Đơn giá / giờ"
      />
      <Button
        size="sm"
        disabled={pending}
        className="h-auto min-h-11 max-w-full whitespace-normal"
      >
        Lưu đơn giá buổi này
      </Button>
    </form>
  );
}
