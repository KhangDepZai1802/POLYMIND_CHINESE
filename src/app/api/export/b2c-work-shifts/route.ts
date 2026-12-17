import { getCurrentUser } from "@/lib/auth/session";
import { MANAGER_ROLES } from "@/types/roles";
import { createWorkShiftXlsx } from "@/features/b2c/server/work-shift-export";
import { readWorkShifts } from "@/features/b2c/server/work-shift-queries";
import { permissionRpc } from "@/features/b2c/server/permission-rpc";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  const allowed = user && (
    MANAGER_ROLES.some((role) => role === user.role) ||
    (user.role === "teacher" && await permissionRpc<boolean>("can_manage_b2c_work_shifts").catch(() => false))
  );
  if (!allowed) {
    return new Response("Bạn không có quyền xuất bảng chấm công.", {
      status: user ? 403 : 401,
    });
  }
  const month = new URL(request.url).searchParams.get("month");
  if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return new Response("Tháng chấm công không hợp lệ.", { status: 400 });
  }
  const result = await readWorkShifts(month, false);
  const buffer = await createWorkShiftXlsx(
    result.summary,
    result.rows,
    Date.now(),
  );
  return new Response(buffer as BodyInit, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="cham-cong-b2c-${month}.xlsx"`,
      "Cache-Control": "private, no-store",
    },
  });
}
