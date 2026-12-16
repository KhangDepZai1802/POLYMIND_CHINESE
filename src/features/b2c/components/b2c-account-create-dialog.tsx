"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { createB2CAccountAction } from "../server/account-actions";
import { SubmitButton } from "@/components/shared/submit-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormAction } from "@/lib/use-form-action";

export function B2CAccountCreateDialog() {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<"teacher" | "super_admin">("teacher");
  const [showPassword, setShowPassword] = useState(false);
  const { state, formAction } = useFormAction(createB2CAccountAction, {
    onSuccess: () => setOpen(false),
  });
  const errors = state.fieldErrors ?? {};

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" aria-hidden="true" />
          Tạo tài khoản
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Tạo tài khoản B2C</DialogTitle>
          <DialogDescription>
            Giáo viên được liên kết ngay với hồ sơ giảng dạy B2C. Quản trị viên
            có toàn bộ quyền hệ thống, gồm cả B2B.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <p
              role="alert"
              className="text-destructive border-destructive/30 rounded-lg border p-3 text-sm"
            >
              {state.error}
            </p>
          )}

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Vai trò *</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                {
                  value: "teacher" as const,
                  label: "Giáo viên",
                  hint: "Dạy các lớp B2C được phân công.",
                },
                {
                  value: "super_admin" as const,
                  label: "Quản trị viên",
                  hint: "Toàn quyền B2C, B2B và hệ thống.",
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-start gap-2 rounded-lg border p-3 text-sm"
                >
                  <input
                    type="radio"
                    name="account_role"
                    value={option.value}
                    checked={role === option.value}
                    onChange={() => setRole(option.value)}
                    className="mt-1"
                  />
                  <span>
                    <strong className="block">{option.label}</strong>
                    <span className="text-muted-foreground text-xs">
                      {option.hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            {errors.account_role && (
              <p className="text-destructive text-xs">{errors.account_role}</p>
            )}
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="b2c-account-name">Họ tên *</Label>
              <Input
                id="b2c-account-name"
                name="full_name"
                required
                maxLength={200}
              />
              {errors.full_name && (
                <p className="text-destructive text-xs">{errors.full_name}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="b2c-account-employment">
                Hình thức làm việc *
              </Label>
              <select
                id="b2c-account-employment"
                name="employment_type"
                required
                defaultValue=""
                className="border-input bg-background min-h-10 w-full rounded-md border px-3 text-sm"
              >
                <option value="" disabled>
                  Chọn hình thức
                </option>
                <option value="full_time">Full-time</option>
                <option value="part_time">Part-time</option>
              </select>
              {errors.employment_type && (
                <p className="text-destructive text-xs">
                  {errors.employment_type}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="b2c-account-username">Tên đăng nhập *</Label>
              <Input
                id="b2c-account-username"
                name="username"
                autoComplete="off"
                required
              />
              {errors.username && (
                <p className="text-destructive text-xs">{errors.username}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="b2c-account-password">Mật khẩu ban đầu *</Label>
              <Input
                id="b2c-account-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
              />
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(event) => setShowPassword(event.target.checked)}
                />
                Hiện mật khẩu
              </label>
              {errors.password && (
                <p className="text-destructive text-xs">{errors.password}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="b2c-account-phone">Số điện thoại</Label>
              <Input
                id="b2c-account-phone"
                name="phone"
                type="tel"
                maxLength={30}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="b2c-account-email">Email liên hệ</Label>
              <Input id="b2c-account-email" name="email" type="email" />
              {errors.email && (
                <p className="text-destructive text-xs">{errors.email}</p>
              )}
            </div>
          </div>

          {role === "teacher" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="b2c-account-specialization">Chuyên môn</Label>
                <Input
                  id="b2c-account-specialization"
                  name="specialization"
                  maxLength={1000}
                  placeholder="Ví dụ: HSK"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="b2c-account-rate">Đơn giá / giờ (VNĐ) *</Label>
                <Input
                  id="b2c-account-rate"
                  name="hourly_rate"
                  type="number"
                  min={0}
                  max={999999999999}
                  step={1}
                  required
                />
                {errors.hourly_rate && (
                  <p className="text-destructive text-xs">
                    {errors.hourly_rate}
                  </p>
                )}
              </div>
            </div>
          )}
          {role === "super_admin" && (
            <>
              <input type="hidden" name="specialization" value="" />
              <input type="hidden" name="hourly_rate" value="" />
            </>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Hủy
            </Button>
            <SubmitButton pendingText="Đang tạo…">Tạo tài khoản</SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
