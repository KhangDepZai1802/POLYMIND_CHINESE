"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";

import { cn } from "@/lib/utils";

type DateKind = "date" | "month";
type State = { text: string; iso: string };

const ISO = {
  date: /^(\d{4})-(\d{2})-(\d{2})$/,
  month: /^(\d{4})-(\d{2})$/,
} as const;

/** `2026-12-25` → `25/12/2026`; `2026-12` → `12/2026`. */
function display(iso: string, kind: DateKind) {
  const match = ISO[kind].exec(iso);
  return match ? match.slice(1).reverse().join("/") : "";
}

/** Chuỗi người dùng gõ → ISO; `null` khi chưa đủ hoặc ngày không có thật. */
function parse(text: string, kind: DateKind): string | null {
  const value = text.trim();
  // Dán ngày dạng ISO vẫn nhận.
  const iso = ISO[kind].exec(value);
  const typed = (
    kind === "date"
      ? /^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/
      : /^(\d{1,2})[/.\-](\d{4})$/
  ).exec(value);
  const parts = iso ? iso.slice(1) : typed?.slice(1).reverse();
  if (!parts) return null;
  const [year, month, day = "01"] = parts as [string, string, string?];
  const date = new Date(`${year}-${month.padStart(2, "0")}-01T00:00:00Z`);
  if (Number(year) < 1000 || Number.isNaN(date.getTime())) return null;
  date.setUTCDate(Number(day));
  // 31/02 bị tràn sang tháng sau: không phải ngày thật.
  if (Number(day) < 1 || date.getUTCMonth() + 1 !== Number(month)) return null;
  return date.toISOString().slice(0, kind === "date" ? 10 : 7);
}

/** Tự chèn dấu `/` khi gõ ở cuối ô; gõ `5/` thành `05/`. */
function mask(text: string, kind: DateKind) {
  const lengths = kind === "date" ? [2, 2, 4] : [2, 4];
  const parts = [""];
  for (const char of text) {
    const index = parts.length - 1;
    const isLast = index === lengths.length - 1;
    if (/\d/.test(char)) {
      if (parts[index]!.length < lengths[index]!) parts[index] += char;
    } else if (!isLast && parts[index]) {
      parts[index] = parts[index]!.padStart(lengths[index]!, "0");
      parts.push("");
      continue;
    }
    if (!isLast && parts[index]!.length === lengths[index]) parts.push("");
  }
  return parts.join("/");
}

function setNativeValue(input: HTMLInputElement, value: string) {
  // Đi qua setter gốc để React nhận đây là một thay đổi thật và gọi `onChange`.
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * Ô ngày (`dd/mm/yyyy`) và ô tháng (`mm/yyyy`).
 *
 * `<input type="date">` gốc hiển thị theo ngôn ngữ trình duyệt (máy tiếng Anh ra
 * `12/25/2026`) và không có cách nào ép định dạng. Vì vậy ô nhìn thấy là ô chữ;
 * ô gốc ẩn bên dưới vẫn giữ `name`, giá trị ISO, `onChange` và bảng chọn lịch,
 * nên form, server action và nơi gọi không phải đổi gì.
 */
export function DateInput({
  kind,
  className,
  value,
  defaultValue,
  onChange,
  name,
  form,
  min,
  max,
  ref,
  disabled,
  readOnly,
  onFocus,
  onBlur,
  onMouseUp,
  ...props
}: Omit<React.ComponentProps<"input">, "type"> & { kind: DateKind }) {
  const native = React.useRef<HTMLInputElement>(null);
  const visible = React.useRef<HTMLInputElement>(null);
  const justFocused = React.useRef(false);
  const controlled = value !== undefined;
  const [state, setState] = React.useState<State>(() => {
    const iso = String(value ?? defaultValue ?? "");
    return { iso, text: display(iso, kind) };
  });
  // Nơi gọi tự đổi giá trị (nút "Tất cả tháng", mở hồ sơ khác…).
  if (controlled && String(value ?? "") !== state.iso) {
    const iso = String(value ?? "");
    setState({ iso, text: display(iso, kind) });
  }

  React.useImperativeHandle(ref, () => native.current!, []);

  const parsed = parse(state.text, kind);
  const format = kind === "date" ? "dd/mm/yyyy" : "mm/yyyy";
  const lower = min ? String(min) : "";
  const upper = max ? String(max) : "";
  const error = !state.text
    ? ""
    : !parsed
      ? `Nhập đúng dạng ${format}.`
      : lower && parsed < lower
        ? `Chọn từ ${display(lower, kind)} trở đi.`
        : upper && parsed > upper
          ? `Chọn đến ${display(upper, kind)} trở về trước.`
          : "";
  React.useEffect(() => {
    visible.current?.setCustomValidity(error);
  }, [error]);

  // `form.reset()` (React tự gọi sau server action) chỉ đổi ô gốc.
  React.useEffect(() => {
    const owner = native.current?.form;
    if (!owner) return;
    const sync = () =>
      setTimeout(() => {
        if (!native.current) return;
        const iso = native.current.value;
        setState({ iso, text: display(iso, kind) });
      });
    owner.addEventListener("reset", sync);
    return () => owner.removeEventListener("reset", sync);
  }, [kind]);

  function type(event: React.ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value;
    const atEnd = (event.target.selectionStart ?? raw.length) >= raw.length;
    const next = parse(raw, kind);
    const text = ISO[kind].test(raw)
      ? display(raw, kind)
      : atEnd && raw.length > state.text.length
        ? mask(raw, kind)
        : raw.replace(/[^\d/.\-]/g, "").slice(0, 10);
    const iso = next ?? parse(text, kind);
    // Đang gõ dở thì giữ giá trị cũ; ô báo lỗi nên form chưa gửi được.
    if (iso === null && text) {
      setState({ iso: state.iso, text });
      return;
    }
    setState({ iso: iso ?? "", text });
    if (native.current && native.current.value !== (iso ?? ""))
      setNativeValue(native.current, iso ?? "");
  }

  function openPicker() {
    const input = native.current;
    if (!input) return;
    try {
      input.showPicker();
    } catch {
      // Trình duyệt cũ không có showPicker: vẫn gõ tay được.
      visible.current?.focus();
    }
  }

  return (
    <span
      data-slot="input"
      className={cn(
        "relative inline-flex h-10 w-full min-w-0 items-center gap-1 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] pointer-coarse:min-h-11 md:text-sm",
        "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/50",
        "has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:ring-destructive/20",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <input
        placeholder={format}
        {...props}
        ref={visible}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={undefined}
        disabled={disabled}
        readOnly={readOnly}
        value={state.text}
        onChange={type}
        onFocus={(event) => {
          // Bấm vào là chọn hết để gõ đè ngày mới.
          justFocused.current = true;
          event.target.select();
          onFocus?.(event);
        }}
        onMouseUp={(event) => {
          if (justFocused.current) event.preventDefault();
          justFocused.current = false;
          onMouseUp?.(event);
        }}
        onBlur={(event) => {
          justFocused.current = false;
          if (parsed) setState({ ...state, text: display(parsed, kind) });
          onBlur?.(event);
        }}
        className="min-h-0 w-full min-w-0 flex-1 bg-transparent text-inherit tabular-nums outline-none placeholder:text-muted-foreground"
      />
      {/* Người dùng bàn phím gõ thẳng vào ô, nên nút lịch không nhận Tab. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled || readOnly}
        onClick={openPicker}
        className="-mr-1 inline-flex min-h-0 shrink-0 cursor-pointer items-center p-1 text-muted-foreground hover:text-foreground disabled:cursor-not-allowed"
      >
        <CalendarDays className="size-4" />
      </button>
      <input
        ref={native}
        type={kind}
        name={name}
        form={form}
        min={min}
        max={max}
        disabled={disabled}
        readOnly={readOnly}
        {...(controlled ? { value: value ?? "" } : { defaultValue })}
        onChange={(event) => {
          const iso = event.target.value;
          setState({ iso, text: display(iso, kind) });
          onChange?.(event);
        }}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-full min-h-0 w-full opacity-0"
      />
    </span>
  );
}
