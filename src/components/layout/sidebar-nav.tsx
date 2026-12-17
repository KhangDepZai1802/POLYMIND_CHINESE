"use client";

import { usePathname } from "next/navigation";

import { Logo } from "@/components/shared/logo";
import { NavGroups } from "@/components/layout/nav-links";
import { ModuleSwitcher } from "@/components/layout/module-switcher";
import {
  getB2CNavigation,
  getXkldNavigation,
  getNavigationGroups,
} from "@/lib/permissions/navigation";
import { isManagerRole, ROLE_LABELS, type UserRole } from "@/types/roles";

// Client island: `getNavigation` trả về NavItem có `icon` là component
// (forwardRef). Nếu SidebarNav là Server Component thì việc truyền `items` sang
// client `NavLinks` sẽ ném "Functions cannot be passed to Client Components"
// (chỉ lộ ở prod build). Chạy client như MobileNav để icon không vượt ranh giới.
export function SidebarNav({
  role,
  hasAssignedClasses = false,
  canManageAdmissions = false,
  canManageCenterTuition = false,
  canManageB2CParents = false,
  canManageStudentData = false,
  canCreateTeacherAccounts = false,
  canManageWorkShifts = false,
}: {
  role: UserRole;
  hasAssignedClasses?: boolean;
  canManageAdmissions?: boolean;
  canManageCenterTuition?: boolean;
  canManageB2CParents?: boolean;
  canManageStudentData?: boolean;
  canCreateTeacherAccounts?: boolean;
  canManageWorkShifts?: boolean;
}) {
  const pathname = usePathname();
  const groups = pathname.startsWith("/workspace/xkld")
    ? [{ label: "Xuất khẩu lao động", items: getXkldNavigation(role) }]
    : isManagerRole(role) && pathname.startsWith("/admin/b2c")
      ? [{ label: "Lớp trung tâm", items: getB2CNavigation(role) }]
      : getNavigationGroups(role, { hasAssignedClasses, canManageAdmissions, canManageCenterTuition, canManageB2CParents, canManageStudentData, canCreateTeacherAccounts, canManageWorkShifts });

  return (
    <aside className="bg-card sticky top-0 hidden h-svh w-64 shrink-0 flex-col self-start border-r md:flex">
      {/* Xếp dọc chứ không đặt cạnh chữ: chữ ký thương hiệu nằm ngang, để cạnh
          nhãn vai trò thì bề ngang 216px của sidebar buộc phải bóp logo lại —
          đúng thứ đang làm nó khó nhìn. Chữ "POLYMIND" rời đã bỏ vì bản thân
          logo đã là chữ đó. */}
      <div className="flex flex-col gap-2 border-b px-5 py-4">
        <div className="flex items-center gap-2">
          {isManagerRole(role) && <ModuleSwitcher role={role} />}
          <Logo height={36} priority />
        </div>
        <div className="flex items-center gap-2">
          {/* Điểm nhấn cam thương hiệu — dùng tiết chế bên cạnh xanh chủ đạo. */}
          <span
            className="bg-brand-orange h-1 w-6 shrink-0 rounded-full"
            aria-hidden
          />
          <p className="text-muted-foreground truncate text-sm">
            {ROLE_LABELS[role]}
          </p>
        </div>
      </div>

      <nav
        aria-label="Điều hướng chính"
        className="flex-1 space-y-1 overflow-y-auto p-3"
      >
        <NavGroups groups={groups} />
      </nav>
    </aside>
  );
}
