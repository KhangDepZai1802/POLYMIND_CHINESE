import { PageHeader } from "@/components/shared/page-header";
import { B2CAccountCreateDialog } from "@/features/b2c/components/b2c-account-create-dialog";
import { B2CAccountDirectory } from "@/features/b2c/components/b2c-account-directory";
import { TeacherPermissionsDialog } from "@/features/b2c/components/teacher-permissions-dialog";
import { getB2CAccounts } from "@/features/b2c/server/account-queries";
import { readB2CPermissionAdminAction } from "@/features/b2c/server/permission-actions";
import { requireManager } from "@/lib/auth/session";

export const metadata = { title: "Tài khoản B2C" };
export const dynamic = "force-dynamic";

export default async function B2CPermissionsPage() {
  const actor = await requireManager();
  const [data, accounts] = await Promise.all([
    readB2CPermissionAdminAction(),
    actor.role === "super_admin" ? getB2CAccounts() : Promise.resolve(null),
  ]);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Tài khoản"
        description={
          actor.role === "super_admin"
            ? "Tạo tài khoản và quản lý quyền truy cập của giáo viên B2C."
            : "Quản lý quyền truy cập theo từng giáo viên."
        }
        action={
          actor.role === "super_admin" ? <B2CAccountCreateDialog /> : undefined
        }
      />
      <TeacherPermissionsDialog embedded initialData={data} />
      {accounts && <B2CAccountDirectory accounts={accounts} />}
    </div>
  );
}
