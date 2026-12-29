import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { TeachingCheckpoint } from "@/features/b2c/components/teaching-checkpoint";

const mocks = vi.hoisted(() => ({
  ticket: vi.fn(),
  record: vi.fn(),
  upload: vi.fn(),
  refresh: vi.fn(),
  reverseGeocode: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: mocks.refresh }),
}));

vi.mock("@/features/b2c/server/teaching-actions", () => ({
  teachingPhotoTicket: mocks.ticket,
  recordTeachingCheckpoint: mocks.record,
  reverseGeocodeCheckpoint: mocks.reverseGeocode,
}));
vi.mock("@/features/b2c/server/work-shift-actions", () => ({
  shiftPhotoTicket: mocks.ticket,
  recordShiftCheckpoint: mocks.record,
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    storage: { from: () => ({ uploadToSignedUrl: mocks.upload }) },
  }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.ticket.mockResolvedValue({
    path: "session/actor/in/photo.jpg",
    token: "ticket",
  });
  mocks.upload.mockResolvedValue({ error: null });
  mocks.record.mockResolvedValue({ success: "OK" });
  mocks.reverseGeocode.mockResolvedValue("123 Phố Huế, Hà Nội");

  Object.defineProperty(global.navigator, "geolocation", {
    value: {
      getCurrentPosition: vi.fn((success) =>
        success({
          coords: {
            latitude: 21.0285,
            longitude: 105.8542,
            accuracy: 10,
          },
        }),
      ),
    },
    writable: true,
    configurable: true,
  });

  global.createImageBitmap = vi.fn().mockResolvedValue({
    width: 800,
    height: 600,
    close: vi.fn(),
  });

  HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn().mockReturnValue({ width: 50 }),
  } as unknown as CanvasRenderingContext2D);

  HTMLCanvasElement.prototype.toBlob = vi.fn((cb) => {
    cb(new Blob(["stamped"], { type: "image/jpeg" }));
  });

  global.URL.createObjectURL = vi.fn().mockReturnValue("blob:mock-url");
  global.URL.revokeObjectURL = vi.fn();
});

describe("ảnh chấm công B2C", () => {
  it("ca làm dùng camera trước để chụp selfie và ghi mốc theo ca", async () => {
    render(<TeachingCheckpoint id="shift" kind="in" shift />);
    const input = screen.getByLabelText("Ảnh check-in");
    expect(input).toHaveAttribute("capture", "user");
    fireEvent.change(input, { target: { files: [new File(["photo"], "photo.jpg", { type: "image/jpeg" })] } });
    await waitFor(() => expect(screen.getByRole("button", { name: "Check-in" })).not.toBeDisabled());
    fireEvent.click(screen.getByRole("button", { name: "Check-in" }));
    await waitFor(() => expect(mocks.record).toHaveBeenCalled());
  });
  it("gắn nút chụp ảnh đúng form khi cùng buổi xuất hiện ở hôm nay và danh sách tháng", async () => {
    render(
      <>
        <TeachingCheckpoint id="session" kind="in" />
        <TeachingCheckpoint id="session" kind="in" />
      </>,
    );
    const inputs = screen.getAllByLabelText(
      "Ảnh check-in",
    ) as HTMLInputElement[];
    expect(inputs[0]!.id).not.toBe(inputs[1]!.id);
    const cameraClick = vi.spyOn(inputs[1]!, "click");
    const otherClick = vi.spyOn(inputs[0]!, "click");
    const user = userEvent.setup();
    await user.click(screen.getAllByRole("button", { name: "Thêm ảnh" })[1]!);
    await user.click(await screen.findByRole("menuitem", { name: "Chụp ảnh" }));
    expect(cameraClick).toHaveBeenCalledTimes(1);
    expect(otherClick).not.toHaveBeenCalled();

    fireEvent.change(inputs[1]!, {
      target: {
        files: [new File(["photo"], "photo.jpg", { type: "image/jpeg" })],
      },
    });
    const buttons = screen.getAllByRole("button", { name: "Check-in" });
    await waitFor(() => expect(buttons[1]).not.toBeDisabled());
    expect(buttons[0]).toBeDisabled();
    expect(mocks.upload).not.toHaveBeenCalled();
    expect(mocks.record).not.toHaveBeenCalled();
  });

  it("yêu cầu ảnh trước khi check-in và gọi ghi nhận sau upload", async () => {
    render(<TeachingCheckpoint id="session" kind="in" />);
    expect(screen.getByRole("button", { name: "Check-in" })).toBeDisabled();
    const input = screen.getByLabelText("Ảnh check-in");
    expect(input).toHaveAttribute("capture", "environment");
    fireEvent.change(input, {
      target: {
        files: [new File(["photo"], "photo.jpg", { type: "image/jpeg" })],
      },
    });
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Check-in" }),
      ).not.toBeDisabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Check-in" }));
    await waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
    expect(mocks.record).toHaveBeenCalledWith({
      id: "session",
      kind: "in",
      photo: "session/actor/in/photo.jpg",
      latitude: 21.0285,
      longitude: 105.8542,
      accuracy: 10,
      address: "123 Phố Huế, Hà Nội",
    });
  });

  it("một nút sổ ra hai lựa chọn; tải ảnh lên không ép mở camera", async () => {
    render(<TeachingCheckpoint id="shift" kind="in" shift />);
    const upload = screen.getByLabelText("Tải ảnh check-in lên");
    expect(upload).not.toHaveAttribute("capture");
    const uploadClick = vi.spyOn(upload, "click");
    const user = userEvent.setup();
    expect(screen.queryByRole("menuitem")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Thêm ảnh" }));
    expect(await screen.findAllByRole("menuitem")).toHaveLength(2);
    await user.click(screen.getByRole("menuitem", { name: "Tải ảnh lên" }));
    expect(uploadClick).toHaveBeenCalledTimes(1);

    fireEvent.change(upload, {
      target: {
        files: [new File(["photo"], "old.jpg", { type: "image/jpeg" })],
      },
    });
    const submit = screen.getByRole("button", { name: "Check-in" });
    await waitFor(() => expect(submit).not.toBeDisabled());
    fireEvent.click(submit);
    await waitFor(() => expect(mocks.record).toHaveBeenCalled());
  });

  it("upload lỗi không ghi nhận chấm công", async () => {
    mocks.upload.mockResolvedValue({ error: { message: "failed" } });
    render(<TeachingCheckpoint id="session" kind="out" />);
    fireEvent.change(screen.getByLabelText("Ảnh check-out"), {
      target: {
        files: [new File(["photo"], "photo.jpg", { type: "image/jpeg" })],
      },
    });
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Check-out" }),
      ).not.toBeDisabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Check-out" }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Không tải được ảnh"),
    );
    expect(mocks.record).not.toHaveBeenCalled();
  });

  it("gửi lại sau lỗi lưu dùng cùng ảnh để tránh upload/tính trùng", async () => {
    mocks.record
      .mockResolvedValueOnce({ error: "Thử lại" })
      .mockResolvedValueOnce({ success: "OK" });
    render(<TeachingCheckpoint id="session" kind="in" />);
    fireEvent.change(screen.getByLabelText("Ảnh check-in"), {
      target: {
        files: [new File(["photo"], "photo.jpg", { type: "image/jpeg" })],
      },
    });
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Check-in" }),
      ).not.toBeDisabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Check-in" }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Thử lại"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Check-in" }));
    await waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
    expect(mocks.upload).toHaveBeenCalledTimes(1);
  });
});

describe("iPhone không phản hồi khi chuẩn bị ảnh", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  const choose = () =>
    fireEvent.change(screen.getByLabelText("Ảnh check-in"), {
      target: {
        files: [new File(["photo"], "photo.jpg", { type: "image/jpeg" })],
      },
    });
  const geo = () => vi.mocked(navigator.geolocation.getCurrentPosition);
  const position = {
    coords: { latitude: 21, longitude: 105, accuracy: 50 },
  } as GeolocationPosition;

  it("định vị không trả lời thì dừng xoay, báo lỗi và thử lại được với ảnh cũ", async () => {
    vi.useFakeTimers();
    geo().mockImplementation(() => undefined);
    render(<TeachingCheckpoint id="shift" kind="in" shift />);
    choose();
    expect(screen.getByRole("status")).toHaveTextContent("Đang lấy vị trí");
    await act(() => vi.advanceTimersByTimeAsync(36000));
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent("Không lấy được vị trí");

    geo().mockImplementation((success) => success(position));
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    await act(() => vi.advanceTimersByTimeAsync(100));
    expect(screen.getByRole("button", { name: "Check-in" })).not.toBeDisabled();
  });

  it("GPS chính xác lỗi thì dùng định vị mạng", async () => {
    geo().mockImplementation((success, failure, options) =>
      options?.enableHighAccuracy
        ? failure?.({ code: 3 } as GeolocationPositionError)
        : success(position),
    );
    render(<TeachingCheckpoint id="shift" kind="in" shift />);
    choose();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Check-in" })).not.toBeDisabled(),
    );
  });

  it("bị từ chối quyền thì báo ngay, không thử định vị lần hai", async () => {
    geo().mockImplementation((_success, failure) =>
      failure?.({ code: 1 } as GeolocationPositionError),
    );
    render(<TeachingCheckpoint id="shift" kind="in" shift />);
    choose();
    expect(await screen.findByRole("alert")).toHaveTextContent("đang chặn vị trí");
    expect(geo()).toHaveBeenCalledTimes(1);
  });

  it("createImageBitmap treo thì đọc ảnh bằng thẻ img", async () => {
    vi.useFakeTimers();
    vi.mocked(global.createImageBitmap).mockReturnValue(new Promise(() => {}));
    const src = vi
      .spyOn(HTMLImageElement.prototype, "src", "set")
      .mockImplementation(function (this: HTMLImageElement) {
        queueMicrotask(() => this.onload?.(new Event("load")));
      });
    render(<TeachingCheckpoint id="shift" kind="in" shift />);
    choose();
    await act(() => vi.advanceTimersByTimeAsync(9000));
    src.mockRestore();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("button", { name: "Check-in" })).not.toBeDisabled();
  });
});
