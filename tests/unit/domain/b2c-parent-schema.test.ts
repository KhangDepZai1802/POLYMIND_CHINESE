import { expect, it } from "vitest";
import { b2cParentSchema } from "@/features/b2c/schema";
const base = { id: "", full_name: "Chị An", phone: "", zalo: "", relationship: "mother", student_codes: "" };
it("accepts empty or past care dates and trims notes", () => {
  expect(b2cParentSchema.parse(base)).toMatchObject({ note: "", last_care_date: "" });
  expect(b2cParentSchema.parse({ ...base, note: " Gọi tối ", last_care_date: "2026-12-20" })).toMatchObject({ note: "Gọi tối", last_care_date: "2026-12-20" });
});
it("rejects future care dates and oversized notes", () => {
  expect(b2cParentSchema.safeParse({ ...base, last_care_date: "2999-01-01" }).success).toBe(false);
  expect(b2cParentSchema.safeParse({ ...base, note: "a".repeat(2001) }).success).toBe(false);
});
