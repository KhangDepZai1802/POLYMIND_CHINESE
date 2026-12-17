import type { Metadata } from "next";
import { B2CTeachingPage } from "@/features/b2c/components/teaching-page";
import { WorkShiftsPage } from "@/features/b2c/components/work-shifts-page";
export const metadata: Metadata = { title: "Ca làm & Chấm công B2C" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return params.view === "legacy" || params.view === "legacy-summary"
    ? <B2CTeachingPage params={params} mine={false} />
    : <WorkShiftsPage params={params} mine={false} />;
}
