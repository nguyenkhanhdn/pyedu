import type {
  AlgorithmProblem,
  QualityCapabilityTier,
  QualityExam,
  QualityExamRankingRow,
  QualityExamSubmission,
} from "../types";

export const MIN_EXAM_PROBLEMS = 4;
export const MAX_EXAM_PROBLEMS = 5;

function shuffle<T>(arr: T[], rng: () => number = Math.random): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Chọn ngẫu nhiên 4 hoặc 5 bài cân đối theo độ khó từ ngân hàng Đề thi Bảng A.
 * - 4 bài: 2 Dễ, 1 Trung bình, 1 Khó
 * - 5 bài: 2 Dễ, 2 Trung bình, 1 Khó
 */
export function pickRandomBangAProblems(
  pool: AlgorithmProblem[],
  count: number,
  rng: () => number = Math.random
): AlgorithmProblem[] {
  const target = Math.max(MIN_EXAM_PROBLEMS, Math.min(MAX_EXAM_PROBLEMS, count));
  const easy = shuffle(pool.filter((p) => p.difficulty === "Dễ"), rng);
  const medium = shuffle(pool.filter((p) => p.difficulty === "Trung bình"), rng);
  const hard = shuffle(pool.filter((p) => p.difficulty === "Khó" || p.difficulty === "HSG"), rng);

  const easyQuota = Math.min(2, easy.length);
  const hardQuota = Math.min(1, hard.length);
  const mediumQuota = Math.min(target - easyQuota - hardQuota, medium.length);

  const picked: AlgorithmProblem[] = [
    ...easy.slice(0, easyQuota),
    ...medium.slice(0, mediumQuota),
    ...hard.slice(0, hardQuota),
  ];

  if (picked.length < target) {
    const pickedIds = new Set(picked.map((p) => p.id));
    const rest = shuffle(pool.filter((p) => !pickedIds.has(p.id)), rng);
    picked.push(...rest.slice(0, target - picked.length));
  }

  const diffRank: Record<string, number> = { "Dễ": 0, "Trung bình": 1, "Khó": 2, "HSG": 3 };
  return picked.slice(0, target).sort((a, b) => (diffRank[a.difficulty] ?? 9) - (diffRank[b.difficulty] ?? 9));
}

export function computeCapabilityTier(scorePercent: number): QualityCapabilityTier {
  if (scorePercent >= 90) {
    return {
      label: "Xuất sắc",
      badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
      summary: "Nắm vững tư duy thuật toán Bảng A, sẵn sàng thi cấp cao hơn.",
    };
  }
  if (scorePercent >= 75) {
    return {
      label: "Giỏi",
      badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
      summary: "Giải quyết tốt hầu hết dạng bài, cần luyện thêm bài nâng cao.",
    };
  }
  if (scorePercent >= 55) {
    return {
      label: "Khá",
      badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
      summary: "Kiến thức nền tảng ổn, cần tối ưu thêm thuật toán và trường hợp biên.",
    };
  }
  if (scorePercent >= 35) {
    return {
      label: "Trung bình",
      badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
      summary: "Cần ôn tập thêm bài cơ bản và rèn kỹ năng đọc đề, xử lý dữ liệu.",
    };
  }
  return {
    label: "Cần cố gắng",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    summary: "Nên bắt đầu từ nhóm Dễ / Cơ bản trong Đề thi Bảng A để củng cố nền tảng.",
  };
}

/**
 * Xếp hạng học sinh trong kỳ khảo sát:
 * - Mỗi học sinh lấy bài nộp tốt nhất (điểm cao nhất, bằng điểm thì ít thời gian hơn).
 * - Sắp xếp: tổng điểm giảm dần -> số bài đạt 100% giảm dần -> thời gian làm bài tăng dần.
 */
export function buildExamRanking(
  exam: Pick<QualityExam, "id" | "problemIds">,
  submissions: QualityExamSubmission[]
): QualityExamRankingRow[] {
  const bestByUser = new Map<string, QualityExamSubmission>();

  for (const sub of submissions) {
    if (sub.examId !== exam.id) continue;
    const prev = bestByUser.get(sub.userId);
    if (!prev) {
      bestByUser.set(sub.userId, sub);
      continue;
    }
    const isBetter =
      sub.totalScore > prev.totalScore ||
      (sub.totalScore === prev.totalScore && sub.solvedCount > prev.solvedCount) ||
      (sub.totalScore === prev.totalScore &&
        sub.solvedCount === prev.solvedCount &&
        sub.elapsedSeconds < prev.elapsedSeconds);
    if (isBetter) {
      bestByUser.set(sub.userId, sub);
    }
  }

  const sorted = Array.from(bestByUser.values()).sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.solvedCount !== a.solvedCount) return b.solvedCount - a.solvedCount;
    return a.elapsedSeconds - b.elapsedSeconds;
  });

  return sorted.map((sub, idx) => ({
    ...sub,
    rank: idx + 1,
    tier: computeCapabilityTier(sub.totalScore),
  }));
}

export function computeExamTotals(
  problemIds: string[],
  results: Record<string, { score: number; passed: boolean }>
): { totalScore: number; solvedCount: number; totalProblems: number } {
  const totalProblems = problemIds.length;
  if (totalProblems === 0) return { totalScore: 0, solvedCount: 0, totalProblems: 0 };
  let sumScore = 0;
  let solvedCount = 0;
  for (const id of problemIds) {
    const r = results[id];
    if (!r) continue;
    sumScore += Math.max(0, Math.min(100, r.score));
    if (r.passed) solvedCount += 1;
  }
  const totalScore = Math.round((sumScore / totalProblems) * 10) / 10;
  return { totalScore, solvedCount, totalProblems };
}

export function formatDurationSeconds(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}
