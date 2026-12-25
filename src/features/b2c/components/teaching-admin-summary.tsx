import { formatCurrency } from "@/lib/dates";
import type { TeachingRow } from "../teaching-schema";
import { summarizeTeaching } from "../teaching-month";

export function TeachingAdminSummary({
  rows,
  teachers,
  month,
}: {
  rows: TeachingRow[];
  teachers: { id: string; full_name: string }[];
  month: string;
}) {
  const people = teachers.map((teacher) => ({
    ...teacher,
    totals: summarizeTeaching(
      rows.filter((row) => row.teacher_id === teacher.id),
    ),
  }));
  const knownIds = new Set(teachers.map((teacher) => teacher.id));
  for (const row of rows)
    if (!knownIds.has(row.teacher_id)) {
      knownIds.add(row.teacher_id);
      people.push({
        id: row.teacher_id,
        full_name: row.teacher_name,
        totals: summarizeTeaching(
          rows.filter((item) => item.teacher_id === row.teacher_id),
        ),
      });
    }
  people.sort((a, b) => a.full_name.localeCompare(b.full_name, "vi"));
  const all = summarizeTeaching(rows);
  const pendingPrice = rows.filter(
    (row) => row.check_in_at && row.check_out_at && row.hourly_rate == null,
  ).length;
  return (
    <section className="space-y-4" aria-labelledby="teaching-summary-title">
      <div>
        <h2 id="teaching-summary-title" className="text-xl font-semibold">
          Tổng hợp chấm công · {month.slice(5)}/{month.slice(0, 4)}
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Số liệu từ các buổi dạy đã tạo trong tháng. Ngày không có bản ghi
          không được tính là vắng.
        </p>
        {pendingPrice > 0 && (
          <p className="mt-2 text-sm text-amber-700">
            {pendingPrice} buổi đã đủ check-in/out đang chờ cập nhật đơn giá;
            tiền công chưa gồm các buổi này.
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Giáo viên", people.length],
          ["Buổi đã có", all.sessions],
          ["Đủ check-in/out", all.completed],
          [
            "Giờ đã xác nhận",
            `${all.hours.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} giờ`,
          ],
        ].map(([label, value]) => (
          <div key={label} className="bg-card min-w-0 rounded-xl border p-3 sm:p-4">
            <p className="text-muted-foreground text-xs">{label}</p>
            <p className="mt-2 break-words text-xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <div className="space-y-3 lg:hidden" aria-label="Tổng hợp theo giáo viên">
        {people.map((person) => (
          <article key={person.id} className="bg-card rounded-xl border p-4">
            <h3 className="font-semibold">{person.full_name}</h3>
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 text-sm sm:grid-cols-3">
              {[
                ["Buổi đã có", person.totals.sessions],
                ["Đủ công", person.totals.completed],
                ["Chưa check-out", person.totals.incomplete],
                ["Ngày đã vào", person.totals.days],
                [
                  "Giờ xác nhận",
                  `${person.totals.hours.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} giờ`,
                ],
                ["Tiền công", formatCurrency(person.totals.salary)],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-muted-foreground text-xs">{label}</dt>
                  <dd className="mt-1 break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
        {people.length === 0 && (
          <p className="text-muted-foreground rounded-xl border border-dashed p-5 text-sm">
            Chưa có giáo viên liên kết tài khoản.
          </p>
        )}
      </div>
      <div className="bg-card hidden overflow-x-auto rounded-xl border lg:block">
        <table className="w-full min-w-[770px] text-left text-sm">
          <caption className="sr-only">
            Bảng chấm công giáo viên tháng {month.split("-").reverse().join("/")}
          </caption>
          <thead className="bg-muted/60 text-muted-foreground text-xs">
            <tr>
              <th scope="col" className="px-4 py-3">
                Giáo viên
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Buổi đã có
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Đủ công
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Chưa check-out
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Ngày đã vào
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Giờ xác nhận
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Tiền công
              </th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.id} className="border-t">
                <th scope="row" className="px-4 py-3 font-medium">
                  {person.full_name}
                </th>
                <td className="px-4 py-3 text-right">
                  {person.totals.sessions}
                </td>
                <td className="px-4 py-3 text-right">
                  {person.totals.completed}
                </td>
                <td className="px-4 py-3 text-right">
                  {person.totals.incomplete}
                </td>
                <td className="px-4 py-3 text-right">{person.totals.days}</td>
                <td className="px-4 py-3 text-right">
                  {person.totals.hours.toLocaleString("vi-VN", {
                    maximumFractionDigits: 2,
                  })}
                </td>
                <td className="px-4 py-3 text-right">
                  {formatCurrency(person.totals.salary)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {people.length === 0 && (
          <p className="text-muted-foreground p-5 text-sm">
            Chưa có giáo viên liên kết tài khoản.
          </p>
        )}
      </div>
    </section>
  );
}
