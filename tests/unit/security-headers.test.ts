import { describe, expect, it } from "vitest";

import nextConfig from "../../next.config";

describe("security headers", () => {
  it("chỉ cho chính website dùng micro và vị trí, vẫn chặn camera", async () => {
    const headers = await nextConfig.headers?.();
    const policy = headers?.[0]?.headers.find(
      (header) => header.key === "Permissions-Policy",
    )?.value;

    expect(policy).toContain("microphone=(self)");
    expect(policy).toContain("camera=()");
    expect(policy).toContain("geolocation=(self)");
    expect(policy).not.toContain("microphone=()");
  });
});
