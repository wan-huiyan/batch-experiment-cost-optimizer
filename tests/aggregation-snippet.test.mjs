/** Runs the permutation counting line from the aggregation example on a negative real effect. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

describe("aggregation example", () => {
  it("compares sizes on both sides, so a negative real effect works", () => {
    const skill = readFileSync(resolve(ROOT, "plugins/batch-experiment-cost-optimizer/SKILL.md"), "utf-8");
    const line = skill.split("\n").map((l) => l.trim()).find((l) => l.startsWith("n_extreme = "));
    assert.ok(line);
    const code = `real_effect = -5.0\nperm_effects = [abs(x) for x in (1.0, -2.0, 3.0, 9.0)]\n${line}\nprint(n_extreme)`;
    const run = spawnSync("python3", ["-c", code], { encoding: "utf-8" });
    assert.equal(run.stdout.trim(), "1", run.stderr);
  });
});
