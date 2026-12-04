import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { canViewAlgorithmSolution } from "../src/utils/algorithmAccess";
import { ALGORITHM_PROBLEMS } from "../src/data/problemsData";

test("canViewAlgorithmSolution allows only active teachers and admins", () => {
  assert.equal(canViewAlgorithmSolution({ role: "teacher", status: "active" }), true);
  assert.equal(canViewAlgorithmSolution({ role: "admin", status: "active" }), true);
  assert.equal(canViewAlgorithmSolution({ role: "teacher" }), true);

  assert.equal(canViewAlgorithmSolution({ role: "student", status: "active" }), false);
  assert.equal(canViewAlgorithmSolution({ role: "student" }), false);
  assert.equal(canViewAlgorithmSolution({ role: "deleted" }), false);
  assert.equal(canViewAlgorithmSolution(null), false);
  assert.equal(canViewAlgorithmSolution(undefined), false);
  assert.equal(canViewAlgorithmSolution({ role: "teacher", status: "pending" }), false);
  assert.equal(canViewAlgorithmSolution({ role: "teacher", status: "blocked" }), false);
});

test("AlgorithmView enforces teacher-only solution tab and removes student Bài mẫu links", () => {
  const src = fs.readFileSync(path.resolve("src/components/AlgorithmView.tsx"), "utf8");
  assert.match(src, /const canViewSolution = canViewAlgorithmSolution\(currentUser\);/);
  assert.match(src, /\{canViewSolution && \(\s*<button[\s\S]*?setWorkspaceTab\('solution'\)[\s\S]*?Lời giải/m);
  assert.match(src, /\{canViewSolution && workspaceTab === 'solution' && \(/);
  assert.doesNotMatch(src, /SampleSolutionPanel/);
  assert.doesNotMatch(src, /sang tab Bài mẫu/);
  assert.doesNotMatch(src, /Gợi ý cuối cùng nằm ở tab/);
});

test("every algorithm problem includes both explanation and reference solution for teachers", () => {
  assert.ok(ALGORITHM_PROBLEMS.length > 0);
  const missing = ALGORITHM_PROBLEMS.filter(
    (p) => !p.sampleSolution?.trim() || !p.solutionExplanation?.trim()
  );
  assert.equal(missing.length, 0, `Missing solution data for: ${missing.map((m) => m.id).join(", ")}`);
});
