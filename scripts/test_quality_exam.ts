import assert from "node:assert/strict";
import { BANG_A_PROBLEMS } from "../src/data/problems/bangAProblems";
import {
  buildExamRanking,
  computeCapabilityTier,
  computeExamTotals,
  formatDurationSeconds,
  pickRandomBangAProblems,
} from "../src/utils/qualityExam";
import type { QualityExamSubmission } from "../src/types";

function main() {
  // 1. Random pick 4 problems (balanced: 2 Easy, 1 Medium, 1 Hard)
  const p4 = pickRandomBangAProblems(BANG_A_PROBLEMS, 4);
  assert.equal(p4.length, 4);
  assert.equal(new Set(p4.map((p) => p.id)).size, 4);
  assert.equal(p4.filter((p) => p.difficulty === "Dễ").length, 2);
  assert.equal(p4.filter((p) => p.difficulty === "Trung bình").length, 1);
  assert.equal(p4.filter((p) => p.difficulty === "Khó").length, 1);

  // 2. Random pick 5 problems (balanced: 2 Easy, 2 Medium, 1 Hard)
  const p5 = pickRandomBangAProblems(BANG_A_PROBLEMS, 5);
  assert.equal(p5.length, 5);
  assert.equal(new Set(p5.map((p) => p.id)).size, 5);
  assert.equal(p5.filter((p) => p.difficulty === "Dễ").length, 2);
  assert.equal(p5.filter((p) => p.difficulty === "Trung bình").length, 2);
  assert.equal(p5.filter((p) => p.difficulty === "Khó").length, 1);

  // 3. Totals & capability tiers
  const totals = computeExamTotals(["ba-01", "ba-02", "ba-03", "ba-04"], {
    "ba-01": { score: 100, passed: true },
    "ba-02": { score: 100, passed: true },
    "ba-03": { score: 50, passed: false },
    "ba-04": { score: 100, passed: true },
  });
  assert.equal(totals.totalScore, 87.5);
  assert.equal(totals.solvedCount, 3);
  assert.equal(computeCapabilityTier(95).label, "Xuất sắc");
  assert.equal(computeCapabilityTier(80).label, "Giỏi");
  assert.equal(computeCapabilityTier(60).label, "Khá");
  assert.equal(computeCapabilityTier(40).label, "Trung bình");
  assert.equal(computeCapabilityTier(20).label, "Cần cố gắng");

  // 4. Ranking & tie-breakers + best submission per user
  const subs: QualityExamSubmission[] = [
    {
      id: "s1", examId: "e1", userId: "u1", fullName: "An", username: "an", avatar: "", grade: "5A",
      startedAt: "", submittedAt: "", elapsedSeconds: 1800, totalScore: 75, solvedCount: 3, totalProblems: 4, results: {},
    },
    {
      id: "s2", examId: "e1", userId: "u2", fullName: "Bình", username: "binh", avatar: "", grade: "5A",
      startedAt: "", submittedAt: "", elapsedSeconds: 1200, totalScore: 75, solvedCount: 3, totalProblems: 4, results: {},
    },
    {
      id: "s3", examId: "e1", userId: "u1", fullName: "An", username: "an", avatar: "", grade: "5A",
      startedAt: "", submittedAt: "", elapsedSeconds: 1500, totalScore: 90, solvedCount: 3, totalProblems: 4, results: {},
    },
  ];
  const ranking = buildExamRanking({ id: "e1", problemIds: ["ba-01", "ba-02", "ba-03", "ba-04"] }, subs);
  assert.equal(ranking.length, 2);
  assert.equal(ranking[0].userId, "u1"); // 90 > 75
  assert.equal(ranking[0].rank, 1);
  assert.equal(ranking[1].userId, "u2");
  assert.equal(ranking[1].rank, 2);

  // 5. Duration formatter
  assert.equal(formatDurationSeconds(65), "01:05");
  assert.equal(formatDurationSeconds(3661), "01:01:01");

  console.log("All quality exam tests passed!");
}

main();
