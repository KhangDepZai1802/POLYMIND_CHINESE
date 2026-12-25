import type { Metadata } from "next";
import { getStudentDashboard } from "@/features/b2c/server/student-dashboard";
import { StudentDashboard } from "@/features/b2c/components/student-dashboard";
import { requireManager } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Học viên" };
export default async function B2CStudentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const actor = await requireManager();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 200) : "";
  return (
    <StudentDashboard
      key={query}
      initialQuery={query}
      data={await getStudentDashboard()}
      canViewHistory={actor.role === "super_admin"}
      canManageAccounts={actor.role === "super_admin"}
    />
  );
}
