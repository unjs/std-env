import { providerInfo } from "./providers.ts";
import { env, nodeENV, process } from "./env.ts";

/** Value of process.platform */
export const platform: string = process.platform || "";

/** Detect if `CI` environment variable is set or a provider CI detected */
// `#__PURE__` IIFE so importing `isCI` is the only thing that pulls in `providerInfo`
// (and the provider table); unrelated flags stay free of it. See AGENTS.md.
export const isCI: boolean = /* #__PURE__ */ (() => !!env.CI || providerInfo.ci !== false)();

/** Detect if stdout.TTY is available */
export const hasTTY: boolean = !!process.stdout?.isTTY;

/** Detect if global `window` object is available */
// eslint-disable-next-line unicorn/prefer-global-this
export const hasWindow: boolean = typeof window !== "undefined";

/** Detect if `DEBUG` environment variable is set */
export const isDebug: boolean = !!env.DEBUG;

/** Detect if `NODE_ENV` environment variable is `test` or `TEST` environment variable is set */
export const isTest: boolean = nodeENV === "test" || !!env.TEST;

/** Detect if `NODE_ENV` or `MODE` environment variable is `production` */
export const isProduction: boolean = nodeENV === "production" || env.MODE === "production";

/** Detect if `NODE_ENV` environment variable is `dev` or `development`, or if `MODE` environment variable is `development` */
export const isDevelopment: boolean =
  nodeENV === "dev" || nodeENV === "development" || env.MODE === "development";

/** Detect if MINIMAL environment variable is set, running in CI or test or TTY is unavailable */
// `#__PURE__` IIFE so this (which references `isCI`) doesn't pin `providerInfo` —
// otherwise its impure `env.MINIMAL` access keeps it alive in every bundle. See AGENTS.md.
export const isMinimal: boolean = /* #__PURE__ */ (() =>
  !!env.MINIMAL || isCI || isTest || !hasTTY)();

/** Detect if process.platform is Windows */
export const isWindows: boolean = /^win/i.test(platform);

/** Detect if process.platform is Linux */
export const isLinux: boolean = /^linux/i.test(platform);

/** Detect if process.platform is macOS (darwin kernel) */
export const isMacOS: boolean = /^darwin/i.test(platform);

/** Detect if terminal color output is supported based on `NO_COLOR`, `FORCE_COLOR`, TTY, and CI environment */
// `#__PURE__` IIFE so this (which references `isCI`) doesn't pin `providerInfo`. See AGENTS.md.
export const isColorSupported: boolean = /* #__PURE__ */ (() => {
  // `NO_COLOR` disables color by its presence alone, even when set to an
  // empty string: https://no-color.org/
  if (env.NO_COLOR !== undefined) {
    return false;
  }
  // `FORCE_COLOR=0` (or `false`) explicitly disables color instead of forcing it.
  const forceColor = env.FORCE_COLOR;
  if (forceColor === "0" || forceColor?.toLowerCase() === "false") {
    return false;
  }
  return !!forceColor || ((hasTTY || isWindows) && env.TERM !== "dumb") || isCI;
})();

/** Node.js version string (e.g. `"20.11.0"`), or `null` if not running in Node.js */
export const nodeVersion: string | null = (process.versions?.node || "").replace(/^v/, "") || null;

/** Node.js major version number (e.g. `20`), or `null` if not running in Node.js */
export const nodeMajorVersion: number | null = Number(nodeVersion?.split(".")[0]) || null;
