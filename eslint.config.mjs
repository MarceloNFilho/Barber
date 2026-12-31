import nextVitals from "eslint-config-next/core-web-vitals"
import { defineConfig, globalIgnores } from "eslint/config"

const FEATURE_INTERNALS = {
  regex: "^@/features/[^/]+/.+",
  message: "Import another feature through its index.",
}
const SERVER = {
  regex:
    "^@/(server|generated)(/|$)|^@/features/[^/]+/server(/|$)|^(\\.\\./)+server(/|$)",
  message: "Only app, actions and server files reach the server layer.",
}
const APP = { regex: "^@/app(/|$)", message: "Nothing imports from app." }
const LAYOUT = {
  regex: "^@/components/layout(/|$)",
  message: "Only app uses the layout.",
}
const FEATURES = {
  regex: "^@/features(/|$)",
  message: "Shared code does not know the features.",
}

const boundary = (files, patterns, ignores = []) => ({
  files,
  ignores,
  rules: { "no-restricted-imports": ["error", { patterns }] },
})

const SERVER_FILES = ["src/features/*/server/**", "src/features/*/actions.ts"]

export default defineConfig([
  ...nextVitals,
  boundary(
    ["src/lib/**", "src/components/ui/**"],
    [APP, LAYOUT, FEATURES, SERVER],
  ),
  boundary(["src/server/**"], [APP, LAYOUT, FEATURES]),
  boundary(["src/components/layout/**"], [APP, FEATURE_INTERNALS, SERVER]),
  boundary(
    ["src/app/**"],
    [
      {
        regex: "^@/features/[^/]+/(?!server/).+",
        message: "Import a feature through its index or its server queries.",
      },
    ],
  ),
  boundary(
    ["src/features/bookings/**"],
    [APP, LAYOUT, FEATURE_INTERNALS, SERVER],
    SERVER_FILES,
  ),
  boundary(
    ["src/features/barbershops/**", "src/features/account/**"],
    [APP, LAYOUT, FEATURES, SERVER],
    SERVER_FILES,
  ),
  boundary(SERVER_FILES, [
    APP,
    LAYOUT,
    {
      regex: "^@/features/[^/]+/(?!server/).+",
      message: "Reach another feature through its index or its server files.",
    },
  ]),
  boundary(
    ["src/features/*/domain/**"],
    [
      APP,
      LAYOUT,
      FEATURE_INTERNALS,
      SERVER,
      {
        regex: "^(react|react-dom|next|better-auth)(/|$)|^\\.\\./",
        message: "The domain is plain TypeScript.",
      },
    ],
  ),
  globalIgnores([
    ".next/**",
    "src/generated/**",
    "next-env.d.ts",
    "playwright-report/**",
    "previas/**",
    "test-results/**",
  ]),
])
