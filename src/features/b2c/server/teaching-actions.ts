"use server";
import { revalidateB2CViews } from "./revalidate-views";
import { z } from "zod";
import { requireManager, requireTeaching, requireRole } from "@/lib/auth/session";
import { permissionRpc } from "./permission-rpc";
import { type ActionState } from "@/lib/action-state";
export async function archiveTeachingSessionAction(input: unknown) {
  await requireRole("super_admin");
  const parsed = z.object({ id: z.uuid(), reason: z.string().trim().min(1).max(1000) }).safeParse(input);
  if (!parsed.success) return { error: "Chọn buổi dạy và nhập lý do xóa." };
  try {
    await permissionRpc("archive_b2c_teaching_session", { p_id: parsed.data.id, p_reason: parsed.data.reason });
    revalidateB2CViews();
    return { success: true };
  } catch (e) { return { error: e instanceof Error ? e.message : "Không xóa được buổi dạy." }; }
}
export async function reverseGeocodeCheckpoint(
  latitude: number,
  longitude: number,
) {
  await requireTeaching();
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  try {
    const url = new URL("https://nominatim.openstreetmap.org/reverse");
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("lat", String(latitude));
    url.searchParams.set("lon", String(longitude));
    url.searchParams.set("accept-language", "vi");
    const response = await fetch(url, {
      headers: { "User-Agent": "Polymind-Teacher-Checkin/1.0" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const result = (await response.json()) as { display_name?: unknown };
    return typeof result.display_name === "string"
      ? result.display_name.slice(0, 180)
      : null;
  } catch {
    return null;
  }
}
export async function prepareMeetingCheckin(id: string) {
  await requireTeaching();
  void id;
  return { error: "Chấm công B2C đã chuyển sang ca làm tự đăng ký." };
}
export async function prepareWeeklyCheckin(id: string) {
  await requireTeaching();
  void id;
  return { error: "Chấm công B2C đã chuyển sang ca làm tự đăng ký." };
}
export async function priceTeachingSession(form: FormData) {
  await requireManager();
  const input = z
    .object({
      id: z.uuid(),
      rate: z.coerce.number().int().min(0).max(999999999999),
    })
    .safeParse(Object.fromEntries(form));
  if (!input.success || !String(form.get("rate") ?? "").trim())
    return { error: "Nhập đơn giá hợp lệ." };
  try {
    await permissionRpc("price_b2c_teaching_session", {
      p_id: input.data.id,
      p_rate: input.data.rate,
    });
    revalidateB2CViews();
    return { success: "Đã cập nhật đơn giá cho buổi dạy." };
  } catch {
    return {
      error:
        "Không lưu được đơn giá. Buổi có thể đã được cập nhật; vui lòng tải lại.",
    };
  }
}
export async function createTeachingSessionAction(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  await requireManager();
  void form;
  return { error: "Giờ công B2C hiện ghi nhận qua ca giáo viên tự đăng ký." };
}
export async function teachingPhotoTicket(
  id: string,
  kind: "in" | "out",
  mime: string,
  size: number,
) {
  await requireTeaching();
  void id; void kind; void mime; void size;
  return { error: "Chấm công B2C đã chuyển sang ca làm tự đăng ký." };
}
export async function recordTeachingCheckpoint(input: unknown) {
  await requireTeaching();
  void input;
  return { error: "Chấm công B2C đã chuyển sang ca làm tự đăng ký." };
}
