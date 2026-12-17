import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { WorkShiftRegistration } from "@/features/b2c/components/work-shift-registration";

const mocks = vi.hoisted(() => ({ register: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock("@/features/b2c/server/work-shift-actions", () => ({
  registerWorkShifts: mocks.register,
  cancelWorkShift: vi.fn(),
  priceWorkShift: vi.fn(),
}));

it("previews a work week and retries only the dates that failed", async () => {
  mocks.register
    .mockResolvedValueOnce({ saved: 4, failed: [{ date: "2026-12-22", reason: "Ca bị trùng." }] })
    .mockResolvedValueOnce({ saved: 1, failed: [] });
  render(<WorkShiftRegistration initialDate="2026-12-21" />);

  fireEvent.click(screen.getByRole("button", { name: "Theo tuần" }));
  expect(screen.getByText("20 giờ")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Xác nhận đăng ký 5 ca" }));

  expect(mocks.register).toHaveBeenNthCalledWith(1, {
    dates: ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"],
    start: "08:00",
    end: "12:00",
  });
  expect(await screen.findByRole("alert")).toHaveTextContent("Ca bị trùng.");
  fireEvent.click(screen.getByRole("button", { name: "Thử lại 1 ca" }));
  await waitFor(() => expect(mocks.refresh).toHaveBeenCalledTimes(2));
  expect(mocks.register).toHaveBeenNthCalledWith(2, {
    dates: ["2026-12-22"],
    start: "08:00",
    end: "12:00",
  });
});
