"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import {
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ChartNoAxesColumn,
  Clock3,
  Coins,
  GraduationCap,
  IdCard,
  Info,
  Mail,
  NotebookPen,
  Phone,
  RefreshCw,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { saveB2CTeacherNotesAction } from "../server/teacher-actions";
import type { Row } from "./teacher-dashboard";

const CLASS_STATUS: Record<string, { label: string; tone: string }> = {
  planned: { label: "Sắp khai giảng", tone: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200" },
  active: { label: "Đang học", tone: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200" },
  paused: { label: "Tạm dừng", tone: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200" },
  completed: { label: "Đã hoàn thành", tone: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200" },
  cancelled: { label: "Đã hủy", tone: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200" },
};
const TONES = {
  green: "bg-green-50 dark:bg-green-950/40 [&_svg]:text-green-700 dark:[&_svg]:text-green-400",
  blue: "bg-blue-50 dark:bg-blue-950/40 [&_svg]:text-blue-700 dark:[&_svg]:text-blue-400",
  amber: "bg-amber-50 dark:bg-amber-950/40 [&_svg]:text-amber-600 dark:[&_svg]:text-amber-400",
  violet: "bg-violet-50 dark:bg-violet-950/40 [&_svg]:text-violet-700 dark:[&_svg]:text-violet-400",
};
const SECTIONS = [
  { id: "info", label: "Thông tin chung", icon: UserRound },
  { id: "classes", label: "Phụ trách lớp", icon: GraduationCap },
  { id: "metrics", label: "Chỉ số làm việc", icon: ChartNoAxesColumn },
  { id: "notes", label: "Ghi chú", icon: NotebookPen },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

const number = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
const percent = (value: number | null) =>
  value === null ? "—" : `${number.format(value)}%`;

function Section({ id, title, icon: Icon, tone, action, children }: {
  id: SectionId;
  title: string;
  icon: LucideIcon;
  tone: keyof typeof TONES;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      data-section={id}
      aria-labelledby={`teacher-${id}`}
      className="scroll-mt-1 overflow-hidden rounded-xl border shadow-sm"
    >
      <div className={cn("flex min-h-13 items-center justify-between gap-3 px-4 py-2", TONES[tone])}>
        <h3 id={`teacher-${id}`} className="flex items-center gap-2.5 font-semibold">
          <Icon className="size-5" aria-hidden />
          {title}
        </h3>
        {action}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

function TeacherNotes({ id, notes }: { id: string; notes: string | null }) {
  const [saved, setSaved] = useState(notes ?? "");
  const [value, setValue] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dirty = value.trim() !== saved;
  return (
    <form
      className="grid gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError("");
        try {
          const result = await saveB2CTeacherNotesAction({ id, notes: value });
          if (result.error) setError(result.error);
          else {
            setSaved(value.trim());
            setValue(value.trim());
          }
        } catch {
          setError("Không kết nối được. Vui lòng thử lại.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <textarea
        aria-label="Ghi chú về giáo viên"
        placeholder="Chưa có ghi chú. Nhập nội dung rồi bấm Lưu ghi chú."
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={2000}
        rows={3}
        disabled={busy}
        className="border-input bg-background w-full rounded-md border p-3 text-sm"
      />
      {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
      <div className="flex items-center justify-between gap-3">
        <p className="text-muted-foreground text-xs">Chỉ quản trị và giáo vụ xem được.</p>
        <Button type="submit" size="sm" disabled={busy || !dirty}>
          {busy ? "Đang lưu…" : "Lưu ghi chú"}
        </Button>
      </div>
    </form>
  );
}

export function TeacherProfileDialog({ row, month, specialty, editAction, accountAction, onClose }: {
  row: Row;
  month: string;
  specialty: string;
  editAction?: ReactNode;
  accountAction?: ReactNode;
  onClose: () => void;
}) {
  const { teacher, assignedClasses } = row;
  const [active, setActive] = useState<SectionId>("info");
  const content = useRef<HTMLDivElement>(null);
  const employment =
    teacher.employment_type === "full_time"
      ? "Fulltime"
      : teacher.employment_type === "part_time"
        ? "Part-time"
        : null;
  const fields: [LucideIcon, string, string][] = [
    [Phone, "Điện thoại", teacher.phone || "—"],
    [IdCard, "Hình thức", employment ?? "Chưa cập nhật"],
    [Mail, "Email", teacher.email || "—"],
    [Clock3, "Đơn giá / giờ", teacher.hourly_rate === null ? "Chưa cập nhật" : formatCurrency(teacher.hourly_rate)],
    [BookOpen, "Chuyên môn", specialty],
    [CalendarDays, `Lịch dạy tháng ${month.slice(5)}/${month.slice(0, 4)}`, row.teachingMonths.includes(month) ? "Có lịch dạy" : "Chưa có lịch"],
  ];
  const metrics: [LucideIcon, string, string][] = [
    [Users, "Sĩ số trung bình", row.averageSize === null ? "—" : number.format(row.averageSize)],
    [RefreshCw, "Đóng từ 2 lần", percent(row.repeatPaymentRate)],
    [CalendarCheck, "Hết hạn rồi đóng tiếp", percent(row.renewalAfterExpiryRate)],
    [Coins, "Chi phí GV / Doanh thu lớp", percent(row.costRatio)],
  ];
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-5xl">
        <div className="flex items-center gap-3 border-b px-5 py-4 pr-12">
          <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
            <GraduationCap className="size-5" aria-hidden />
          </span>
          <DialogTitle className="text-xl font-bold">Thông tin giáo viên</DialogTitle>
          <DialogDescription className="sr-only">Hồ sơ của {teacher.full_name}</DialogDescription>
        </div>
        <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-4 md:grid-cols-[14rem_minmax(0,1fr)] md:overflow-hidden">
          <aside className="flex flex-col gap-4 md:overflow-y-auto">
            <div className="flex flex-col items-center rounded-xl bg-green-50 px-4 py-6 text-center dark:bg-green-950/40">
              <span className="flex size-24 items-center justify-center rounded-full border-2 border-green-600 bg-green-100 ring-4 ring-white ring-inset dark:bg-green-900 dark:ring-green-950">
                <UserRound className="size-12 fill-current text-green-700 dark:text-green-400" aria-hidden />
              </span>
              <h2 className="mt-3 text-xl font-bold break-words">{teacher.full_name}</h2>
              <p className="bg-muted mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs">
                <span aria-hidden className={cn("size-2 rounded-full", employment ? "bg-green-600" : "bg-slate-400")} />
                {employment ?? "Chưa cập nhật"}
              </p>
            </div>
            <nav aria-label="Các phần hồ sơ" className="grid grid-cols-2 gap-1 rounded-xl border p-1 md:grid-cols-1">
              {SECTIONS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-current={active === id ? "true" : undefined}
                  onClick={() => {
                    setActive(id);
                    content.current
                      ?.querySelector(`[data-section="${id}"]`)
                      ?.scrollIntoView({ block: "start", behavior: "smooth" });
                  }}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg border-l-4 border-transparent px-3 text-left text-sm focus-visible:outline-2",
                    active === id
                      ? "border-green-600 bg-green-100 font-semibold text-green-900 dark:bg-green-950 dark:text-green-100"
                      : "hover:bg-muted",
                  )}
                >
                  <Icon className="size-5 shrink-0" aria-hidden />
                  {label}
                </button>
              ))}
            </nav>
            {accountAction && <div className="grid">{accountAction}</div>}
          </aside>
          <div ref={content} className="min-w-0 space-y-4 md:overflow-y-auto md:pr-1">
            <Section id="info" title="Thông tin chung" icon={Info} tone="green" action={editAction}>
              <dl className="grid gap-x-8 sm:grid-cols-2">
                {fields.map(([Icon, label, value], index) => (
                  <div
                    key={label}
                    className={cn(
                      "flex items-start gap-4 border-b py-3 last:border-b-0",
                      index === fields.length - 2 && "sm:border-b-0",
                    )}
                  >
                    <Icon className="text-muted-foreground mt-1 size-5 shrink-0" aria-hidden />
                    <div className="min-w-0">
                      <dt className="text-muted-foreground text-xs">{label}</dt>
                      <dd className="mt-0.5 text-sm font-semibold break-words">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </Section>
            <Section
              id="classes"
              title={`Lớp phụ trách${row.classCount === null ? "" : ` (${row.classCount})`}`}
              icon={Users}
              tone="blue"
            >
              {assignedClasses.length ? (
                <ul className="space-y-2">
                  {assignedClasses.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
                        <BookOpen className="size-5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1 basis-48">
                        <Link href={`/admin/b2c/classes/${c.id}`} className="text-sm font-semibold underline-offset-4 hover:underline">
                          {c.name}
                        </Link>
                        <p className="text-muted-foreground mt-0.5 text-xs">
                          {c.code} • {c.schedule || "Chưa có lịch tuần"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 sm:border-l sm:pl-4">
                        <span className="text-muted-foreground flex items-center gap-1.5 text-xs whitespace-nowrap">
                          <Users className="size-4" aria-hidden />
                          {c.studentCount} học viên
                        </span>
                        <span className={cn("rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap", CLASS_STATUS[c.status]?.tone ?? "bg-muted")}>
                          {CLASS_STATUS[c.status]?.label ?? c.status}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">
                  {row.classCount === null
                    ? "Có giáo viên trùng tên nên chưa xác định được lớp phụ trách."
                    : "Chưa phụ trách lớp nào."}
                </p>
              )}
            </Section>
            <Section id="metrics" title="Chỉ số lũy kế" icon={ChartNoAxesColumn} tone="amber">
              <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {metrics.map(([Icon, label, value]) => (
                  <div key={label} className="flex flex-col justify-between gap-2 rounded-lg border p-3">
                    <dt className="flex items-start gap-2 text-xs">
                      <Icon className="size-4 shrink-0 text-green-700 dark:text-green-400" aria-hidden />
                      {label}
                    </dt>
                    <dd className="pl-6 text-xl font-bold text-green-800 tabular-nums dark:text-green-300">{value}</dd>
                  </div>
                ))}
              </dl>
            </Section>
            <Section id="notes" title="Ghi chú" icon={NotebookPen} tone="violet">
              <TeacherNotes key={teacher.id} id={teacher.id} notes={teacher.notes} />
            </Section>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
