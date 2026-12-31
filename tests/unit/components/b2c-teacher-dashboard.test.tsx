import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TeacherDashboard } from "@/features/b2c/components/teacher-dashboard";
vi.mock("@/features/teachers/server/account-actions", () => ({
  readTeacherAccountAction: vi.fn(),
  changeTeacherPasswordAction: vi.fn(),
  deleteTeacherAccountAction: vi.fn(),
  setTeacherAccountActiveAction: vi.fn(),
}));
vi.mock("@/features/b2c/server/permission-actions", () => ({
  readB2CPermissionAdminAction: vi.fn(),
  saveB2CPermissionsAction: vi.fn(),
}));

const saveNotes = vi.hoisted(() => vi.fn());
vi.mock("@/features/b2c/server/teacher-actions", () => ({ saveB2CTeacherNotesAction: saveNotes }));
vi.mock("@/features/b2c/components/teacher-dialog", () => ({
  B2CTeacherDialog: () => <button>Sửa hồ sơ</button>,
}));
vi.mock("recharts", () => ({
  ResponsiveContainer: () => null,
  PieChart: () => null,
  Pie: () => null,
  Cell: () => null,
  BarChart: () => null,
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
}));
const rows = [
  {
    teacher: {
      id: "a",
      full_name: "Cô An",
      phone: null,
      email: null,
      specialization: "Tiếng Trung",
      employment_type: null,
      hourly_rate: null,
      notes: null,
    },
    teachingMonths: ["2026-10"],
    assignedClasses: [
      { id: "c1", code: "TR-01", name: "Lớp Trung 1", status: "active", schedule: "T2, T4 · 18:00-19:30", studentCount: 3 },
      { id: "c2", code: "TR-02", name: "Lớp Trung 2", status: "active", schedule: "T2, T4 · 18:00-19:30", studentCount: 3 },
    ],
    classCount: 2,
    averageSize: 3,
    repeatPaymentRate: null,
    renewalAfterExpiryRate: 0,
    costRatio: null,
    salary: 0,
    revenue: 0,
    saleWork: null,
  },
  {
    teacher: {
      id: "b",
      full_name: "Cô Bình",
      phone: "0901234567",
      email: null,
      specialization: "Tiếng Anh",
      employment_type: null,
      hourly_rate: null,
      notes: null,
    },
    teachingMonths: ["2026-09"],
    assignedClasses: [
      { id: "c3", code: "AN-01", name: "Lớp Anh 1", status: "active", schedule: "T2, T4 · 18:00-19:30", studentCount: 4 },
    ],
    classCount: 1,
    averageSize: 4,
    repeatPaymentRate: null,
    renewalAfterExpiryRate: null,
    costRatio: null,
    salary: 0,
    revenue: 0,
    saleWork: null,
  },
];
describe("B2C teacher dashboard", () => {
  it("keeps legacy scope labels out of specialty display and preserves timetable access", () => {
    render(
      <TeacherDashboard
        rows={rows.map((r) => ({
          ...r,
          teacher: { ...r.teacher, specialization: "B2C" },
        }))}
        initialMonth="2026-10"
      />,
    );
    expect(
      screen.getByRole("link", { name: "Xem thời khóa biểu giáo viên" }),
    ).toHaveAttribute("href", "/admin/b2c/timetable");
    expect(
      screen.getByRole("combobox", { name: "Lọc chuyên môn" }),
    ).toContainHTML("Chưa cập nhật");
    expect(
      screen.queryByRole("option", { name: "B2C" }),
    ).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Lọc chuyên môn"), {
      target: { value: "Chưa cập nhật" },
    });
    expect(
      within(screen.getByRole("table")).getByText("Cô An"),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("table")).getByText("Cô Bình"),
    ).toBeInTheDocument();
  });
  it("opens each card with the matching teacher group or class list", () => {
    render(<TeacherDashboard rows={rows} initialMonth="2026-10" />);
    for (const [card, included, excluded] of [
      ["Xem tổng giáo viên", "Cô An", null],
      ["Xem có lịch dạy", "Cô An", "Cô Bình"],
      ["Xem chưa có lịch dạy", "Cô Bình", "Cô An"],
      ["Xem tổng số lớp phụ trách", "Lớp Trung 1", null],
    ] as const) {
      fireEvent.click(screen.getByRole("button", { name: card }));
      const dialog = screen.getByRole("dialog");
      expect(within(dialog).getByText(included)).toBeInTheDocument();
      if (excluded)
        expect(within(dialog).queryByText(excluded)).not.toBeInTheDocument();
      if (card === "Xem tổng số lớp phụ trách") {
        expect(within(dialog).getByText("Lớp Trung 2")).toBeInTheDocument();
        expect(within(dialog).getByText("Lớp Anh 1")).toBeInTheDocument();
      }
      fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    }
  });
  it("opens the teacher profile from the row or the name, but not from the row actions", () => {
    render(<TeacherDashboard rows={rows} initialMonth="2026-10" />);
    const table = screen.getByRole("table");
    fireEvent.click(within(table).getAllByRole("button", { name: "Sửa hồ sơ" })[0]!);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(within(table).getByText("0901234567"));
    let dialog = screen.getByRole("dialog", { name: "Thông tin giáo viên" });
    expect(within(dialog).getByRole("heading", { name: "Cô Bình" })).toBeInTheDocument();
    expect(within(dialog).getByText("0901234567")).toBeInTheDocument();
    expect(within(dialog).getByText("Chưa có lịch")).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: "Lớp Anh 1" })).toHaveAttribute("href", "/admin/b2c/classes/c3");
    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Cô An" }));
    dialog = screen.getByRole("dialog", { name: "Thông tin giáo viên" });
    expect(within(dialog).getByRole("heading", { name: "Cô An" })).toBeInTheDocument();
    expect(within(dialog).getByText("Lớp phụ trách (2)")).toBeInTheDocument();
    expect(within(dialog).queryByText("Lớp Anh 1")).toBeNull();
  });
  it("moves between profile sections and saves the note on its own", async () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    saveNotes.mockResolvedValueOnce({ error: "Không có quyền" }).mockResolvedValueOnce({ success: "ok" });
    const id = rows[0]!.teacher.id;
    render(<TeacherDashboard rows={rows} initialMonth="2026-10" />);
    fireEvent.click(screen.getByRole("button", { name: "Cô An" }));
    const dialog = screen.getByRole("dialog");
    const link = within(dialog).getByRole("button", { name: "Ghi chú" });
    fireEvent.click(link);
    expect(link).toHaveAttribute("aria-current", "true");
    expect(scroll).toHaveBeenCalled();
    const save = within(dialog).getByRole("button", { name: "Lưu ghi chú" });
    expect(save).toBeDisabled();
    fireEvent.change(within(dialog).getByLabelText("Ghi chú về giáo viên"), { target: { value: "Dạy tối " } });
    fireEvent.click(save);
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Không có quyền");
    expect(within(dialog).getByLabelText("Ghi chú về giáo viên")).toHaveValue("Dạy tối ");
    fireEvent.click(save);
    await waitFor(() => expect(save).toBeDisabled());
    await waitFor(() => expect(within(dialog).getByLabelText("Ghi chú về giáo viên")).toHaveValue("Dạy tối"));
    expect(within(dialog).queryByRole("alert")).toBeNull();
    expect(saveNotes).toHaveBeenLastCalledWith({ id, notes: "Dạy tối " });
  });
  it("matches card specialization and month, and searches within the popup", () => {
    render(<TeacherDashboard rows={rows} initialMonth="2026-09" />);
    fireEvent.change(screen.getByLabelText("Lọc chuyên môn"), {
      target: { value: "Tiếng Anh" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Xem có lịch dạy" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Cô Bình")).toBeInTheDocument();
    expect(within(dialog).queryByText("Cô An")).not.toBeInTheDocument();
    fireEvent.change(
      within(dialog).getByLabelText("Tìm giáo viên trong popup"),
      { target: { value: "0901234567" } },
    );
    expect(within(dialog).getByText("Cô Bình")).toBeInTheDocument();
    fireEvent.change(
      within(dialog).getByLabelText("Tìm giáo viên trong popup"),
      { target: { value: "không có" } },
    );
    expect(
      within(dialog).getByText("Không có kết quả phù hợp."),
    ).toBeInTheDocument();
  });
  it("filters teaching status by the selected month and keeps missing metrics unknown", () => {
    render(<TeacherDashboard rows={rows} initialMonth="2026-10" />);
    const table = screen.getByRole("table");
    fireEvent.change(screen.getByLabelText("Lọc tình trạng lịch dạy"), {
      target: { value: "teaching" },
    });
    expect(within(table).getByText("Cô An")).toBeInTheDocument();
    expect(within(table).queryByText("Cô Bình")).not.toBeInTheDocument();
    expect(within(table).getByText("0%")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Tháng theo dõi lịch dạy"), {
      target: { value: "2026-09" },
    });
    expect(within(table).getByText("Cô Bình")).toBeInTheDocument();
    expect(within(table).queryByText("Cô An")).not.toBeInTheDocument();
  });
  it("combines specialization and contact search and handles empty results", () => {
    render(<TeacherDashboard rows={rows} initialMonth="2026-10" />);
    fireEvent.change(screen.getByLabelText("Lọc chuyên môn"), {
      target: { value: "Tiếng Anh" },
    });
    fireEvent.change(screen.getByLabelText("Tìm giáo viên"), {
      target: { value: "0901234567" },
    });
    expect(
      within(screen.getByRole("table")).getByText("Cô Bình"),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Tìm giáo viên"), {
      target: { value: "không có" },
    });
    expect(screen.getByText("Không có giáo viên phù hợp.")).toBeInTheDocument();
  });
  it("shows all BikeForce SaleWork metrics for Cô Lê and Cô Thy", () => {
    const snapshot = {
      conversations: 12,
      sentMessages: 30,
      receivedMessages: 24,
      incomingCalls: 7,
      outgoingCalls: 9,
      missedCalls: 2,
      callDurationSeconds: 3660,
      syncedAt: "2026-10-21T07:30:00Z",
    };
    const baseRow = rows[0]!;
    const saleWorkRows = (["co-le", "co-thy"] as const).map(
      (person, index) => ({
        person,
        displayName:
          person === "co-le" ? ("Cô Lê" as const) : ("Cô Thy" as const),
        workDate: "2026-10-21",
        receivedAt: "2026-10-21T07:31:00Z",
        snapshot: { ...snapshot, conversations: 12 + index },
      }),
    );
    render(
      <TeacherDashboard
        rows={[baseRow]}
        saleWorkRows={saleWorkRows}
        initialMonth="2026-10"
      />,
    );
    const section = screen.getByRole("region", {
      name: "SaleWork từ BikeForce",
    });
    expect(within(section).getByText("Cô Lê")).toBeInTheDocument();
    expect(within(section).getByText("Cô Thy")).toBeInTheDocument();
    for (const label of [
      "Hội thoại",
      "Tin đã gửi",
      "Tin đã nhận",
      "Cuộc gọi đến",
      "Cuộc gọi đi",
      "Cuộc gọi nhỡ",
      "Thời lượng gọi",
      "BikeForce đồng bộ",
    ])
      expect(within(section).getAllByText(label)).toHaveLength(2);
    expect(within(section).getAllByText("1 giờ 1 phút")).toHaveLength(2);
  });
});
