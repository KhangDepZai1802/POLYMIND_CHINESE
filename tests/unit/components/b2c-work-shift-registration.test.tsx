import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { WorkShiftRegistration } from "@/features/b2c/components/work-shift-registration";

const mocks = vi.hoisted(() => ({ register: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock("@/features/b2c/server/work-shift-actions", () => ({
  registerWorkShifts: mocks.register,
  cancelWorkShift: vi.fn(),
  priceWorkShift: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());

const morning = (date: string) => ({ date, start: "08:00", end: "12:00" });

it("previews a work week and retries only the shifts that failed", async () => {
  mocks.register
    .mockResolvedValueOnce({
      saved: 4,
      failed: [{ ...morning("2026-12-22"), reason: "Ca bị trùng." }],
    })
    .mockResolvedValueOnce({ saved: 1, failed: [] });
  render(<WorkShiftRegistration initialDate="2026-12-21" />);

  fireEvent.click(screen.getByRole("button", { name: "Theo tuần" }));
  expect(screen.getByText("20 giờ")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Xác nhận đăng ký 5 ca" }));

  expect(mocks.register).toHaveBeenNthCalledWith(1, {
    shifts: ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"].map(morning),
  });
  expect(await screen.findByRole("alert")).toHaveTextContent("Ca bị trùng.");
  fireEvent.click(screen.getByRole("button", { name: "Thử lại 1 ca" }));
  await waitFor(() => expect(mocks.refresh).toHaveBeenCalledTimes(2));
  expect(mocks.register).toHaveBeenNthCalledWith(2, { shifts: [morning("2026-12-22")] });
});

it("offers the preset slots and splits the morning + evening slot into two shifts", async () => {
  mocks.register.mockResolvedValue({ saved: 2, failed: [] });
  render(<WorkShiftRegistration initialDate="2026-12-24" />);

  const options = [...(screen.getByLabelText("Ca làm") as HTMLSelectElement).options].map((o) => o.text);
  expect(options).toEqual([
    "8h - 17h", "13h - 21h", "8h - 12h, 17h - 21h", "8h - 12h", "13h - 17h", "17h - 21h", "Chọn giờ khác",
  ]);
  fireEvent.change(screen.getByLabelText("Ca làm"), { target: { value: "8-12+17-21" } });
  fireEvent.click(screen.getByRole("button", { name: "Đăng ký ca" }));

  await waitFor(() =>
    expect(mocks.register).toHaveBeenCalledWith({
      shifts: [morning("2026-12-24"), { date: "2026-12-24", start: "17:00", end: "21:00" }],
    }),
  );
});

it("free mode registers a different slot per day, skips OFF days and accepts custom hours", async () => {
  mocks.register.mockResolvedValue({ saved: 3, failed: [] });
  render(<WorkShiftRegistration initialDate="2026-12-24" />);
  fireEvent.click(screen.getByRole("button", { name: "Tự do" }));

  fireEvent.change(screen.getAllByLabelText("Khung giờ")[0]!, { target: { value: "17-21" } });
  fireEvent.click(screen.getByRole("button", { name: /Thêm ngày/ }));
  fireEvent.click(screen.getByRole("button", { name: /Thêm ngày/ }));
  fireEvent.click(screen.getByRole("button", { name: /Thêm ngày/ }));
  const dates = screen.getAllByLabelText(/^Ngày \d/);
  expect(dates[1]).toHaveValue("2026-12-25");
  fireEvent.change(screen.getAllByLabelText("Khung giờ")[1]!, { target: { value: "off" } });
  fireEvent.change(dates[2]!, { target: { value: "2026-12-27" } });
  fireEvent.change(screen.getAllByLabelText("Khung giờ")[2]!, { target: { value: "8-12" } });
  fireEvent.change(dates[3]!, { target: { value: "2026-12-30" } });
  fireEvent.change(screen.getAllByLabelText("Khung giờ")[3]!, { target: { value: "custom" } });
  fireEvent.change(screen.getByLabelText("Giờ bắt đầu"), { target: { value: "09:30" } });
  fireEvent.change(screen.getByLabelText("Giờ kết thúc"), { target: { value: "15:00" } });

  fireEvent.click(screen.getByRole("button", { name: "Xác nhận đăng ký 3 ca" }));
  await waitFor(() =>
    expect(mocks.register).toHaveBeenCalledWith({
      shifts: [
        { date: "2026-12-24", start: "17:00", end: "21:00" },
        morning("2026-12-27"),
        { date: "2026-12-30", start: "09:30", end: "15:00" },
      ],
    }),
  );
});
