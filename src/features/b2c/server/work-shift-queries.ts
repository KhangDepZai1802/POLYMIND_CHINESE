import { createClient } from "@/lib/supabase/server";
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
type WorkShiftSummary = {
  teacher_id: string;
  teacher_name: string;
  shifts: number;
  completed: number;
  hours: number;
  salary?: number;
};
type WorkShifts = { rows: WorkShift[]; summary: WorkShiftSummary[] };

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
  const { data } = await client.storage.from("b2c-shift-photos").createSignedUrls(paths, 300);
  return new Map((data ?? []).filter((item) => item.signedUrl).map((item) => [item.path, item.signedUrl]));
}
