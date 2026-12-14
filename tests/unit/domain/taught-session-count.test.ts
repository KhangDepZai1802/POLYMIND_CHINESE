import { describe, expect, it } from "vitest";

import { getTaughtSessionCount } from "@/features/classes/domain/taught-session-count";

const session = (
  number: number,
  status: string,
  marks: string[] = [],
) => ({
  session_number: number,
  status,
  attendance_records: marks.map((mark) => ({ status: mark })),
});

describe("getTaughtSessionCount", () => {
  it("giữ mốc 19 của LOP-01 và chỉ tăng theo buổi sau mốc", () => {
    const historical = [
      ...Array.from({ length: 10 }, (_, index) =>
        session(index + 1, "scheduled", ["present"]),
      ),
      ...Array.from({ length: 11 }, (_, index) =>
        session(index + 11, "completed"),
      ),
    ];

    expect(getTaughtSessionCount("LOP-01", historical)).toBe(19);
    expect(
      getTaughtSessionCount("LOP-01", [
        ...historical,
        session(29, "scheduled", ["present"]),
      ]),
    ).toBe(20);
    expect(
      getTaughtSessionCount("LOP-01", [
        ...historical,
        session(29, "completed", ["present"]),
        session(30, "cancelled", ["present"]),
        session(31, "scheduled", ["absent"]),
      ]),
    ).toBe(20);
  });

  it("giữ cách đếm cũ cho lớp khác", () => {
    expect(
      getTaughtSessionCount("LOP-02", [
        session(1, "completed"),
        session(2, "scheduled", ["present"]),
      ]),
    ).toBe(1);
  });
});
