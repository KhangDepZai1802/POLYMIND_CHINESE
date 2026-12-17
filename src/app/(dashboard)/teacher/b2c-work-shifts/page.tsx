import type { Metadata } from "next";
import { WorkShiftsPage } from "@/features/b2c/components/work-shifts-page";

export const metadata: Metadata = { title: "Quản lý ca làm & Chấm công" };

export default async function Page({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <WorkShiftsPage params={await searchParams} mine={false} delegated />;
}
