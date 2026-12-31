import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ archive: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock("@/features/b2c/server/archive-actions", () => ({ archiveCenterRecordAction: mocks.archive }));
vi.mock("@/features/b2c/components/student-status-dialog", () => ({ B2CStudentStatusDialog: () => null }));
vi.mock("@/features/b2c/components/enrollment-lifecycle-dialog", () => ({ EnrollmentLifecycleDialog: () => null }));
vi.mock("@/features/b2c/components/student-account-dialog", () => ({ B2CStudentAccountDialog: () => null }));
import { StudentDashboardTable } from "@/features/b2c/components/student-dashboard-table";
import type { StudentListRow } from "@/features/b2c/domain/student-dashboard";

const row = (id: string, name: string): StudentListRow => ({
  id: `row-${id}`, enrollment: null, classInfo: null,
  student: {
    id, code: `HV-${id}`, full_name: name, phone: null, email: null, date_of_birth: null, birth_year: null,
    address: null, customer_source: null, referrer_name: null, guardianName: null,
  },
});
const rows = [row("s1", "An"), row("s2", "Bình")];
beforeEach(() => vi.clearAllMocks());

it("archives the chosen student with a reason", async () => {
  mocks.archive.mockResolvedValue({ success: true });
  const user = userEvent.setup();
  render(<StudentDashboardTable rows={rows} />);
  await user.click(screen.getByRole("button", { name: "Xóa học viên Bình" }));
  const dialog = screen.getByRole("dialog");
  expect(within(dialog).getByText(/Bình · HV-s2/)).toBeInTheDocument();
  expect(mocks.archive).not.toHaveBeenCalled();
  await user.type(within(dialog).getByLabelText("Lý do xóa"), "Nhập trùng");
  await user.click(within(dialog).getByRole("button", { name: "Xác nhận xóa" }));
  await waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
  expect(mocks.archive).toHaveBeenCalledWith({ entity: "student", id: "s2", reason: "Nhập trùng" });
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("keeps the dialog open when deletion is refused", async () => {
  mocks.archive.mockResolvedValue({ error: "Không có quyền" });
  const user = userEvent.setup();
  render(<StudentDashboardTable rows={rows} />);
  await user.click(screen.getByRole("button", { name: "Xóa học viên An" }));
  await user.type(screen.getByLabelText("Lý do xóa"), "Nhập trùng");
  await user.click(screen.getByRole("button", { name: "Xác nhận xóa" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Không có quyền");
  expect(mocks.refresh).not.toHaveBeenCalled();
});

it("has no delete action in the compact popup", () => {
  render(<StudentDashboardTable rows={rows} compact />);
  expect(screen.queryByRole("button", { name: /Xóa học viên/ })).toBeNull();
});
