import { expect, it, describe, vi, beforeEach, afterEach } from "vitest";

async function importFlags() {
  vi.resetModules();
  return import("../src/flags.ts");
}

describe("isColorSupported", () => {
  beforeEach(() => {
    // Start from a clean slate: none of these may leak in from the test runner.
    vi.stubEnv("NO_COLOR", undefined);
    vi.stubEnv("FORCE_COLOR", undefined);
    vi.stubEnv("CI", undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is true when FORCE_COLOR is set to a positive value", async () => {
    vi.stubEnv("FORCE_COLOR", "1");
    const { isColorSupported } = await importFlags();
    expect(isColorSupported).toBe(true);
  });

  it("is false when NO_COLOR is set, even to an empty string", async () => {
    // https://no-color.org/ — presence alone disables color.
    vi.stubEnv("NO_COLOR", "");
    vi.stubEnv("FORCE_COLOR", "1");
    const { isColorSupported } = await importFlags();
    expect(isColorSupported).toBe(false);
  });

  it("is false when NO_COLOR is set to a value", async () => {
    vi.stubEnv("NO_COLOR", "1");
    vi.stubEnv("FORCE_COLOR", "1");
    const { isColorSupported } = await importFlags();
    expect(isColorSupported).toBe(false);
  });

  it.each(["0", "false", "FALSE"])(
    "is false when FORCE_COLOR=%s, even in CI",
    async (value) => {
      vi.stubEnv("FORCE_COLOR", value);
      vi.stubEnv("CI", "true");
      const { isColorSupported } = await importFlags();
      expect(isColorSupported).toBe(false);
    },
  );
});
