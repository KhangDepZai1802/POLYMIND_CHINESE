import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SessionOffReport } from "@/features/session-reports/components/session-off-report";

const { reportOff, refresh } = vi.hoisted(() => ({ reportOff: vi.fn(), refresh: vi.fn() }));
vi.mock("@/features/session-reports/server/actions", () => ({ reportSessionOffAction: reportOff }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
const props = { sessionId: "cfb0dd24-b484-4430-a7aa-efb858181360", updatedAt: "2026-11-12T00:00:00Z" };

describe("Báo nghỉ lớp", () => {
  beforeEach(() => vi.clearAllMocks());
  it("requires reason and explicit confirmation; sends without teaching fields or attendance", async () => {
    const user = userEvent.setup();
    reportOff.mockResolvedValue({ success: "Đã báo nghỉ" });
    render(<SessionOffReport {...props} />);
    const submit = screen.getByRole("button", { name: "Gửi báo nghỉ" });
    expect(submit).toBeDisabled();
    await user.type(screen.getByRole("textbox", { name: /Lý do nghỉ/ }), "Lớp nghỉ theo thông báo ngân hàng");
    expect(submit).toBeDisabled();
    await user.click(screen.getByRole("checkbox"));
    await user.click(submit);
    expect(reportOff).toHaveBeenCalledWith({ sessionId: props.sessionId, expectedUpdatedAt: props.updatedAt,
      reason: "Lớp nghỉ theo thông báo ngân hàng", confirmed: true });
    expect(await screen.findByText("Nghỉ")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Gửi báo nghỉ" })).not.toBeInTheDocument();
    expect(refresh).toHaveBeenCalledOnce();
  });
  it("keeps reason and lets teacher retry after an error", async () => {
    const user = userEvent.setup();
    reportOff.mockResolvedValue({ error: "Buổi học vừa thay đổi. Vui lòng tải lại." });
    render(<SessionOffReport {...props} />);
    await user.type(screen.getByRole("textbox"), "Lớp nghỉ");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Gửi báo nghỉ" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Vui lòng tải lại");
    expect(screen.getByRole("textbox")).toHaveValue("Lớp nghỉ");
    expect(refresh).not.toHaveBeenCalled();
  });
  it("shows an existing off report even without attendance", () => {
    render(<SessionOffReport {...props} recordedReason="Ngân hàng báo nghỉ" />);
    expect(screen.getByText("Nghỉ")).toBeInTheDocument();
    expect(screen.getByText("Ngân hàng báo nghỉ")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
