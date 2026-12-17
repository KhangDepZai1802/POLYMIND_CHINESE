import "server-only";
import ExcelJS from "exceljs";
import { dateKeyInVN, formatTime } from "@/lib/dates";
import type { WorkShift, WorkShiftSummary } from "./work-shift-queries";
import { summarizeShiftAttendance } from "./work-shift-queries";

export async function createWorkShiftXlsx(
  summary: WorkShiftSummary[],
  rows: WorkShift[],
  now: number,
) {
  const workbook = new ExcelJS.Workbook();
  const totals = workbook.addWorksheet("Tổng hợp");
  const details = workbook.addWorksheet("Chi tiết ca");
  totals.addRow([
    "Giáo viên",
    "Tổng ca",
    "Hoàn tất",
    "Giờ thực tế",
    "Ngày có công",
    "Đi trễ",
    "Thiếu check-in",
    "Thiếu check-out",
    "Tiền công (VND)",
  ]);
  const attendance = summarizeShiftAttendance(rows, now);
  for (const item of summary) {
    const stats = attendance.get(item.teacher_id);
    totals.addRow([
      item.teacher_name,
      Number(item.shifts),
      Number(item.completed),
      Number(item.hours),
      stats?.days.size ?? 0,
      stats?.late ?? 0,
      stats?.missedIn ?? 0,
      stats?.missedOut ?? 0,
      Number(item.salary ?? 0),
    ]);
  }
  details.addRow([
    "Giáo viên",
    "Ngày ca",
    "Bắt đầu",
    "Kết thúc",
    "Check-in",
    "Check-out",
    "Giờ thực tế",
    "Tiền công (VND)",
    "Nguồn",
  ]);
  for (const row of rows) {
    details.addRow([
      row.teacher_name,
      dateKeyInVN(row.starts_at),
      formatTime(row.starts_at),
      formatTime(row.ends_at),
      row.check_in_at ? formatTime(row.check_in_at) : "",
      row.check_out_at ? formatTime(row.check_out_at) : "",
      Number(row.work_hours),
      row.hourly_rate == null ? null : Number(row.salary ?? 0),
      row.manual_checkpoints ? "Admin bổ sung" : "Đăng ký ca",
    ]);
  }
  for (const sheet of [totals, details]) {
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.autoFilter = `A1:I${sheet.rowCount}`;
    sheet.getRow(1).font = { bold: true };
    sheet.columns.forEach((column, index) => {
      column.width = index === 0 ? 29 : 19;
    });
  }
  return workbook.xlsx.writeBuffer();
}
