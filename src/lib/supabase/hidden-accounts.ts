import "server-only";

import type { createAdminClient } from "./admin";

/**
 * Tài khoản kiểm thử không được hiện trên giao diện. RLS đã ẩn chúng với phiên
 * người dùng; chỉ danh sách đọc bằng service role mới cần lọc qua hàm này.
 */
export async function readHiddenAccountIds(
  admin: ReturnType<typeof createAdminClient>,
): Promise<Set<string>> {
  const { data, error } = await admin.rpc("read_hidden_account_ids" as never);
  if (error) console.error("read_hidden_account_ids", error);
  return new Set((data as string[] | null) ?? []);
}
