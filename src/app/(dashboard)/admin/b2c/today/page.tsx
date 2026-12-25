import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { TodayTasks } from "@/features/b2c/components/today-tasks";
import { TASK_GROUPS, type TaskGroup } from "@/features/b2c/domain/today-tasks";
import { getTodayTasks } from "@/features/b2c/server/today-tasks";

export const metadata: Metadata = { title: "Việc hôm nay" };
export const dynamic = "force-dynamic";

export default async function TodayPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [data, { group }] = await Promise.all([getTodayTasks(), searchParams]);
  const initialGroup =
    typeof group === "string" && Object.hasOwn(TASK_GROUPS, group)
      ? (group as TaskGroup)
      : "all";
  return (
    <>
      <PageHeader
        title="Việc cần xử lý hôm nay"
        description="Theo dõi lịch gọi lại, hạn học phí, lớp sắp kết thúc, điểm danh của trung tâm."
      />
      <TodayTasks key={initialGroup} {...data} initialGroup={initialGroup} />
    </>
  );
}
