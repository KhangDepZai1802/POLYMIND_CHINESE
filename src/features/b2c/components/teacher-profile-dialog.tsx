"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/dates";
import type { Row } from "./teacher-dashboard";

const CLASS_STATUS: Record<string, string> = {
  planned: "Sắp khai giảng",
  active: "Đang học",
  paused: "Tạm dừng",
  completed: "Đã hoàn thành",
  cancelled: "Đã hủy",
};
const number = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
const percent = (value: number | null) =>
  value === null ? "—" : `${number.format(value)}%`;

function Fields({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-muted-foreground text-xs">{label}</dt>
          <dd className="mt-1 text-sm break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TeacherProfileDialog({
  row,
  month,
  specialty,
  actions,
  onClose,
}: {
  row: Row;
  month: string;
  specialty: string;
  actions?: ReactNode;
  onClose: () => void;
}) {
  const { teacher, assignedClasses } = row;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{teacher.full_name}</DialogTitle>
          <DialogDescription>Hồ sơ giáo viên · {specialty}</DialogDescription>
        </DialogHeader>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        <Fields
          items={[
            ["Điện thoại", teacher.phone || "—"],
            ["Email", teacher.email || "—"],
            ["Chuyên môn", specialty],
            [
              "Hình thức",
              teacher.employment_type === "full_time"
                ? "Fulltime"
                : teacher.employment_type === "part_time"
                  ? "Part-time"
                  : "Chưa cập nhật",
            ],
            [
              "Đơn giá / giờ",
              teacher.hourly_rate === null
                ? "Chưa cập nhật"
                : formatCurrency(teacher.hourly_rate),
            ],
            [
              `Lịch dạy tháng ${month.slice(5)}/${month.slice(0, 4)}`,
              row.teachingMonths.includes(month) ? "Có lịch dạy" : "Chưa có lịch",
            ],
          ]}
        />
        <section aria-labelledby="teacher-profile-classes">
          <h3 id="teacher-profile-classes" className="mb-2 text-sm font-semibold">
            Lớp phụ trách{row.classCount !== null && ` (${row.classCount})`}
          </h3>
          {assignedClasses.length ? (
            <ul className="divide-y rounded-lg border">
              {assignedClasses.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/b2c/classes/${c.id}`}
                      className="text-primary font-medium underline-offset-4 hover:underline"
                    >
                      {c.name}
                    </Link>
                    <p className="text-muted-foreground text-xs">
                      {c.code} · {c.schedule || "Chưa có lịch tuần"}
                    </p>
                  </div>
                  <p className="text-muted-foreground text-xs">
                    {c.studentCount} học viên · {CLASS_STATUS[c.status] ?? c.status}
                  </p>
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
        </section>
        <section aria-labelledby="teacher-profile-metrics">
          <h3 id="teacher-profile-metrics" className="mb-2 text-sm font-semibold">
            Chỉ số lũy kế
          </h3>
          <Fields
            items={[
              ["Sĩ số trung bình", row.averageSize === null ? "—" : number.format(row.averageSize)],
              ["Hết hạn rồi đóng tiếp", percent(row.renewalAfterExpiryRate)],
              ["Đóng từ 2 lần", percent(row.repeatPaymentRate)],
              ["Chi phí GV / doanh thu lớp", percent(row.costRatio)],
            ]}
          />
        </section>
      </DialogContent>
    </Dialog>
  );
}
