import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { canViewAlgorithmSolution } from "../utils/algorithmAccess";
import { computeCapabilityTier, formatDurationSeconds } from "../utils/qualityExam";
import {
  isM1AnswerCorrect,
  M1_EXAMS,
  M1ExamDefinition,
  M1ExamSubmission,
} from "../data/m1Exams";
import { M1ExamService } from "../services/m1ExamService";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  Lightbulb,
  Lock,
  RefreshCw,
  Send,
  Trophy,
  Unlock,
  Users,
  XCircle,
} from "lucide-react";

interface M1ExamViewProps {
  onSwitchToBangA?: () => void;
}

export const M1ExamView: React.FC<M1ExamViewProps> = ({ onSwitchToBangA }) => {
  const { currentUser, allUsers = [] } = useApp();
  const isStaff = canViewAlgorithmSolution(currentUser);

  const userById = useMemo(() => {
    const map = new Map<string, (typeof allUsers)[number]>();
    for (const u of allUsers) map.set(u.id, u);
    return map;
  }, [allUsers]);

  const [statuses, setStatuses] = useState<Record<string, "open" | "closed">>({});
  const [submissions, setSubmissions] = useState<M1ExamSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshingRanking, setIsRefreshingRanking] = useState(false);

  const [screen, setScreen] = useState<"list" | "take" | "ranking" | "solutions">("list");
  const [activeExam, setActiveExam] = useState<M1ExamDefinition | null>(null);

  // Taking state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHint, setShowHint] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const autoSubmittedRef = useRef(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [st, subs] = await Promise.all([
        M1ExamService.loadStatuses(),
        M1ExamService.loadSubmissions(),
      ]);
      setStatuses(st);
      setSubmissions(subs);
    } finally {
      setLoading(false);
    }
  };

  const refreshSubmissions = async () => {
    setIsRefreshingRanking(true);
    try {
      const subs = await M1ExamService.loadSubmissions();
      setSubmissions(subs);
    } finally {
      setIsRefreshingRanking(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  // Reset in-progress state when switching accounts
  useEffect(() => {
    setAnswers({});
    setStartedAt(0);
    setRemainingSeconds(0);
    setCurrentIdx(0);
    setShowHint(false);
    autoSubmittedRef.current = false;
    if (screen === "take" || (screen === "solutions" && !isStaff)) {
      setActiveExam(null);
      setScreen("list");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id, isStaff]);

  // Countdown timer
  useEffect(() => {
    if (screen !== "take" || !activeExam || startedAt === 0) return;
    const totalSec = activeExam.durationMinutes * 60;
    const tick = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const left = Math.max(0, totalSec - elapsed);
      setRemainingSeconds(left);
      if (left === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void handleSubmitExam(true);
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, activeExam?.id, startedAt]);

  const getStatus = (examId: string): "open" | "closed" => statuses[examId] || "open";

  const handleToggleStatus = async (examId: string) => {
    const next = getStatus(examId) === "open" ? "closed" : "open";
    const updated = await M1ExamService.setExamStatus(examId, next);
    setStatuses(updated);
  };

  const handleStartExam = (exam: M1ExamDefinition) => {
    setActiveExam(exam);
    setAnswers({});
    setCurrentIdx(0);
    setShowHint(false);
    setStartedAt(Date.now());
    setRemainingSeconds(exam.durationMinutes * 60);
    autoSubmittedRef.current = false;
    setNotice(null);
    setScreen("take");
  };

  const handleSubmitExam = async (isTimeout = false) => {
    if (!activeExam || !currentUser || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const results: Record<string, boolean> = {};
      let correctCount = 0;
      for (const q of activeExam.questions) {
        const ok = isM1AnswerCorrect(q, answers[q.id] || "");
        results[q.id] = ok;
        if (ok) correctCount++;
      }
      const totalQuestions = activeExam.questions.length;
      const totalScore = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 1000) / 10 : 0;
      const elapsedSeconds = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));

      const sub: M1ExamSubmission = {
        id: `m1sub-${Date.now()}-${currentUser.id}`,
        examId: activeExam.id,
        userId: currentUser.id,
        fullName: currentUser.fullName,
        username: currentUser.username,
        avatar: currentUser.avatar,
        grade: currentUser.grade,
        startedAt: new Date(startedAt).toISOString(),
        submittedAt: new Date().toISOString(),
        elapsedSeconds: Math.min(elapsedSeconds, activeExam.durationMinutes * 60),
        totalScore,
        correctCount,
        totalQuestions,
        answers: { ...answers },
        results,
      };

      const { submissions: nextSubs, synced } = await M1ExamService.submitExam(sub);
      setSubmissions(nextSubs);
      if (!synced) {
        setNotice(
          `Đã chấm bài (${correctCount}/${totalQuestions} câu, ${totalScore} điểm) nhưng chưa đồng bộ được lên máy chủ. Vui lòng kiểm tra kết nối mạng.`
        );
      } else {
        setNotice(
          isTimeout
            ? `Hết giờ! Hệ thống đã tự động nộp bài cho ${currentUser.fullName} (@${currentUser.username}): ${correctCount}/${totalQuestions} câu đúng (${totalScore}/100 điểm).`
            : `Đã nộp bài thành công cho ${currentUser.fullName} (@${currentUser.username}): ${correctCount}/${totalQuestions} câu đúng (${totalScore}/100 điểm).`
        );
      }
      setScreen("ranking");
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildRanking = (examId: string) => {
    const best = new Map<string, M1ExamSubmission>();
    for (const sub of submissions) {
      if (sub.examId !== examId) continue;
      const prev = best.get(sub.userId);
      if (
        !prev ||
        sub.totalScore > prev.totalScore ||
        (sub.totalScore === prev.totalScore && sub.elapsedSeconds < prev.elapsedSeconds)
      ) {
        best.set(sub.userId, sub);
      }
    }
    return Array.from(best.values())
      .sort((a, b) => {
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
        if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
        return a.elapsedSeconds - b.elapsedSeconds;
      })
      .map((s, idx) => ({ ...s, rank: idx + 1, tier: computeCapabilityTier(s.totalScore) }));
  };

  const activeRanking = useMemo(
    () => (activeExam ? buildRanking(activeExam.id) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeExam?.id, submissions]
  );

  const myBest = (examId: string) => {
    if (!currentUser) return null;
    return buildRanking(examId).find((r) => r.userId === currentUser.id) || null;
  };

  const currentQuestion = activeExam ? activeExam.questions[currentIdx] : null;
  const answeredCount = activeExam
    ? activeExam.questions.filter((q) => (answers[q.id] || "").trim().length > 0).length
    : 0;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50 text-slate-900">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {screen !== "list" ? (
            <button
              type="button"
              onClick={() => {
                setScreen("list");
                setNotice(null);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Danh sách M1</span>
            </button>
          ) : (
            <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <FileText className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-black text-slate-900 truncate">
              {screen === "take" && activeExam
                ? activeExam.title
                : screen === "solutions" && activeExam
                ? `Đáp án & Lời giải — ${activeExam.title}`
                : screen === "ranking" && activeExam
                ? `Bảng xếp hạng — ${activeExam.title}`
                : "Khảo sát Bảng M1 (Tư duy Logic & Toán Tin)"}
            </h1>
            <p className="text-xs text-slate-500 truncate">
              {M1_EXAMS.length} đề thi chuẩn Bảng M1 • Tự động chấm điểm, xếp hạng & đánh giá năng lực
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onSwitchToBangA && screen === "list" && (
            <button
              type="button"
              onClick={onSwitchToBangA}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 cursor-pointer whitespace-nowrap"
            >
              ← Chuyển sang Bảng A (Python)
            </button>
          )}
          {screen === "take" && activeExam && (
            <>
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-mono font-bold border ${
                  remainingSeconds <= 300
                    ? "bg-rose-50 text-rose-700 border-rose-200 animate-pulse"
                    : "bg-blue-50 text-blue-700 border-blue-200"
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>{formatDurationSeconds(remainingSeconds)}</span>
              </div>
              <button
                type="button"
                onClick={() => void handleSubmitExam(false)}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isSubmitting ? "Đang chấm..." : `Nộp bài (${answeredCount}/${activeExam.questions.length})`}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {notice && (
        <div className="mx-4 sm:mx-6 mt-3 px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-medium flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-blue-600 hover:text-blue-900 font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {/* LIST SCREEN */}
        {screen === "list" && (
          <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-5">
            {loading ? (
              <div className="p-10 text-center text-sm text-slate-500 bg-white rounded-2xl border border-slate-200">
                Đang tải ngân hàng đề khảo sát Bảng M1...
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {M1_EXAMS.map((exam) => {
                  const status = getStatus(exam.id);
                  const best = myBest(exam.id);
                  const participantCount = new Set(
                    submissions.filter((s) => s.examId === exam.id).map((s) => s.userId)
                  ).size;

                  return (
                    <div
                      key={exam.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-blue-300 transition-colors"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              status === "open"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {status === "open" ? "Đang mở" : "Đã đóng"}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            {exam.answerOrigin === "official" ? "Đáp án chuẩn" : "Đáp án tự tạo"}
                          </span>
                        </div>

                        <h3 className="text-base font-black text-slate-900">{exam.title}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{exam.subtitle}</p>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-1">
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                            {exam.questions.length} câu hỏi
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-amber-600" />
                            {exam.durationMinutes} phút
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-emerald-600" />
                            {participantCount} thí sinh
                          </span>
                        </div>

                        <a
                          href={exam.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Mở đề gốc ({exam.sourceLabel})</span>
                        </a>

                        {best && !isStaff && (
                          <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100 text-xs flex items-center justify-between gap-2">
                            <span className="font-semibold text-blue-900">
                              Điểm cao nhất: {best.totalScore}/100 ({best.correctCount}/{best.totalQuestions})
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${best.tier.badgeClass}`}>
                              {best.tier.label}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                        {!isStaff && status === "open" && (
                          <button
                            type="button"
                            onClick={() => handleStartExam(exam)}
                            className="flex-1 px-3 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                          >
                            {best ? "Làm lại" : "Bắt đầu làm bài"}
                          </button>
                        )}
                        {isStaff && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveExam(exam);
                              setNotice(null);
                              setScreen("solutions");
                            }}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Đáp án & Lời giải</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setActiveExam(exam);
                            setScreen("ranking");
                            void refreshSubmissions();
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer"
                        >
                          <Trophy className="h-3.5 w-3.5" />
                          <span>Xếp hạng</span>
                        </button>
                        {isStaff && (
                          <button
                            type="button"
                            onClick={() => void handleToggleStatus(exam.id)}
                            title={status === "open" ? "Đóng đề" : "Mở lại đề"}
                            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                          >
                            {status === "open" ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAKE EXAM SCREEN */}
        {screen === "take" && activeExam && currentQuestion && (
          <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5">
            {/* Question Navigator */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-2">
              {activeExam.questions.map((q, idx) => {
                const answered = (answers[q.id] || "").trim().length > 0;
                const active = idx === currentIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setShowHint(false);
                    }}
                    className={`h-9 w-9 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                        : answered
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {q.number}
                  </button>
                );
              })}
            </div>

            {/* Active Question Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-lg bg-blue-600 text-white text-xs font-bold">
                    Câu {currentQuestion.number} / {activeExam.questions.length}
                  </span>
                  <h2 className="text-base sm:text-lg font-black text-slate-900 mt-2">
                    {currentQuestion.title}
                  </h2>
                </div>
                <a
                  href={`${activeExam.pdfUrl}#page=${currentQuestion.pdfPage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 shrink-0"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{currentQuestion.hasDiagram ? "Xem hình minh họa (PDF trang " + currentQuestion.pdfPage + ")" : "Mở trang " + currentQuestion.pdfPage + " PDF"}</span>
                </a>
              </div>

              <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-200">
                {currentQuestion.prompt}
              </p>

              {/* Answer Input */}
              {currentQuestion.type === "choice" && currentQuestion.options ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQuestion.options.map((opt) => {
                    const selected = (answers[currentQuestion.id] || "") === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt }))}
                        className={`p-3.5 rounded-xl border text-left text-sm font-semibold transition-all cursor-pointer ${
                          selected
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : "bg-white text-slate-800 border-slate-200 hover:border-blue-400 hover:bg-blue-50/40"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">Đáp số của bạn:</label>
                  <input
                    type="text"
                    value={answers[currentQuestion.id] || ""}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))}
                    placeholder={currentQuestion.placeholder || "Nhập đáp số..."}
                    className="w-full sm:max-w-md px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
              )}

              {/* Hint toggle (no answers leaked to students) */}
              {currentQuestion.hint && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-900 cursor-pointer"
                  >
                    <Lightbulb className="h-4 w-4" />
                    <span>{showHint ? "Ẩn gợi ý" : "Xem gợi ý tư duy"}</span>
                  </button>
                  {showHint && (
                    <p className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                      {currentQuestion.hint}
                    </p>
                  )}
                </div>
              )}

              {/* Prev / Next */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentIdx((i) => Math.max(0, i - 1));
                    setShowHint(false);
                  }}
                  disabled={currentIdx === 0}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  ← Câu trước
                </button>
                {currentIdx < activeExam.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentIdx((i) => Math.min(activeExam.questions.length - 1, i + 1));
                      setShowHint(false);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                  >
                    Câu tiếp →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleSubmitExam(false)}
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-60"
                  >
                    {isSubmitting ? "Đang chấm..." : "Hoàn tất & Nộp bài"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* RANKING SCREEN */}
        {screen === "ranking" && activeExam && (
          <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-500" />
                  Bảng xếp hạng — {activeExam.title}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeExam.questions.length} câu • {activeExam.durationMinutes} phút • {activeRanking.length} thí sinh đã nộp bài
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void refreshSubmissions()}
                  disabled={isRefreshingRanking}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isRefreshingRanking ? "animate-spin" : ""}`} />
                  <span>Làm mới</span>
                </button>
                {!isStaff && getStatus(activeExam.id) === "open" && (
                  <button
                    type="button"
                    onClick={() => handleStartExam(activeExam)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Làm lại bài
                  </button>
                )}
              </div>
            </div>

            {activeRanking.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
                Chưa có học sinh nào nộp bài cho đề khảo sát này.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-xs">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Hạng</th>
                      <th className="px-4 py-3">Học sinh</th>
                      <th className="px-4 py-3">Lớp</th>
                      <th className="px-4 py-3 text-center">Tổng điểm</th>
                      <th className="px-4 py-3 text-center">Số câu đúng</th>
                      <th className="px-4 py-3 text-center">Thời gian</th>
                      <th className="px-4 py-3">Đánh giá năng lực</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeRanking.map((row) => {
                      const liveUser = userById.get(row.userId);
                      const displayName = liveUser?.fullName || row.fullName;
                      const displayUsername = liveUser?.username || row.username;
                      const displayAvatar = liveUser?.avatar || row.avatar;
                      const displayGrade = liveUser?.grade || row.grade;
                      return (
                        <tr key={row.id} className={row.userId === currentUser?.id ? "bg-blue-50/50" : "hover:bg-slate-50"}>
                          <td className="px-4 py-3 font-black text-slate-800">
                            {row.rank === 1 ? "🥇 1" : row.rank === 2 ? "🥈 2" : row.rank === 3 ? "🥉 3" : row.rank}
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-900">
                            <div className="flex items-center gap-2">
                              <img src={displayAvatar} alt={displayName} className="h-6 w-6 rounded-full bg-slate-100 shrink-0" />
                              <div>
                                <div>{displayName}</div>
                                {displayUsername && (
                                  <div className="text-[11px] font-normal text-slate-500">@{displayUsername}</div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{displayGrade}</td>
                          <td className="px-4 py-3 text-center font-black text-blue-700">{row.totalScore}</td>
                          <td className="px-4 py-3 text-center font-semibold">
                            {row.correctCount}/{row.totalQuestions}
                          </td>
                          <td className="px-4 py-3 text-center font-mono text-slate-600">
                            {formatDurationSeconds(row.elapsedSeconds)}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${row.tier.badgeClass}`}>
                              {row.tier.label}
                            </span>
                            <div className="text-[11px] text-slate-500 mt-1 max-w-xs">{row.tier.summary}</div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Own submission quick summary */}
            {currentUser && (() => {
              const mine = myBest(activeExam.id);
              if (!mine) return null;
              return (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h3 className="text-sm font-black text-slate-900">
                    Kết quả chi tiết bài làm của bạn ({mine.correctCount}/{mine.totalQuestions} đúng)
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
                    {activeExam.questions.map((q) => {
                      const ok = Boolean(mine.results[q.id]);
                      return (
                        <div
                          key={q.id}
                          className={`p-2 rounded-xl border text-xs flex items-center justify-between gap-1 ${
                            ok
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                              : "bg-rose-50 border-rose-200 text-rose-800"
                          }`}
                        >
                          <span className="font-bold">Câu {q.number}</span>
                          {ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* TEACHER / ADMIN ANSWER KEY & SOLUTIONS SCREEN */}
        {screen === "solutions" && isStaff && activeExam && (
          <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-3">
              <span>
                <strong>Chế độ Giáo viên / Quản trị:</strong> Học sinh không xem được mục đáp án & lời giải này.
              </span>
              <a
                href={activeExam.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-blue-700 hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Mở file gốc {activeExam.sourceLabel}</span>
              </a>
            </div>

            {activeExam.questions.map((q) => (
              <div key={q.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600 text-white text-xs font-bold">
                      Câu {q.number}
                    </span>
                    <h3 className="text-sm font-black text-slate-900">{q.title}</h3>
                  </div>
                  <a
                    href={`${activeExam.pdfUrl}#page=${q.pdfPage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Trang {q.pdfPage}
                  </a>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{q.prompt}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-bold border border-emerald-200">
                    Đáp án: {q.answer}
                  </span>
                  {q.acceptedAnswers && q.acceptedAnswers.length > 0 && (
                    <span className="text-slate-500">
                      (Chấp nhận thêm: {q.acceptedAnswers.join(" | ")})
                    </span>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                  <strong className="text-slate-900">Lời giải: </strong>
                  {q.solution}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
