import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { BANG_A_PROBLEMS } from "../src/data/problems/bangAProblems";
import { classifyProblem } from "../src/data/problems/algoTree";

const DIFF_ORDER: Record<string, number> = { "Dễ": 0, "Trung bình": 1, "Khó": 2, "HSG": 3 };

function main() {
  assert.equal(BANG_A_PROBLEMS.length, 68, `Expected 68 Đề thi Bảng A problems, got ${BANG_A_PROBLEMS.length}`);

  const ids = new Set<string>();
  let prevRank = 0;
  let totalTests = 0;
  let failed = 0;

  for (const p of BANG_A_PROBLEMS) {
    assert.ok(!ids.has(p.id), `Duplicate id: ${p.id}`);
    ids.add(p.id);
    assert.equal(p.topic, "Đề thi Bảng A", `${p.id} topic must be Đề thi Bảng A`);
    assert.ok(p.sampleSolution && p.sampleSolution.trim().length > 0, `${p.id} missing sampleSolution`);
    assert.ok(p.testCases.length > 0, `${p.id} has no testCases`);

    const rank = DIFF_ORDER[p.difficulty] ?? 99;
    assert.ok(rank >= prevRank, `Problem ${p.id} (${p.difficulty}) is out of easy->hard order`);
    prevRank = rank;

    const leaf = classifyProblem(p);
    const expectedLeaf =
      p.difficulty === "Dễ" ? "ba-easy" : p.difficulty === "Trung bình" ? "ba-medium" : "ba-hard";
    assert.equal(leaf, expectedLeaf, `${p.id} classified as ${leaf}, expected ${expectedLeaf}`);

    for (const tc of p.testCases) {
      totalTests++;
      const res = spawnSync("python3", ["-c", p.sampleSolution!], {
        input: tc.input,
        encoding: "utf8",
        timeout: 5000,
      });
      if (res.status !== 0) {
        failed++;
        console.error(`[ERROR] ${p.id} (${p.title}) / ${tc.id}: exit=${res.status}\n${res.stderr}`);
        continue;
      }
      const actual = (res.stdout || "").replace(/\r\n/g, "\n").trimEnd();
      const expected = tc.expectedOutput.replace(/\r\n/g, "\n").trimEnd();
      if (actual !== expected) {
        failed++;
        console.error(
          `[FAIL] ${p.id} (${p.title}) / ${tc.id}:\n  input: ${JSON.stringify(tc.input)}\n  expected: ${JSON.stringify(expected)}\n  actual:   ${JSON.stringify(actual)}`
        );
      }
    }
  }

  console.log(`Checked ${BANG_A_PROBLEMS.length} problems, ${totalTests} test cases, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

main();
