// Runs the browser tests against a production build: `npm run test:e2e:prod`.
//
// The dev server is several times slower than what visitors get, so speed
// numbers only mean something here. The build is made with the sample
// catalogue switched on, so the shop has products without a database; when
// the tests finish it is built again without it, so a sample-catalogue build
// is never left behind in .next.
//
// Extra arguments go to Playwright, e.g. `npm run test:e2e:prod -- perf`.
import { spawnSync } from "node:child_process";

const testEnv = { ...process.env, NEXT_PUBLIC_PREVIEW_CATALOGUE: "1", E2E_TARGET: "prod" };
const run = (args, env) => spawnSync("npx", args, { stdio: "inherit", env, shell: true }).status ?? 1;

let status = run(["next", "build"], testEnv);
if (status === 0) status = run(["playwright", "test", ...process.argv.slice(2)], testEnv);
const rebuilt = run(["next", "build"], process.env);
process.exit(status || rebuilt);
