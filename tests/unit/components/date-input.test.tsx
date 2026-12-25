import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Input } from "@/components/ui/input";

afterEach(cleanup);
const box = () => screen.getByLabelText("Ngày") as HTMLInputElement;
const type = (value: string) => fireEvent.change(box(), { target: { value } });
function mount(props: React.ComponentProps<typeof Input> = {}) {
  const { container } = render(
    <form>
      <label>
        Ngày
        <Input type="date" name="day" {...props} />
      </label>
    </form>,
  );
  const form = container.querySelector("form")!;
  return { form, saved: () => new FormData(form).get("day") };
}

describe("ô ngày kiểu Việt Nam", () => {
  it("hiện dd/mm/yyyy nhưng vẫn gửi yyyy-mm-dd", () => {
    const { saved } = mount({ defaultValue: "2026-12-25" });
    expect(box()).toHaveValue("25/12/2026");
    expect(saved()).toBe("2026-12-25");
    type("03/04/2027");
    expect(saved()).toBe("2027-04-03");
  });
  it("tự chèn dấu gạch khi gõ số liền", () => {
    const { saved } = mount();
    let text = "";
    for (const digit of "05112026") {
      text = box().value + digit;
      type(text);
    }
    expect(box()).toHaveValue("05/11/2026");
    expect(saved()).toBe("2026-11-05");
  });
  it.each(["31/02/2026", "12/25/2026", "00/01/2026", "25/12", "29/02/2027"])(
    "chặn %s vì chưa đủ hoặc không có thật",
    (value) => {
      const { form } = mount();
      type(value);
      expect(box()).toBeInvalid();
      expect(form.checkValidity()).toBe(false);
    },
  );
  it("nhận ngày nhuận và giữ nguyên ràng buộc bắt buộc, từ ngày, đến ngày", () => {
    const { form } = mount({ required: true, min: "2028-02-01", max: "2028-03-01" });
    expect(form.checkValidity()).toBe(false);
    type("29/02/2028");
    expect(form.checkValidity()).toBe(true);
    type("31/01/2028");
    expect(box().validationMessage).toBe("Chọn từ 01/02/2028 trở đi.");
    type("02/03/2028");
    expect(box().validationMessage).toBe("Chọn đến 01/03/2028 trở về trước.");
  });
  it("xóa trắng thì gửi rỗng; reset form trả về ngày ban đầu", async () => {
    vi.useFakeTimers();
    const { form, saved } = mount({ defaultValue: "2026-12-25" });
    type("");
    expect(saved()).toBe("");
    form.reset();
    await act(() => vi.runAllTimersAsync());
    vi.useRealTimers();
    expect(box()).toHaveValue("25/12/2026");
    expect(saved()).toBe("2026-12-25");
  });
  it("cập nhật khi chọn trên lịch và báo giá trị ISO cho nơi gọi", () => {
    const seen = vi.fn();
    const { form } = mount({ onChange: (e) => seen(e.target.value) });
    fireEvent.change(form.querySelector('input[type="date"]')!, {
      target: { value: "2026-12-31" },
    });
    expect(box()).toHaveValue("31/12/2026");
    type("01/01/2027");
    expect(seen.mock.calls).toEqual([["2026-12-31"], ["2027-01-01"]]);
  });
  it("ô tháng hiện mm/yyyy và theo giá trị nơi gọi đổi", () => {
    function Month() {
      const [month, setMonth] = useState("2026-12");
      return (
        <>
          <Input type="month" aria-label="Ngày" value={month} onChange={(e) => setMonth(e.target.value)} />
          <p>{month || "tất cả"}</p>
          <button onClick={() => setMonth("")}>Xóa</button>
        </>
      );
    }
    render(<Month />);
    expect(box()).toHaveValue("12/2026");
    type("11/2026");
    expect(screen.getByText("2026-11")).toBeInTheDocument();
    type("11/20");
    expect(box()).toHaveValue("11/20");
    expect(screen.getByText("2026-11")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Xóa"));
    expect(box()).toHaveValue("");
    expect(screen.getByText("tất cả")).toBeInTheDocument();
  });
});
