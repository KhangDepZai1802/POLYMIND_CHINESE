import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const update = vi.hoisted(() => vi.fn());
vi.mock("@/features/b2c/server/actions", () => ({
  updateB2CEnrollmentAction: update,
}));
import { B2CStudentStatusDialog } from "@/features/b2c/components/student-status-dialog";

const props = {
  enrollmentId: "e1", fullName: "An", className: "HSK 4", status: "studying" as const,
  reason: null, programSlug: "tieng-trung", phone: "0900000000", salesperson: "Thy",
  enrollmentDate: "2026-01-01", learningStartDate: null, tuitionEndDate: null,
  customerSource: null, referrerName: null, learningGoal: null, certificateGoal: null,
};
beforeEach(() => {
  update.mockReset().mockResolvedValue({ success: "ok" });
});

it("sends the new attended count with its reason", async () => {
  const user = userEvent.setup();
  render(<B2CStudentStatusDialog {...props} attendedSessions={0} registeredSessions={24} />);
  await user.click(screen.getByRole("button", { name: "Sửa ghi danh An" }));
  const input = screen.getByLabelText("Số buổi đã học");
  expect(input).toHaveValue(0);
  await user.clear(input);
  await user.type(input, "7");
  await user.type(screen.getByLabelText("Lý do chỉnh số buổi *"), "Nhập số cũ");
  await user.click(screen.getByRole("button", { name: "Lưu" }));
  await waitFor(() => expect(update).toHaveBeenCalled());
  const form = update.mock.calls[0]![1] as FormData;
  expect(form.get("attended_sessions")).toBe("7");
  expect(form.get("attended_expected")).toBe("0");
  expect(form.get("attended_reason")).toBe("Nhập số cũ");
});

it("does not touch sessions when the count is unchanged", async () => {
  const user = userEvent.setup();
  render(<B2CStudentStatusDialog {...props} attendedSessions={3} registeredSessions={24} />);
  await user.click(screen.getByRole("button", { name: "Sửa ghi danh An" }));
  await user.click(screen.getByRole("button", { name: "Lưu" }));
  await waitFor(() => expect(update).toHaveBeenCalled());
  expect((update.mock.calls[0]![1] as FormData).has("attended_sessions")).toBe(false);
});

it("hides the field when the count is unknown", async () => {
  const user = userEvent.setup();
  render(<B2CStudentStatusDialog {...props} />);
  await user.click(screen.getByRole("button", { name: "Sửa ghi danh An" }));
  expect(screen.queryByLabelText("Số buổi đã học")).toBeNull();
});
