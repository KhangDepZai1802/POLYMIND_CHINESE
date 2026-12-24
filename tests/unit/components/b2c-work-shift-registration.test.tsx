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

const pick = (name: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });

it("lists the next 7 days as OFF with the preset slots", () => {
  render(<WorkShiftRegistration initialDate="2026-12-24" />);
  const selects = screen.getAllByRole("combobox") as HTMLSelectElement[];
  expect(selects).toHaveLength(7);
  expect(selects.every((s) => s.value === "off")).toBe(true);
  expect(screen.getByLabelText(/Thứ Năm\s*24\/12\/2026/)).toBeInTheDocument();
  expect(screen.getByLabelText(/Thứ Tư\s*30\/12\/2026/)).toBeInTheDocument();
  expect([...selects[0]!.options].map((o) => o.text)).toEqual([
    "OFF", "8h - 17h", "13h - 21h", "8h - 12h, 17h - 21h", "8h - 12h", "13h - 17h", "17h - 21h", "Chọn giờ khác…",
  ]);
  expect(screen.getByRole("button", { name: "Đăng ký ca" })).toBeDisabled();
});

it("registers a different slot per day in one request and skips OFF days", async () => {
  mocks.register.mockResolvedValue({ saved: 4, failed: [] });
  render(<WorkShiftRegistration initialDate="2026-12-24" />);

  pick(/24\/12\/2026/, "17-21");
  pick(/27\/12\/2026/, "8-12+17-21");
  pick(/30\/12\/2026/, "custom");
  fireEvent.change(screen.getByLabelText("Giờ bắt đầu"), { target: { value: "09:30" } });
  fireEvent.change(screen.getByLabelText("Giờ kết thúc"), { target: { value: "15:00" } });
  expect(screen.getByText("4 ca · 17,5 giờ")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Đăng ký 4 ca" }));
  await waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
  expect(mocks.register).toHaveBeenCalledWith({
    shifts: [
      { date: "2026-12-24", start: "17:00", end: "21:00" },
      { date: "2026-12-27", start: "08:00", end: "12:00" },
      { date: "2026-12-27", start: "17:00", end: "21:00" },
      { date: "2026-12-30", start: "09:30", end: "15:00" },
    ],
  });
  expect((screen.getAllByRole("combobox") as HTMLSelectElement[]).every((s) => s.value === "off")).toBe(true);
});

it("keeps only failed days selected with the reason under that day", async () => {
  mocks.register.mockResolvedValue({
    saved: 1,
    failed: [{ date: "2026-12-25", start: "08:00", end: "12:00", reason: "Ca bị trùng." }],
  });
  render(<WorkShiftRegistration initialDate="2026-12-24" />);
  pick(/24\/12\/2026/, "8-12");
  pick(/25\/12\/2026/, "8-12");
  fireEvent.click(screen.getByRole("button", { name: "Đăng ký 2 ca" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("08:00–12:00: Ca bị trùng.");
  expect(screen.getByLabelText(/24\/12\/2026/)).toHaveValue("off");
  expect(screen.getByLabelText(/25\/12\/2026/)).toHaveValue("8-12");
});

it("shows more days up to 35 days ahead", () => {
  render(<WorkShiftRegistration initialDate="2026-12-24" />);
  for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole("button", { name: /Xem thêm 7 ngày/ }));
  fireEvent.click(screen.getByRole("button", { name: "Xem thêm 1 ngày" }));
  expect(screen.getAllByRole("combobox")).toHaveLength(36);
  expect(screen.getByLabelText(/28\/01\/2027/)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Xem thêm/ })).toBeNull();
});
