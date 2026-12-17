"use server";

import { z } from "zod";
import { requireManager, requireTeaching } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { permissionRpc } from "./permission-rpc";
import { revalidateB2CViews } from "./revalidate-views";

const shiftInput = z.object({
  date: z.iso.date(),
  start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
});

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

export async function registerWorkShifts(input: unknown) {
  await requireTeaching();
  const parsed = z
    .object({
      dates: z.array(z.iso.date()).min(1).max(36),
      start: shiftInput.shape.start,
      end: shiftInput.shape.end,
    })
    .safeParse(input);
  if (!parsed.success || parsed.data.end <= parsed.data.start)
    return { saved: 0, failed: [], error: "Chọn ngày và giờ ca hợp lệ." };

  const { dates, start, end } = parsed.data;
  const failed: { date: string; reason: string }[] = [];
  let saved = 0;
  for (const date of [...new Set(dates)].sort()) {
    try {
      await saveWorkShift({ date, start, end });
      saved++;
    } catch (error) {
      failed.push({
        date,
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
  await requireManager();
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
