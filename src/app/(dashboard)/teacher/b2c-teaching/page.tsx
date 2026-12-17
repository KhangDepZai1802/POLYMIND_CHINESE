import type { Metadata } from "next";
import { B2CTeachingPage } from "@/features/b2c/components/teaching-page";
import { WorkShiftsPage } from "@/features/b2c/components/work-shifts-page";
export const metadata: Metadata = { title: "Chấm công" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return params.view === "legacy"
    ? <B2CTeachingPage params={params} mine={true} />
    : <WorkShiftsPage params={params} mine={true} />;
}
