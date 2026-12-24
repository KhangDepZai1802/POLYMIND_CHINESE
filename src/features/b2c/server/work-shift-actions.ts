"use server";

import { z } from "zod";
import { requireRole, requireTeaching } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { permissionRpc } from "./permission-rpc";
import { revalidateB2CViews } from "./revalidate-views";

const shiftInput = z.object({
  date: z.iso.date(),
  start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
});

export async function saveAdminWorkShift(input: unknown) {
  await requireRole("super_admin", "teacher");
  const parsed = shiftInput
    .extend({
      id: z.uuid().nullable(),
      teacherId: z.uuid(),
      actual: z
        .object({
          in: shiftInput.shape.start,
          out: shiftInput.shape.end,
          reason: z.string().trim().min(1).max(1000),
        })
        .optional(),
    })
    .safeParse(input);
  if (!parsed.success || parsed.data.end <= parsed.data.start) {
    return { error: "Chọn giáo viên, ngày và giờ ca hợp lệ." };
  }
  const { id, teacherId, date, start, end, actual } = parsed.data;
  if (actual && (id || actual.out <= actual.in)) {
    return { error: "Giờ ra thực tế phải sau giờ vào thực tế của ca bổ sung." };
  }
  try {
    await permissionRpc("save_b2c_admin_work_shift", {
      p_id: id,
      p_teacher_id: teacherId,
      p_starts_at: new Date(`${date}T${start}:00+07:00`).toISOString(),
      p_ends_at: new Date(`${date}T${end}:00+07:00`).toISOString(),
      ...(actual && {
        p_check_in_at: new Date(`${date}T${actual.in}:00+07:00`).toISOString(),
        p_check_out_at: new Date(
          `${date}T${actual.out}:00+07:00`,
        ).toISOString(),
        p_reason: actual.reason,
      }),
    });
    revalidateB2CViews();
    return { success: id ? "Đã sửa ca làm." : "Đã thêm ca làm." };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Không lưu được ca làm.",
    };
  }
}

export async function archiveAdminWorkShift(input: unknown) {
  await requireRole("super_admin", "teacher");
  const parsed = z
    .object({ id: z.uuid(), reason: z.string().trim().min(1).max(1000) })
    .safeParse(input);
  if (!parsed.success) return { error: "Nhập lý do xóa ca làm hợp lệ." };
  try {
    await permissionRpc("archive_b2c_admin_work_shift", {
      p_id: parsed.data.id,
      p_reason: parsed.data.reason,
    });
    revalidateB2CViews();
    return { success: "Đã xóa ca làm khỏi lịch và tổng công." };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Không xóa được ca làm.",
    };
  }
}

function saveWorkShift({ date, start, end }: z.infer<typeof shiftInput>) {
  return permissionRpc("register_b2c_work_shift", {
    p_starts_at: new Date(`${date}T${start}:00+07:00`).toISOString(),
    p_ends_at: new Date(`${date}T${end}:00+07:00`).toISOString(),
  });
}

export async function registerWorkShift(input: unknown) {
  await requireTeaching();
  const parsed = shiftInput.safeParse(input);
  if (!parsed.success) return { error: "Chọn ngày và giờ ca hợp lệ." };
  const { date, start, end } = parsed.data;
  if (end <= start) return { error: "Giờ kết thúc phải sau giờ bắt đầu." };
  try {
    await saveWorkShift({ date, start, end });
    revalidateB2CViews();
    return { success: "Đã đăng ký ca làm." };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Không đăng ký được ca." };
  }
}

/**
 * Đăng ký nhiều ca một lần. Nhận `{ shifts: [{ date, start, end }] }` (mỗi ca
 * một ngày/giờ riêng) hoặc dạng cũ `{ dates, start, end }`. Ca lỗi không chặn
 * các ca còn lại.
 */
export async function registerWorkShifts(input: unknown) {
  await requireTeaching();
  const parsed = z
    .union([
      z.object({ shifts: z.array(shiftInput).min(1).max(100) }),
      z.object({
        dates: z.array(z.iso.date()).min(1).max(36),
        start: shiftInput.shape.start,
        end: shiftInput.shape.end,
      }),
    ])
    .safeParse(input);
  const list = !parsed.success
    ? []
    : "shifts" in parsed.data
      ? parsed.data.shifts
      : parsed.data.dates.map((date) => ({
          date,
          start: (parsed.data as { start: string }).start,
          end: (parsed.data as { end: string }).end,
        }));
  if (!list.length || list.some(({ start, end }) => end <= start))
    return { saved: 0, failed: [], error: "Chọn ngày và giờ ca hợp lệ." };

  const unique = [
    ...new Map(
      list.map((shift) => [`${shift.date} ${shift.start} ${shift.end}`, shift]),
    ),
  ]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, shift]) => shift);
  const failed: { date: string; start: string; end: string; reason: string }[] =
    [];
  let saved = 0;
  for (const shift of unique) {
    try {
      await saveWorkShift(shift);
      saved++;
    } catch (error) {
      failed.push({
        ...shift,
        reason:
          error instanceof Error ? error.message : "Không đăng ký được ca.",
      });
    }
  }
  if (saved) revalidateB2CViews();
  return { saved, failed };
}

export async function cancelWorkShift(id: string) {
  await requireTeaching();
  if (!z.uuid().safeParse(id).success) return { error: "Ca không hợp lệ." };
  try {
    await permissionRpc("cancel_b2c_work_shift", { p_id: id });
    revalidateB2CViews();
    return { success: "Đã hủy ca." };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Không hủy được ca." };
  }
}

export async function priceWorkShift(id: string, rate: string) {
  await requireRole("super_admin", "academic_manager", "teacher");
  const parsed = z
    .object({
      id: z.uuid(),
      rate: z.coerce.number().int().min(0).max(999999999999),
    })
    .safeParse({ id, rate });
  if (!parsed.success || !rate.trim()) return { error: "Nhập đơn giá hợp lệ." };
  try {
    await permissionRpc("price_b2c_work_shift", {
      p_id: parsed.data.id,
      p_rate: parsed.data.rate,
    });
    revalidateB2CViews();
    return { success: "Đã cập nhật đơn giá ca." };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Không cập nhật được đơn giá.",
    };
  }
}

export async function shiftPhotoTicket(
  id: string,
  kind: "in" | "out",
  mime: string,
  size: number,
) {
  const actor = await requireTeaching();
  if (
    !z.uuid().safeParse(id).success ||
    !["in", "out"].includes(kind) ||
    !["image/jpeg", "image/png", "image/webp"].includes(mime) ||
    !Number.isSafeInteger(size) ||
    size < 1 ||
    size > 5242880
  )
    return { error: "Chọn ảnh JPG, PNG hoặc WebP tối đa 5 MB." };
  const client = await createClient();
  const { data: allowed, error: permissionError } = await client.rpc(
    "can_check_b2c_shift" as never,
    { p_id: id } as never,
  );
  if (permissionError || !allowed)
    return { error: "Bạn không có quyền chấm ca này." };
  const ext =
    mime === "image/jpeg" ? "jpg" : mime === "image/png" ? "png" : "webp";
  const path = `${id}/${actor.id}/${kind}/${crypto.randomUUID()}.${ext}`;
  const { data, error } = await client.storage
    .from("b2c-shift-photos")
    .createSignedUploadUrl(path);
  if (error || !data) return { error: "Không tạo được liên kết tải ảnh." };
  return { path: data.path, token: data.token };
}

const checkpoint = z.object({
  id: z.uuid(),
  kind: z.enum(["in", "out"]),
  photo: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().min(0).max(10000),
});
export async function recordShiftCheckpoint(input: unknown) {
  await requireTeaching();
  const parsed = checkpoint.safeParse(input);
  if (!parsed.success) return { error: "Dữ liệu chấm công không hợp lệ." };
  const v = parsed.data;
  try {
    await permissionRpc("check_b2c_work_shift", {
      p_id: v.id,
      p_kind: v.kind,
      p_photo: v.photo,
      p_latitude: v.latitude,
      p_longitude: v.longitude,
      p_accuracy: v.accuracy,
    });
    revalidateB2CViews();
    return { success: "Đã ghi nhận chấm công." };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Không chấm công được." };
  }
}
