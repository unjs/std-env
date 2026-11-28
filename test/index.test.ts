import { expect, it, describe, vi, beforeEach, afterEach } from "vitest";
import * as stdEnv from "../src/index.ts";
import { detectProvider } from "../src/providers.ts";
import { process } from "../src/env.ts";

describe("std-env", () => {
  it("defaults", () => {
    expect(stdEnv).toMatchObject({
      platform: expect.any(String),
      provider: expect.any(String),
      isCI: expect.any(Boolean),
      hasTTY: expect.any(Boolean),
      hasWindow: false,
      isDebug: false,
      isTest: true,
      isProduction: false,
      isDevelopment: false,
      isMinimal: true,
      isNub: false,
      isWindows: expect.any(Boolean),
      isLinux: expect.any(Boolean),
      isMacOS: expect.any(Boolean),
      isColorSupported: expect.any(Boolean),
    });
  });
});

describe("detectProvider", () => {
  beforeEach(() => {
    // Clear the real environment so a CI provider of the test runner is not detected first
    for (const key of Object.keys(process.env ?? {})) {
      vi.stubEnv(key, "");
    }
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    ["K_SERVICE", "hello", "google_cloudrun"],
    ["CLOUD_RUN_JOB", "job", "google_cloudrun_job"],
    ["RENDER", "true", "render"],
    ["RAILWAY_PROJECT_ID", "p", "railway"],
    ["RAILWAY_SERVICE_ID", "s", "railway"],
    ["DENO_DEPLOY", "1", "deno-deploy"],
    ["DENO_DEPLOYMENT_ID", "abc", "deno-deploy"],
  ])("does not treat %s as CI", (key, value, name) => {
    vi.stubEnv(key, value);
    expect(detectProvider()).toEqual({ name, ci: false });
  });
});
