import { z } from "zod";
import { adminPasswordSchema, usernameSchema } from "@/features/users/schema";

const nullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null);

export const b2cAccountCreateSchema = z
  .object({
    username: usernameSchema,
    password: adminPasswordSchema,
    full_name: z.string().trim().min(2, "Nhập họ tên").max(200),
    account_role: z.enum(["teacher", "super_admin"]),
    employment_type: z.enum(["full_time", "part_time"]),
    phone: nullableText(30),
    email: z
      .union([
        z.literal(""),
        z.email({ message: "Email liên hệ không hợp lệ" }),
      ])
      .transform((value) => value || null),
    specialization: nullableText(1000),
    hourly_rate: z.preprocess(
      (value) => (value === "" || value == null ? null : value),
      z.coerce
        .number()
        .int("Đơn giá phải là số nguyên VNĐ")
        .min(0, "Đơn giá không được âm")
        .max(999999999999, "Đơn giá quá lớn")
        .nullable(),
    ),
  })
  .refine(
    (value) => value.account_role !== "teacher" || value.hourly_rate !== null,
    { path: ["hourly_rate"], message: "Nhập đơn giá / giờ cho giáo viên" },
  );
