import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), revalidate: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ requireTeaching: vi.fn() }));
vi.mock("@/features/b2c/server/permission-rpc", () => ({ permissionRpc: mocks.rpc }));
vi.mock("@/features/b2c/server/revalidate-views", () => ({ revalidateB2CViews: mocks.revalidate }));
import { archiveCenterRecordAction } from "@/features/b2c/server/archive-actions";

const id = "b3b0c1de-1111-4111-8111-111111111111";
beforeEach(() => vi.clearAllMocks());

it.each([
  ["student", "archive_b2c_center_record"],
  ["package", "archive_b2c_center_record"],
  ["class", "delete_b2c_unused_record"],
  ["meeting", "delete_b2c_unused_record"],
  ["enrollment", "delete_b2c_unused_record"],
  ["assessment", "delete_b2c_unused_record"],
])("routes %s to %s", async (entity, rpc) => {
  expect(await archiveCenterRecordAction({ entity, id, reason: " Nhầm " })).toEqual({ success: true });
  expect(mocks.rpc).toHaveBeenCalledWith(rpc, { p_entity: entity, p_id: id, p_reason: "Nhầm" });
  expect(mocks.revalidate).toHaveBeenCalledOnce();
});

it("requires a reason and a known record type", async () => {
  expect(await archiveCenterRecordAction({ entity: "class", id, reason: " " })).toHaveProperty("error");
  expect(await archiveCenterRecordAction({ entity: "teacher", id, reason: "x" })).toHaveProperty("error");
  expect(mocks.rpc).not.toHaveBeenCalled();
});
