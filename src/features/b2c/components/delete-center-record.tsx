"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { archiveCenterRecordAction } from "../server/archive-actions";
import { useClassWorkspaceRefresh } from "./class-workspace-refresh";

const RECORDS = {
  student: { label: "học viên", note: "Học viên được loại khỏi danh sách đang sử dụng ở tất cả lớp. Điểm danh và học phí cũ vẫn được giữ để tra cứu." },
  parent: { label: "phụ huynh", note: "Phụ huynh được loại khỏi danh sách đang sử dụng. Hồ sơ các con và lịch sử liên kết vẫn được giữ." },
  package: { label: "gói học phí", note: "Gói được loại khỏi học phí hiện tại. Cần xử lý hết tiền đã thu trước khi xóa; phiếu thu và lịch sử vẫn được giữ." },
  class: { label: "lớp", note: "Lớp và lịch học của lớp bị xóa. Chỉ xóa được lớp chưa có học viên và chưa có dữ liệu giảng dạy." },
  meeting: { label: "buổi học", note: "Chỉ xóa được buổi chưa điểm danh và chưa có nhận xét." },
  enrollment: { label: "học viên khỏi lớp", note: "Chỉ gỡ khỏi lớp này, hồ sơ học viên vẫn còn. Không gỡ được khi học viên đã có điểm danh hoặc học phí trong lớp." },
  assessment: { label: "bài kiểm tra", note: "Chỉ xóa được bài chưa nhập điểm." },
} as const;

/** Truyền `onClose` khi nơi khác (menu thao tác) đã mở sẵn hộp thoại này. */
export function DeleteCenterRecord({ entity, id, name, onClose, onDeleted }: { entity: keyof typeof RECORDS; id: string; name: string; onClose?: () => void; onDeleted?: () => void }) {
  const router = useRouter();
  const refreshWorkspace = useClassWorkspaceRefresh();
  const [open, setOpenState] = useState(!!onClose), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const setOpen = (next: boolean) => { setOpenState(next); if (!next) onClose?.(); };
  const { label, note } = RECORDS[entity];
  return <Dialog open={open} onOpenChange={v => { if (!busy) { setOpen(v); setError(""); } }}>
    {!onClose && <DialogTrigger asChild><Button variant="outline" size="sm" className="text-destructive" aria-label={`Xóa ${label} ${name}`}>Xóa {label}</Button></DialogTrigger>}
    <DialogContent><DialogHeader><DialogTitle>Xóa {label}</DialogTitle><DialogDescription>{name}. {note}</DialogDescription></DialogHeader>
      <form className="space-y-4" onSubmit={async e => {
        e.preventDefault(); if (busy) return;
        const reason = new FormData(e.currentTarget).get("reason");
        setBusy(true); setError("");
        try {
          const result = await archiveCenterRecordAction({ entity, id, reason });
          if (result.error) setError(result.error); else { setOpen(false); onDeleted?.(); refreshWorkspace(); router.refresh(); }
        } catch { setError("Không kết nối được. Vui lòng thử lại."); } finally { setBusy(false); }
      }}><label className="grid gap-2 text-sm">Lý do xóa<Input name="reason" required maxLength={1000} disabled={busy} /></label>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => setOpen(false)}>Quay lại</Button><Button type="submit" variant="destructive" disabled={busy}>{busy ? "Đang xóa…" : "Xác nhận xóa"}</Button></div></form>
    </DialogContent>
  </Dialog>;
}
