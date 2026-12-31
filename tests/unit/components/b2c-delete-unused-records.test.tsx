import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ archive: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock("@/features/b2c/server/archive-actions", () => ({ archiveCenterRecordAction: mocks.archive }));
import { DeleteCenterRecord } from "@/features/b2c/components/delete-center-record";
import { ClassWorkspaceRefreshContext } from "@/features/b2c/components/class-workspace-refresh";

beforeEach(() => vi.clearAllMocks());

it.each([
  ["class", "Xóa lớp X"],
  ["meeting", "Xóa buổi học X"],
  ["enrollment", "Xóa học viên khỏi lớp X"],
  ["assessment", "Xóa bài kiểm tra X"],
] as const)("deletes a %s with a reason and refreshes the class popup", async (entity, button) => {
  mocks.archive.mockResolvedValue({ success: true });
  const popup = vi.fn(), deleted = vi.fn(), user = userEvent.setup();
  render(<ClassWorkspaceRefreshContext.Provider value={popup}><DeleteCenterRecord entity={entity} id="id-1" name="X" onDeleted={deleted} /></ClassWorkspaceRefreshContext.Provider>);
  await user.click(screen.getByRole("button", { name: button }));
  expect(mocks.archive).not.toHaveBeenCalled();
  await user.type(screen.getByLabelText("Lý do xóa"), "Nhập nhầm");
  await user.click(screen.getByRole("button", { name: "Xác nhận xóa" }));
  await waitFor(() => expect(popup).toHaveBeenCalledOnce());
  expect(deleted).toHaveBeenCalledOnce();
  expect(mocks.refresh).toHaveBeenCalledOnce();
  expect(mocks.archive).toHaveBeenCalledWith({ entity, id: "id-1", reason: "Nhập nhầm" });
});

it("shows why a used record cannot be deleted", async () => {
  mocks.archive.mockResolvedValue({ error: "Buổi đã có điểm danh nên không xóa được." });
  const popup = vi.fn(), user = userEvent.setup();
  render(<ClassWorkspaceRefreshContext.Provider value={popup}><DeleteCenterRecord entity="meeting" id="m" name="X" /></ClassWorkspaceRefreshContext.Provider>);
  await user.click(screen.getByRole("button", { name: "Xóa buổi học X" }));
  await user.type(screen.getByLabelText("Lý do xóa"), "Nhập nhầm");
  await user.click(screen.getByRole("button", { name: "Xác nhận xóa" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Buổi đã có điểm danh");
  expect(popup).not.toHaveBeenCalled();
});
