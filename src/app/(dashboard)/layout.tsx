import { permissionRpc } from "@/features/b2c/server/permission-rpc";
import { Suspense } from "react";

import { MobileNav } from "@/components/layout/mobile-nav";
import { ModuleSwitcher } from "@/components/layout/module-switcher";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { UserMenu } from "@/components/layout/user-menu";
import { TeacherHeaderSearch } from "@/components/layout/teacher-header-search";
import { Logo } from "@/components/shared/logo";
import { NavProgress } from "@/components/shared/nav-progress";
import { ConfirmationProvider } from "@/components/shared/confirmation-provider";
import { Toaster } from "@/components/ui/sonner";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { getNotificationBellData } from "@/features/notifications/server/queries";
import { hasAssignedClasses, requireUser } from "@/lib/auth/session";
import { isManagerRole } from "@/types/roles";
import type { UserRole } from "@/types/roles";

async function DashboardNotificationBell({ role }: { role: UserRole }) {
  const { unreadCount } = await getNotificationBellData();
  return <NotificationBell role={role} unreadCount={unreadCount} />;
}

/**
 * Trang đã đăng nhập KHÔNG được cache/ISR.
 *
 * Cache một trang authenticated là rủi ro rò session: user B có thể nhận lại
 * HTML đã render cho user A.
 */
export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  // Chỉ tốn round-trip với giáo vụ — hàm tự trả false ngay cho ba role kia.
  const showAssignedClassesBranch = await hasAssignedClasses(user);
  const canManageAdmissions = user.role === "teacher"
    ? await permissionRpc<boolean>("has_b2c_permission", { p_key: "manage_admissions" }).catch(() => false)
    : false;
  const canManageStudentData = user.role === "teacher"
    ? await permissionRpc<boolean>("has_b2c_permission", { p_key: "manage_center_student_data" }).catch(() => false)
    : false;
  const canManageB2CParents = user.role === "teacher"
    ? await permissionRpc<boolean>("can_manage_b2c_parents").catch(() => false)
    : false;
  const canManageCenterTuition = user.role === "teacher"
    ? await permissionRpc<boolean>("has_b2c_permission", { p_key: "manage_center_tuition" }).catch(() => false)
    : false;
  const canCreateTeacherAccounts = user.role === "teacher"
    ? await permissionRpc<boolean>("can_create_b2c_teacher_accounts").catch(() => false)
    : false;
  const canManageWorkShifts = user.role === "teacher"
    ? await permissionRpc<boolean>("can_manage_b2c_work_shifts").catch(() => false)
    : false;

  return (
    <ConfirmationProvider>
      <div className="bg-surface-page flex min-h-screen" data-dashboard-shell>
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        <a
          href="#noi-dung-chinh"
          data-dashboard-chrome
          className="bg-background text-foreground focus:ring-ring fixed top-2 left-2 z-50 -translate-y-20 rounded-md px-4 py-3 font-medium shadow-lg focus:translate-y-0 focus:ring-2 focus:outline-none"
        >
          Bỏ qua điều hướng
        </a>
        <div className="contents" data-dashboard-chrome>
          <SidebarNav
            role={user.role}
            hasAssignedClasses={showAssignedClassesBranch}
            canManageAdmissions={canManageAdmissions}
            canManageCenterTuition={canManageCenterTuition}
            canManageB2CParents={canManageB2CParents}
            canManageStudentData={canManageStudentData}
            canCreateTeacherAccounts={canCreateTeacherAccounts}
            canManageWorkShifts={canManageWorkShifts}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <header
            className="bg-card sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b px-4 md:px-6"
            data-dashboard-chrome
          >
            {/* Header di động cao 64px: logo 28px là mức lớn nhất còn chừa
                được lề thở trên dưới. Chữ "POLYMIND" rời đã bỏ — logo đã là
                chữ đó, để cả hai thì trên màn 360px không đủ chỗ cho chuông
                thông báo và menu người dùng bên phải. */}
            <div className="flex min-w-0 items-center gap-2 md:hidden">
              <MobileNav
                role={user.role}
                hasAssignedClasses={showAssignedClassesBranch}
            canManageAdmissions={canManageAdmissions}
            canManageCenterTuition={canManageCenterTuition}
            canManageB2CParents={canManageB2CParents}
            canManageStudentData={canManageStudentData}
            canCreateTeacherAccounts={canCreateTeacherAccounts}
            canManageWorkShifts={canManageWorkShifts}
              />
              {isManagerRole(user.role) && <ModuleSwitcher role={user.role} />}
              <Logo height={28} priority />
            </div>

            <TeacherHeaderSearch />

            <div className="flex items-center gap-1">
              <Suspense fallback={<span className="size-10 animate-pulse rounded-md bg-muted" aria-label="Đang tải thông báo" />}>
                <DashboardNotificationBell role={user.role} />
              </Suspense>
              <UserMenu
                fullName={user.fullName}
                email={user.email}
                role={user.role}
              />
            </div>
          </header>

          <main
            id="noi-dung-chinh"
            tabIndex={-1}
            className="flex-1 p-4 md:p-6"
            data-dashboard-main
          >
            {children}
          </main>

          <div className="contents" data-dashboard-chrome>
            <SiteFooter className="border-t pb-6" />
          </div>
        </div>

        <Toaster position="top-center" richColors />
      </div>
    </ConfirmationProvider>
  );
}
