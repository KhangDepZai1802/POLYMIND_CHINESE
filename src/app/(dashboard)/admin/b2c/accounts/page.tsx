import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { B2CAccountCreateDialog } from "@/features/b2c/components/b2c-account-create-dialog";
import { getB2CAccounts } from "@/features/b2c/server/account-queries";
import { ROLE_LABELS } from "@/types/roles";

export const metadata: Metadata = { title: "Tài khoản B2C" };

export default async function B2CAccountsPage() {
  const accounts = await getB2CAccounts();
  return (
    <div className="space-y-5">
      <PageHeader
        title="Tài khoản B2C"
        description="Cấp tài khoản giáo viên B2C hoặc quản trị viên toàn hệ thống. Chỉ quản trị viên hiện tại được tạo tài khoản mới."
        action={<B2CAccountCreateDialog />}
      />
      <p className="text-muted-foreground text-sm">
        Tài khoản giáo viên được liên kết với hồ sơ B2C. Quản trị viên có quyền
        trên cả B2C, B2B và hệ thống. Quản lý mật khẩu hoặc khóa tài khoản tại{" "}
        <Link
          className="text-primary underline"
          href="/admin/system?tab=accounts"
        >
          Quản trị & Audit
        </Link>
        .
      </p>
      <section
        aria-label="Danh sách tài khoản"
        className="grid gap-3 md:grid-cols-2 xl:grid-cols-3"
      >
        {accounts.map((account) => (
          <article
            key={account.id}
            className="bg-card min-w-0 rounded-xl border p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="font-semibold break-words">{account.full_name}</h2>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${account.is_active ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}
              >
                {account.is_active ? "Đang hoạt động" : "Đã khóa"}
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground text-xs">Vai trò</dt>
                <dd>{ROLE_LABELS[account.role]}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs">Hình thức</dt>
                <dd>
                  {account.employment_type === "full_time"
                    ? "Full-time"
                    : account.employment_type === "part_time"
                      ? "Part-time"
                      : "Chưa cập nhật"}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted-foreground text-xs">Tên đăng nhập</dt>
                <dd className="font-mono break-all">
                  {account.username ?? "—"}
                </dd>
              </div>
            </dl>
          </article>
        ))}
        {accounts.length === 0 && (
          <p className="text-muted-foreground rounded-xl border border-dashed p-5 text-sm">
            Chưa có tài khoản B2C nào được liên kết.
          </p>
        )}
      </section>
    </div>
  );
}
