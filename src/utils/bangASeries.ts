import type {
  AlgorithmProblem,
  QualityExam,
  QualityExamAggregateRow,
  QualityExamSubmission,
} from "../types";
import { computeCapabilityTier } from "./qualityExam";

export const BANG_A_SERIES_ID = "bang-a-series-v1";

interface RoundBlueprint {
  roundNumber: number;
  phaseLabel: "Khởi động" | "Tăng tốc" | "Về đích";
  easy: number;
  medium: number;
  hard: number;
  durationMinutes: number;
}

/**
 * Kế hoạch phân bổ chuẩn cho toàn bộ 68 bài Đề thi Bảng A (24 Dễ, 26 Trung bình, 18 Khó):
 * - Giai đoạn 1 (Khởi động, Đợt 1–4): 4 đợt × 5 bài = 20 bài (12 Dễ, 8 TB), 60 phút/đợt
 * - Giai đoạn 2 (Tăng tốc, Đợt 5–10): 6 đợt × 5 bài = 30 bài (12 Dễ, 12 TB, 6 Khó), 75 phút/đợt
 * - Giai đoạn 3 (Về đích, Đợt 11–14): 2 đợt × 5 bài + 2 đợt × 4 bài = 18 bài (6 TB, 12 Khó), 90 phút/đợt
 * Tổng: 24 Dễ + 26 TB + 18 Khó = 68 bài (100% ngân hàng, 0 trùng lặp, 0 bỏ sót).
 */
export const BANG_A_ROUND_BLUEPRINTS: RoundBlueprint[] = [
  // Giai đoạn 1: Khởi động (4 đợt)
  { roundNumber: 1, phaseLabel: "Khởi động", easy: 3, medium: 2, hard: 0, durationMinutes: 60 },
  { roundNumber: 2, phaseLabel: "Khởi động", easy: 3, medium: 2, hard: 0, durationMinutes: 60 },
  { roundNumber: 3, phaseLabel: "Khởi động", easy: 3, medium: 2, hard: 0, durationMinutes: 60 },
  { roundNumber: 4, phaseLabel: "Khởi động", easy: 3, medium: 2, hard: 0, durationMinutes: 60 },
  // Giai đoạn 2: Tăng tốc (6 đợt)
  { roundNumber: 5, phaseLabel: "Tăng tốc", easy: 2, medium: 2, hard: 1, durationMinutes: 75 },
  { roundNumber: 6, phaseLabel: "Tăng tốc", easy: 2, medium: 2, hard: 1, durationMinutes: 75 },
  { roundNumber: 7, phaseLabel: "Tăng tốc", easy: 2, medium: 2, hard: 1, durationMinutes: 75 },
  { roundNumber: 8, phaseLabel: "Tăng tốc", easy: 2, medium: 2, hard: 1, durationMinutes: 75 },
  { roundNumber: 9, phaseLabel: "Tăng tốc", easy: 2, medium: 2, hard: 1, durationMinutes: 75 },
  { roundNumber: 10, phaseLabel: "Tăng tốc", easy: 2, medium: 2, hard: 1, durationMinutes: 75 },
  // Giai đoạn 3: Về đích (4 đợt)
  { roundNumber: 11, phaseLabel: "Về đích", easy: 0, medium: 2, hard: 3, durationMinutes: 90 },
  { roundNumber: 12, phaseLabel: "Về đích", easy: 0, medium: 2, hard: 3, durationMinutes: 90 },
  { roundNumber: 13, phaseLabel: "Về đích", easy: 0, medium: 1, hard: 3, durationMinutes: 90 },
  { roundNumber: 14, phaseLabel: "Về đích", easy: 0, medium: 1, hard: 3, durationMinutes: 90 },
];

export function generateBangASeriesExams(pool: AlgorithmProblem[]): QualityExam[] {
  const easy = pool.filter((p) => p.difficulty === "Dễ");
  const medium = pool.filter((p) => p.difficulty === "Trung bình");
  const hard = pool.filter((p) => p.difficulty === "Khó" || p.difficulty === "HSG");

  let ei = 0;
  let mi = 0;
  let hi = 0;
  const baseCreated = Date.parse("2026-12-01T00:00:00.000Z");

  const exams: QualityExam[] = [];

  for (const bp of BANG_A_ROUND_BLUEPRINTS) {
    const picked: string[] = [];
    for (let i = 0; i < bp.easy && ei < easy.length; i++) picked.push(easy[ei++].id);
    for (let i = 0; i < bp.medium && mi < medium.length; i++) picked.push(medium[mi++].id);
    for (let i = 0; i < bp.hard && hi < hard.length; i++) picked.push(hard[hi++].id);

    if (picked.length === 0) continue;

    const parts: string[] = [];
    if (bp.easy > 0) parts.push(`${bp.easy} Dễ`);
    if (bp.medium > 0) parts.push(`${bp.medium} TB`);
    if (bp.hard > 0) parts.push(`${bp.hard} Khó`);

    const padded = String(bp.roundNumber).padStart(2, "0");
    exams.push({
      id: `qexam-ba-round-${padded}`,
      title: `Đợt ${padded}: ${bp.phaseLabel} (${parts.join(" · ")})`,
      description: `Khảo sát chuẩn Bảng A đợt ${bp.roundNumber}/14 — Giai đoạn ${bp.phaseLabel}: ${picked.length} bài (${parts.join(", ")}), thời gian ${bp.durationMinutes} phút.`,
      durationMinutes: bp.durationMinutes,
      problemIds: picked,
      selectionMode: "manual",
      status: "open",
      createdBy: "system",
      createdByName: "Hệ thống PyEdu",
      createdAt: new Date(baseCreated + bp.roundNumber * 60_000).toISOString(),
      seriesId: BANG_A_SERIES_ID,
      roundNumber: bp.roundNumber,
      phaseLabel: bp.phaseLabel,
    });
  }

  return exams;
}

/**
 * Sắp xếp các đợt khảo sát theo thứ tự roundNumber tăng dần.
 */
export function sortExamsByRound(exams: QualityExam[]): QualityExam[] {
  return [...exams].sort((a, b) => {
    const ra = a.roundNumber ?? Number.MAX_SAFE_INTEGER;
    const rb = b.roundNumber ?? Number.MAX_SAFE_INTEGER;
    if (ra !== rb) return ra - rb;
    return (b.createdAt || "").localeCompare(a.createdAt || "");
  });
}

/**
 * Tổng hợp điểm kết quả của học sinh qua nhiều đợt khảo sát để xếp hạng chung:
 * - Mỗi đợt lấy bài nộp tốt nhất của học sinh (điểm cao nhất, bằng điểm thì AC nhiều hơn, ít thời gian hơn).
 * - Tổng điểm tích lũy = tổng điểm các đợt đã hoàn thành.
 * - Sắp xếp: tổng điểm tích lũy giảm dần -> số đợt hoàn thành giảm dần -> tổng bài AC giảm dần -> tổng thời gian tăng dần.
 */
export function buildAggregateRanking(
  exams: QualityExam[],
  submissions: QualityExamSubmission[]
): QualityExamAggregateRow[] {
  const orderedExams = sortExamsByRound(exams);
  const examIdSet = new Set(orderedExams.map((e) => e.id));

  // Best submission per (userId, examId)
  const bestPerUserExam = new Map<string, Map<string, QualityExamSubmission>>();
  const userMeta = new Map<string, Pick<QualityExamSubmission, "userId" | "fullName" | "username" | "avatar" | "grade">>();

  for (const sub of submissions) {
    if (!examIdSet.has(sub.examId)) continue;
    if (!userMeta.has(sub.userId)) {
      userMeta.set(sub.userId, {
        userId: sub.userId,
        fullName: sub.fullName,
        username: sub.username,
        avatar: sub.avatar,
        grade: sub.grade,
      });
    }
    let userMap = bestPerUserExam.get(sub.userId);
    if (!userMap) {
      userMap = new Map();
      bestPerUserExam.set(sub.userId, userMap);
    }
    const prev = userMap.get(sub.examId);
    const isBetter =
      !prev ||
      sub.totalScore > prev.totalScore ||
      (sub.totalScore === prev.totalScore && sub.solvedCount > prev.solvedCount) ||
      (sub.totalScore === prev.totalScore &&
        sub.solvedCount === prev.solvedCount &&
        sub.elapsedSeconds < prev.elapsedSeconds);
    if (isBetter) {
      userMap.set(sub.examId, sub);
    }
  }

  const rows: Omit<QualityExamAggregateRow, "rank">[] = [];
  for (const [userId, userMap] of bestPerUserExam.entries()) {
    const meta = userMeta.get(userId)!;
    let totalAggregateScore = 0;
    let totalSolved = 0;
    let totalProblemsAttempted = 0;
    let totalElapsedSeconds = 0;
    const roundScores: Record<string, { score: number; solvedCount: number; totalProblems: number }> = {};

    for (const exam of orderedExams) {
      const sub = userMap.get(exam.id);
      if (!sub) continue;
      totalAggregateScore += sub.totalScore;
      totalSolved += sub.solvedCount;
      totalProblemsAttempted += sub.totalProblems || exam.problemIds.length;
      totalElapsedSeconds += sub.elapsedSeconds;
      roundScores[exam.id] = {
        score: sub.totalScore,
        solvedCount: sub.solvedCount,
        totalProblems: sub.totalProblems || exam.problemIds.length,
      };
    }

    const completedRounds = userMap.size;
    const roundedTotal = Math.round(totalAggregateScore * 10) / 10;
    const avgScore = completedRounds > 0 ? Math.round((totalAggregateScore / completedRounds) * 10) / 10 : 0;

    rows.push({
      userId,
      fullName: meta.fullName,
      username: meta.username,
      avatar: meta.avatar,
      grade: meta.grade,
      completedRounds,
      totalRounds: orderedExams.length,
      totalAggregateScore: roundedTotal,
      avgScore,
      totalSolved,
      totalProblemsAttempted,
      totalElapsedSeconds,
      roundScores,
      tier: computeCapabilityTier(avgScore),
    });
  }

  rows.sort((a, b) => {
    if (b.totalAggregateScore !== a.totalAggregateScore) return b.totalAggregateScore - a.totalAggregateScore;
    if (b.completedRounds !== a.completedRounds) return b.completedRounds - a.completedRounds;
    if (b.totalSolved !== a.totalSolved) return b.totalSolved - a.totalSolved;
    return a.totalElapsedSeconds - b.totalElapsedSeconds;
  });

  return rows.map((r, idx) => ({ ...r, rank: idx + 1 }));
}
