import { createClient } from "@/lib/supabase/server";
import { dateKeyInVN } from "@/lib/dates";
import { permissionRpc } from "./permission-rpc";

export type WorkShift = {
  id: string;
  teacher_id: string;
  teacher_name: string;
  starts_at: string;
  ends_at: string;
  check_in_at: string | null;
  check_out_at: string | null;
  manual_checkpoints?: boolean;
  check_in_photo: string | null;
  check_out_photo: string | null;
  check_in_latitude: number | null;
  check_in_longitude: number | null;
  check_out_latitude: number | null;
  check_out_longitude: number | null;
  work_hours: number;
  salary?: number;
  hourly_rate?: number | null;
};
export type WorkShiftSummary = {
  teacher_id: string;
  teacher_name: string;
  shifts: number;
  completed: number;
  hours: number;
  salary?: number;
};
type WorkShifts = { rows: WorkShift[]; summary: WorkShiftSummary[] };

export function summarizeShiftAttendance(rows: WorkShift[], now: number) {
  const attendance = new Map<
    string,
    { days: Set<string>; late: number; missedIn: number; missedOut: number }
  >();
  for (const row of rows) {
    const stats = attendance.get(row.teacher_id) ?? {
      days: new Set<string>(),
      late: 0,
      missedIn: 0,
      missedOut: 0,
    };
    if (row.check_in_at && row.check_out_at)
      stats.days.add(dateKeyInVN(row.starts_at));
    if (
      row.check_in_at &&
      Date.parse(row.check_in_at) > Date.parse(row.starts_at)
    )
      stats.late++;
    if (Date.parse(row.ends_at) <= now) {
      if (!row.check_in_at) stats.missedIn++;
      else if (!row.check_out_at) stats.missedOut++;
    }
    attendance.set(row.teacher_id, stats);
  }
  return attendance;
}

export function readWorkShifts(month: string, mine: boolean) {
  return permissionRpc<WorkShifts>("read_b2c_work_shifts", {
    p_month: `${month}-01`,
    p_mine: mine,
  });
}

export async function signWorkShiftPhotos(rows: WorkShift[]) {
  const paths = rows.flatMap((row) =>
    [row.check_in_photo, row.check_out_photo].filter((path): path is string =>
      Boolean(path),
    ),
  );
  if (!paths.length) return new Map<string, string>();

  const client = await createClient();
  const { data } = await client.storage
    .from("b2c-shift-photos")
    .createSignedUrls(paths, 300);
  return new Map(
    (data ?? [])
      .filter((item) => item.signedUrl)
      .map((item) => [item.path, item.signedUrl]),
  );
}
