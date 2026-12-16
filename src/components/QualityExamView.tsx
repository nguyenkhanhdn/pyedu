import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import type {
  AlgorithmProblem,
  QualityExam,
  QualityExamProblemResult,
  QualityExamSubmission,
} from "../types";
import { QualityExamService } from "../services/qualityExamService";
import { PythonRunner } from "../utils/pythonRunner";
import { canViewAlgorithmSolution } from "../utils/algorithmAccess";
import {
  buildExamRanking,
  computeCapabilityTier,
  computeExamTotals,
  formatDurationSeconds,
  MAX_EXAM_PROBLEMS,
  MIN_EXAM_PROBLEMS,
  pickRandomBangAProblems,
} from "../utils/qualityExam";
import {
  BANG_A_SERIES_ID,
  buildAggregateRanking,
  generateBangASeriesExams,
  sortExamsByRound,
} from "../utils/bangASeries";
import { BANG_A_BANK_NAME } from "../data/problems/bangAProblems";
import { CodeEditor } from "./CodeEditor";
import { M1ExamView } from "./M1ExamView";
import { RichInline, RichText } from "./RichText";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Code,
  Eye,
  Lightbulb,
  Lock,
  Play,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Shuffle,
  Trash2,
  Trophy,
  Unlock,
  Users,
  XCircle,
} from "lucide-react";

const DIFF_BADGE: Record<string, string> = {
  "Dễ": "bg-green-100 text-green-800",
  "Trung bình": "bg-amber-100 text-amber-800",
  "Khó": "bg-rose-100 text-rose-800",
  "HSG": "bg-purple-100 text-purple-800",
};

export const QualityExamView: React.FC = () => {
  const { currentUser, allUsers = [], algorithmProblems = [] } = useApp();
  const isStaff = canViewAlgorithmSolution(currentUser);

  const userById = useMemo(() => {
    const map = new Map<string, (typeof allUsers)[number]>();
    for (const u of allUsers) map.set(u.id, u);
    return map;
  }, [allUsers]);

  const bangAPool = useMemo(
    () => algorithmProblems.filter((p) => p.id.startsWith("ba-") || p.topic === BANG_A_BANK_NAME),
    [algorithmProblems]
  );

  const problemById = useMemo(() => {
    const map = new Map<string, AlgorithmProblem>();
    for (const p of algorithmProblems) map.set(p.id, p);
    return map;
  }, [algorithmProblems]);

  const [exams, setExams] = useState<QualityExam[]>([]);
  const [submissions, setSubmissions] = useState<QualityExamSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [examTrack, setExamTrack] = useState<"bang_a" | "m1">("bang_a");
  const [phaseFilter, setPhaseFilter] = useState<"all" | "Khởi động" | "Tăng tốc" | "Về đích" | "custom">("all");
  const [isSyncingSeries, setIsSyncingSeries] = useState(false);
  const [screen, setScreen] = useState<"list" | "create" | "take" | "ranking" | "manage" | "aggregate">("list");

  // Active exam state for ranking / taking / managing
  const [activeExam, setActiveExam] = useState<QualityExam | null>(null);

  // Manage (view & swap) exam problems state (teacher/admin)
  const [manageProblemIds, setManageProblemIds] = useState<string[]>([]);
  const [expandedProblemId, setExpandedProblemId] = useState<string | null>(null);
  const [swappingIdx, setSwappingIdx] = useState<number | null>(null);
  const [swapSearch, setSwapSearch] = useState("");
  const [swapDiff, setSwapDiff] = useState<"all" | "Dễ" | "Trung bình" | "Khó">("all");
  const [isSavingManage, setIsSavingManage] = useState(false);

  // Create exam form (teacher/admin)
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [problemCount, setProblemCount] = useState<4 | 5>(4);
  const [selectionMode, setSelectionMode] = useState<"random" | "manual">("random");
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerDiff, setPickerDiff] = useState<"all" | "Dễ" | "Trung bình" | "Khó">("all");
  const [formError, setFormError] = useState<string | null>(null);

  // Taking exam state (student)
  const [examStartedAt, setExamStartedAt] = useState<number>(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [currentProblemIdx, setCurrentProblemIdx] = useState(0);
  const [codeMap, setCodeMap] = useState<Record<string, string>>({});
  const [resultMap, setResultMap] = useState<Record<string, QualityExamProblemResult>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [isSubmittingAll, setIsSubmittingAll] = useState(false);
  const [sampleOutput, setSampleOutput] = useState<{ output: string; error?: string; ok: boolean } | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const autoSubmittedRef = useRef(false);

  const [isRefreshingRanking, setIsRefreshingRanking] = useState(false);

  const refreshSubmissions = async () => {
    setIsRefreshingRanking(true);
    try {
      const sub = await QualityExamService.loadSubmissions();
      setSubmissions(sub);
    } finally {
      setIsRefreshingRanking(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const [ex, sub] = await Promise.all([
          QualityExamService.loadExams(),
          QualityExamService.loadSubmissions(),
        ]);
        if (mounted) {
          setExams(ex);
          setSubmissions(sub);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Reset in-progress exam state whenever the logged-in account changes
  useEffect(() => {
    setCodeMap({});
    setResultMap({});
    setExamStartedAt(0);
    setRemainingSeconds(0);
    setSampleOutput(null);
    setCurrentProblemIdx(0);
    autoSubmittedRef.current = false;
    if (screen === "take") {
      setActiveExam(null);
      setScreen("list");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  // Countdown timer during exam
  useEffect(() => {
    if (screen !== "take" || !activeExam || examStartedAt === 0) return;
    const totalSec = activeExam.durationMinutes * 60;
    const tick = () => {
      const elapsed = Math.floor((Date.now() - examStartedAt) / 1000);
      const left = Math.max(0, totalSec - elapsed);
      setRemainingSeconds(left);
      if (left === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void handleSubmitAll(true);
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, activeExam?.id, examStartedAt]);

  const handleOpenCreate = () => {
    setTitle(`Khảo sát chất lượng Bảng A #${exams.length + 1}`);
    setDescription("Bài khảo sát đánh giá năng lực tư duy thuật toán từ ngân hàng Đề thi Bảng A.");
    setDurationMinutes(60);
    setProblemCount(4);
    setSelectionMode("random");
    const randomPick = pickRandomBangAProblems(bangAPool, 4);
    setPickedIds(randomPick.map((p) => p.id));
    setFormError(null);
    setScreen("create");
  };

  const handleRandomizePick = (count: 4 | 5 = problemCount) => {
    const picked = pickRandomBangAProblems(bangAPool, count);
    setPickedIds(picked.map((p) => p.id));
    setFormError(null);
  };

  const handleToggleManualProblem = (id: string) => {
    setFormError(null);
    setPickedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_EXAM_PROBLEMS) {
        setFormError(`Mỗi kỳ khảo sát chỉ chọn tối đa ${MAX_EXAM_PROBLEMS} đề.`);
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!title.trim()) {
      setFormError("Vui lòng nhập tên kỳ khảo sát.");
      return;
    }
    if (pickedIds.length < MIN_EXAM_PROBLEMS || pickedIds.length > MAX_EXAM_PROBLEMS) {
      setFormError(`Vui lòng chọn từ ${MIN_EXAM_PROBLEMS} đến ${MAX_EXAM_PROBLEMS} đề trong ngân hàng Đề thi Bảng A.`);
      return;
    }
    if (durationMinutes < 15 || durationMinutes > 180) {
      setFormError("Thời gian làm bài nên từ 15 đến 180 phút (khuyến nghị 60–90 phút).");
      return;
    }

    const exam: QualityExam = {
      id: `qexam-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      durationMinutes,
      problemIds: pickedIds,
      selectionMode,
      status: "open",
      createdBy: currentUser.id,
      createdByName: currentUser.fullName,
      createdAt: new Date().toISOString(),
    };
    const next = await QualityExamService.createExam(exam);
    setExams(next);
    setNotice(`Đã tạo kỳ khảo sát "${exam.title}" với ${exam.problemIds.length} đề (${exam.durationMinutes} phút).`);
    setScreen("list");
  };

  const handleToggleExamStatus = async (exam: QualityExam) => {
    const nextStatus = exam.status === "open" ? "closed" : "open";
    const next = await QualityExamService.updateExamStatus(exam.id, nextStatus);
    setExams(next);
  };

  const handleDeleteExam = async (examId: string) => {
    const next = await QualityExamService.deleteExam(examId);
    setExams(next);
    if (activeExam?.id === examId) {
      setActiveExam(null);
      setScreen("list");
    }
  };

  const handleStartExam = (exam: QualityExam) => {
    const initialCodes: Record<string, string> = {};
    for (const pid of exam.problemIds) {
      const p = problemById.get(pid);
      initialCodes[pid] = p?.starterCode || "";
    }
    setActiveExam(exam);
    setCodeMap(initialCodes);
    setResultMap({});
    setCurrentProblemIdx(0);
    setSampleOutput(null);
    setShowHints(false);
    setExamStartedAt(Date.now());
    setRemainingSeconds(exam.durationMinutes * 60);
    autoSubmittedRef.current = false;
    setNotice(null);
    setScreen("take");
  };

  const currentProblem: AlgorithmProblem | null =
    activeExam && activeExam.problemIds[currentProblemIdx]
      ? problemById.get(activeExam.problemIds[currentProblemIdx]) || null
      : null;

  const handleRunSample = async () => {
    if (!currentProblem) return;
    setIsRunning(true);
    setSampleOutput(null);
    try {
      const code = codeMap[currentProblem.id] || "";
      const input = currentProblem.sampleCases?.[0]?.input || "";
      const res = await PythonRunner.runCode(code, input);
      setSampleOutput({
        ok: res.success,
        output: res.output || "",
        error: res.error,
      });
    } catch (err: any) {
      setSampleOutput({ ok: false, output: "", error: err?.message || "Lỗi thực thi" });
    } finally {
      setIsRunning(false);
    }
  };

  const handleGradeCurrent = async () => {
    if (!currentProblem) return;
    setIsGrading(true);
    try {
      const code = codeMap[currentProblem.id] || "";
      const evalRes = await PythonRunner.evaluateTestSuite(code, currentProblem.testCases || []);
      const probRes: QualityExamProblemResult = {
        problemId: currentProblem.id,
        code,
        score: evalRes.score,
        passedTests: evalRes.passedTests,
        totalTests: evalRes.totalTests,
        passed: evalRes.passed,
        runtimeMs: evalRes.runtimeMs,
      };
      setResultMap((prev) => ({ ...prev, [currentProblem.id]: probRes }));
      setNotice(
        `Đã chấm "${currentProblem.title}": ${evalRes.passedTests}/${evalRes.totalTests} test (${evalRes.score} điểm).`
      );
    } finally {
      setIsGrading(false);
    }
  };

  const handleSubmitAll = async (isTimeout = false) => {
    if (!activeExam || !currentUser || isSubmittingAll) return;
    setIsSubmittingAll(true);
    try {
      const updatedResults: Record<string, QualityExamProblemResult> = { ...resultMap };
      for (const pid of activeExam.problemIds) {
        if (updatedResults[pid]) continue;
        const p = problemById.get(pid);
        const code = codeMap[pid] || "";
        if (!p || !code.trim() || code.trim() === (p.starterCode || "").trim()) {
          updatedResults[pid] = {
            problemId: pid,
            code,
            score: 0,
            passedTests: 0,
            totalTests: p?.testCases?.length || 0,
            passed: false,
            runtimeMs: 0,
          };
          continue;
        }
        const evalRes = await PythonRunner.evaluateTestSuite(code, p.testCases || []);
        updatedResults[pid] = {
          problemId: pid,
          code,
          score: evalRes.score,
          passedTests: evalRes.passedTests,
          totalTests: evalRes.totalTests,
          passed: evalRes.passed,
          runtimeMs: evalRes.runtimeMs,
        };
      }

      const elapsedSeconds = Math.max(1, Math.floor((Date.now() - examStartedAt) / 1000));
      const { totalScore, solvedCount, totalProblems } = computeExamTotals(
        activeExam.problemIds,
        updatedResults
      );

      const submission: QualityExamSubmission = {
        id: `qsub-${Date.now()}-${currentUser.id}`,
        examId: activeExam.id,
        userId: currentUser.id,
        fullName: currentUser.fullName,
        username: currentUser.username,
        avatar: currentUser.avatar,
        grade: currentUser.grade,
        startedAt: new Date(examStartedAt).toISOString(),
        submittedAt: new Date().toISOString(),
        elapsedSeconds: Math.min(elapsedSeconds, activeExam.durationMinutes * 60),
        totalScore,
        solvedCount,
        totalProblems,
        results: updatedResults,
      };

      const { submissions: nextSubs, synced } = await QualityExamService.submitExam(submission);
      setSubmissions(nextSubs);
      setResultMap(updatedResults);
      if (!synced) {
        setNotice(
          `Đã chấm bài (${totalScore}/100) nhưng chưa đồng bộ được lên máy chủ. Vui lòng kiểm tra kết nối mạng và nộp lại nếu cần.`
        );
      } else {
        setNotice(
          isTimeout
            ? `Hết giờ! Hệ thống đã tự động nộp bài. Điểm của bạn: ${totalScore}/100.`
            : `Đã nộp bài thành công cho tài khoản ${currentUser.fullName} (@${currentUser.username})! Tổng điểm: ${totalScore}/100 (${solvedCount}/${totalProblems} bài đạt 100%).`
        );
      }
      setScreen("ranking");
    } finally {
      setIsSubmittingAll(false);
    }
  };

  const filteredPickerPool = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return bangAPool.filter((p) => {
      const okDiff = pickerDiff === "all" || p.difficulty === pickerDiff;
      const okQ = !q || p.title.toLowerCase().includes(q) || (p.source || "").toLowerCase().includes(q);
      return okDiff && okQ;
    });
  }, [bangAPool, pickerDiff, pickerSearch]);

  const presetRounds = useMemo(
    () => generateBangASeriesExams(bangAPool),
    [bangAPool]
  );

  // Merge saved exams with 14 preset Bảng A rounds (saved teacher edits always take precedence)
  const mergedExams = useMemo(() => {
    const byId = new Map<string, QualityExam>();
    for (const r of presetRounds) byId.set(r.id, r);
    for (const e of exams) byId.set(e.id, e);
    return sortExamsByRound(Array.from(byId.values()));
  }, [presetRounds, exams]);

  const seriesExams = useMemo(
    () => sortExamsByRound(mergedExams.filter((e) => e.seriesId === BANG_A_SERIES_ID || typeof e.roundNumber === "number")),
    [mergedExams]
  );

  const missingPresetCount = useMemo(() => {
    const savedIds = new Set(exams.map((e) => e.id));
    return presetRounds.filter((r) => !savedIds.has(r.id)).length;
  }, [presetRounds, exams]);

  const handleSyncPresetSeries = async () => {
    if (isSyncingSeries || presetRounds.length === 0) return;
    setIsSyncingSeries(true);
    try {
      const savedIds = new Set(exams.map((e) => e.id));
      const toAdd = presetRounds.filter((r) => !savedIds.has(r.id));
      const next = [...exams, ...toAdd];
      await QualityExamService.saveExams(next);
      setExams(next);
      setNotice(
        toAdd.length > 0
          ? `Đã đồng bộ thêm ${toAdd.length} đợt khảo sát chuẩn (tổng ${seriesExams.length} đợt, phủ kín ${bangAPool.length} bài Bảng A).`
          : `Tất cả ${presetRounds.length} đợt khảo sát chuẩn đã được đồng bộ.`
      );
    } finally {
      setIsSyncingSeries(false);
    }
  };

  const completedRoundIds = useMemo(() => {
    const set = new Set<string>();
    if (!currentUser) return set;
    for (const sub of submissions) {
      if (sub.userId === currentUser.id) set.add(sub.examId);
    }
    return set;
  }, [submissions, currentUser]);

  const isRoundUnlockedForCurrentUser = (exam: QualityExam): boolean => {
    if (isStaff) return true;
    if (exam.seriesId !== BANG_A_SERIES_ID || !exam.roundNumber || exam.roundNumber <= 1) return true;
    const idx = seriesExams.findIndex((e) => e.id === exam.id);
    if (idx <= 0) return true;
    const prev = seriesExams[idx - 1];
    return completedRoundIds.has(prev.id);
  };

  const nextRecommendedRound = useMemo(
    () => seriesExams.find((e) => !completedRoundIds.has(e.id) && e.status === "open") || null,
    [seriesExams, completedRoundIds]
  );

  const filteredListExams = useMemo(() => {
    if (phaseFilter === "all") return mergedExams;
    if (phaseFilter === "custom") {
      return mergedExams.filter((e) => e.seriesId !== BANG_A_SERIES_ID && typeof e.roundNumber !== "number");
    }
    return mergedExams.filter((e) => e.phaseLabel === phaseFilter);
  }, [mergedExams, phaseFilter]);

  const aggregateRanking = useMemo(
    () => buildAggregateRanking(seriesExams, submissions),
    [seriesExams, submissions]
  );

  const myAggregateRow = useMemo(() => {
    if (!currentUser) return null;
    return aggregateRanking.find((r) => r.userId === currentUser.id) || null;
  }, [aggregateRanking, currentUser]);

  const activeRanking = useMemo(() => {
    if (!activeExam) return [];
    return buildExamRanking(activeExam, submissions);
  }, [activeExam, submissions]);

  const myBestSubmission = (examId: string) => {
    if (!currentUser) return null;
    const rows = buildExamRanking({ id: examId, problemIds: [] }, submissions);
    return rows.find((r) => r.userId === currentUser.id) || null;
  };

  const handleOpenManageExam = (exam: QualityExam) => {
    setActiveExam(exam);
    setManageProblemIds([...exam.problemIds]);
    setExpandedProblemId(exam.problemIds[0] || null);
    setSwappingIdx(null);
    setSwapSearch("");
    setSwapDiff("all");
    setNotice(null);
    setScreen("manage");
  };

  const handleRandomSwapAt = (idx: number, preferHarder = false) => {
    const currentId = manageProblemIds[idx];
    const currentProb = problemById.get(currentId);
    const used = new Set(manageProblemIds);
    const diffRank: Record<string, number> = { "Dễ": 0, "Trung bình": 1, "Khó": 2, "HSG": 3 };
    const curRank = currentProb ? (diffRank[currentProb.difficulty] ?? 0) : 0;

    let candidates = bangAPool.filter((p) => !used.has(p.id));
    if (preferHarder) {
      const harder = candidates.filter((p) => (diffRank[p.difficulty] ?? 0) > curRank);
      if (harder.length > 0) candidates = harder;
    }
    if (candidates.length === 0) {
      setNotice("Không còn đề nào khác trong ngân hàng để đổi.");
      return;
    }
    const replacement = candidates[Math.floor(Math.random() * candidates.length)];
    setManageProblemIds((prev) => prev.map((id, i) => (i === idx ? replacement.id : id)));
    setExpandedProblemId(replacement.id);
    setSwappingIdx(null);
    setNotice(`Đã đổi Bài ${idx + 1} sang "${replacement.title}" (${replacement.difficulty}). Nhớ nhấn "Lưu bộ đề" để áp dụng.`);
  };

  const handleReplaceProblemAt = (idx: number, newProblemId: string) => {
    const newProb = problemById.get(newProblemId);
    setManageProblemIds((prev) => prev.map((id, i) => (i === idx ? newProblemId : id)));
    setExpandedProblemId(newProblemId);
    setSwappingIdx(null);
    if (newProb) {
      setNotice(`Đã chọn lại Bài ${idx + 1}: "${newProb.title}" (${newProb.difficulty}). Nhớ nhấn "Lưu bộ đề" để áp dụng.`);
    }
  };

  const handleRemoveProblemAt = (idx: number) => {
    if (manageProblemIds.length <= MIN_EXAM_PROBLEMS) {
      setNotice(`Mỗi kỳ khảo sát cần tối thiểu ${MIN_EXAM_PROBLEMS} đề.`);
      return;
    }
    setManageProblemIds((prev) => prev.filter((_, i) => i !== idx));
    setSwappingIdx(null);
  };

  const handleAddOneProblem = () => {
    if (manageProblemIds.length >= MAX_EXAM_PROBLEMS) return;
    const used = new Set(manageProblemIds);
    const candidates = bangAPool.filter((p) => !used.has(p.id));
    if (candidates.length === 0) return;
    const nextProb = candidates[Math.floor(Math.random() * candidates.length)];
    setManageProblemIds((prev) => [...prev, nextProb.id]);
    setExpandedProblemId(nextProb.id);
    setNotice(`Đã thêm "${nextProb.title}" (${nextProb.difficulty}). Nhớ nhấn "Lưu bộ đề".`);
  };

  const handleSaveManageProblems = async () => {
    if (!activeExam) return;
    if (manageProblemIds.length < MIN_EXAM_PROBLEMS || manageProblemIds.length > MAX_EXAM_PROBLEMS) {
      setNotice(`Vui lòng giữ từ ${MIN_EXAM_PROBLEMS} đến ${MAX_EXAM_PROBLEMS} đề.`);
      return;
    }
    setIsSavingManage(true);
    try {
      const nextExams = await QualityExamService.updateExamProblems(activeExam.id, manageProblemIds, "manual");
      setExams(nextExams);
      setActiveExam({ ...activeExam, problemIds: manageProblemIds, selectionMode: "manual" });
      setNotice(`Đã lưu bộ đề mới cho kỳ khảo sát "${activeExam.title}" (${manageProblemIds.length} bài).`);
    } finally {
      setIsSavingManage(false);
    }
  };

  const filteredSwapPool = useMemo(() => {
    const q = swapSearch.trim().toLowerCase();
    const used = new Set(manageProblemIds);
    return bangAPool.filter((p) => {
      if (used.has(p.id)) return false;
      const okDiff = swapDiff === "all" || p.difficulty === swapDiff;
      const okQ = !q || p.title.toLowerCase().includes(q) || (p.source || "").toLowerCase().includes(q);
      return okDiff && okQ;
    });
  }, [bangAPool, manageProblemIds, swapDiff, swapSearch]);

  if (examTrack === "m1") {
    return <M1ExamView onSwitchToBangA={() => setExamTrack("bang_a")} />;
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 text-slate-800">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white shadow-md shadow-indigo-500/20">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                  Khảo Sát Chất Lượng — Bảng A
                </h1>
                <span className="px-2.5 py-0.5 text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full">
                  {bangAPool.length} đề trong ngân hàng
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Chọn 4–5 đề ngẫu nhiên hoặc tự chọn • Thời gian 60–90 phút • Tự động chấm điểm & đánh giá năng lực
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {screen === "list" && (
              <>
                <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setExamTrack("bang_a")}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-indigo-700 shadow-xs cursor-pointer"
                  >
                    Bảng A (Python)
                  </button>
                  <button
                    type="button"
                    onClick={() => setExamTrack("m1")}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Bảng M1 (Tư duy)
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setScreen("aggregate");
                    void refreshSubmissions();
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  <span>BXH Tổng hợp</span>
                </button>
              </>
            )}
            {screen !== "list" && screen !== "take" && (
              <button
                onClick={() => setScreen("list")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Danh sách kỳ thi</span>
              </button>
            )}
            {screen === "list" && isStaff && missingPresetCount > 0 && (
              <button
                type="button"
                onClick={() => void handleSyncPresetSeries()}
                disabled={isSyncingSeries}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncingSeries ? "animate-spin" : ""}`} />
                <span>Lưu {missingPresetCount} đợt chuẩn</span>
              </button>
            )}
            {screen === "list" && isStaff && (
              <button
                onClick={handleOpenCreate}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Tạo đợt tùy chỉnh</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {notice && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
            <span>{notice}</span>
            <button onClick={() => setNotice(null)} className="text-emerald-700 hover:underline cursor-pointer">
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {/* SCREEN 1: EXAM LIST */}
        {screen === "list" && (
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
            {/* Lộ trình & phân bổ 14 đợt khảo sát Bảng A (68 bài) */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm sm:text-base font-black text-slate-900">
                    Lộ trình {seriesExams.length} đợt khảo sát chuẩn Bảng A ({bangAPool.length} bài — 0 trùng lặp)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    24 Dễ · 26 Trung bình · 18 Khó. Học sinh thực hiện lần lượt từng đợt; hệ thống tự động cộng dồn điểm để xếp hạng tổng hợp.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setScreen("aggregate");
                    void refreshSubmissions();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold cursor-pointer"
                >
                  <Award className="h-4 w-4 text-amber-600" />
                  <span>Xem BXH Tổng hợp ({aggregateRanking.length} thí sinh)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                  <div className="font-black text-emerald-900">Giai đoạn 1 · Khởi động (Đợt 1–4)</div>
                  <div className="text-emerald-800/90 mt-1">4 đợt × 5 bài = 20 bài · 60 phút/đợt</div>
                  <div className="text-[11px] text-emerald-700 mt-0.5">Phân bổ: 3 Dễ + 2 Trung bình / đợt</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200">
                  <div className="font-black text-indigo-900">Giai đoạn 2 · Tăng tốc (Đợt 5–10)</div>
                  <div className="text-indigo-800/90 mt-1">6 đợt × 5 bài = 30 bài · 75 phút/đợt</div>
                  <div className="text-[11px] text-indigo-700 mt-0.5">Phân bổ: 2 Dễ + 2 Trung bình + 1 Khó / đợt</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200">
                  <div className="font-black text-rose-900">Giai đoạn 3 · Về đích (Đợt 11–14)</div>
                  <div className="text-rose-800/90 mt-1">2 đợt × 5 bài + 2 đợt × 4 bài = 18 bài · 90 phút/đợt</div>
                  <div className="text-[11px] text-rose-700 mt-0.5">Phân bổ: 1–2 Trung bình + 3 Khó / đợt</div>
                </div>
              </div>

              {!isStaff && currentUser && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-bold text-slate-800">
                      Tiến độ của bạn: {completedRoundIds.size}/{seriesExams.length} đợt
                    </span>
                    <span className="font-bold text-indigo-700">
                      Tổng điểm tích lũy: {myAggregateRow?.totalAggregateScore ?? 0}/{seriesExams.length * 100}
                    </span>
                    {myAggregateRow && (
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${myAggregateRow.tier.badgeClass}`}>
                        Hạng #{myAggregateRow.rank} · {myAggregateRow.tier.label}
                      </span>
                    )}
                  </div>
                  {nextRecommendedRound && (
                    <button
                      type="button"
                      onClick={() => handleStartExam(nextRecommendedRound)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Làm đợt tiếp theo (Đợt {nextRecommendedRound.roundNumber})</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Phase Filter */}
            <div className="flex flex-wrap items-center gap-2">
              {([
                ["all", `Tất cả (${mergedExams.length})`],
                ["Khởi động", "Khởi động (Đợt 1–4)"],
                ["Tăng tốc", "Tăng tốc (Đợt 5–10)"],
                ["Về đích", "Về đích (Đợt 11–14)"],
                ["custom", "Đề tùy chỉnh"],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPhaseFilter(key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                    phaseFilter === key
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="p-10 text-center text-xs text-slate-500">Đang tải danh sách kỳ khảo sát...</div>
            ) : filteredListExams.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
                <ClipboardCheck className="h-12 w-12 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-800">Không có đợt khảo sát nào trong mục này</h3>
                {isStaff && (
                  <button
                    onClick={handleOpenCreate}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Tạo đợt khảo sát mới</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredListExams.map((exam) => {
                  const ranking = buildExamRanking(exam, submissions);
                  const myBest = myBestSubmission(exam.id);
                  const unlocked = isRoundUnlockedForCurrentUser(exam);
                  const canEnter = exam.status === "open" && unlocked;
                  const isNext = nextRecommendedRound?.id === exam.id && !isStaff;
                  const phaseBadgeClass =
                    exam.phaseLabel === "Khởi động"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : exam.phaseLabel === "Tăng tốc"
                      ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                      : exam.phaseLabel === "Về đích"
                      ? "bg-rose-50 text-rose-700 border-rose-200"
                      : "bg-slate-100 text-slate-600 border-slate-200";
                  return (
                    <div
                      key={exam.id}
                      className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between gap-4 ${
                        isNext ? "border-indigo-400 ring-2 ring-indigo-100" : "border-slate-200"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5">
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${phaseBadgeClass}`}>
                              {exam.phaseLabel || (exam.selectionMode === "random" ? "Ngẫu nhiên" : "Tự chọn")}
                            </span>
                            {isNext && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">
                                Tiếp theo
                              </span>
                            )}
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                              exam.status !== "open"
                                ? "bg-slate-100 text-slate-600 border-slate-200"
                                : !unlocked
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200"
                            }`}
                          >
                            {exam.status !== "open" ? "Đã đóng" : !unlocked ? "Chưa mở khóa" : "Đang mở"}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-slate-900">{exam.title}</h3>
                          {exam.description && (
                            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{exam.description}</p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100">
                            <Clock className="h-3.5 w-3.5 text-indigo-600" /> {exam.durationMinutes} phút
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100">
                            <Code className="h-3.5 w-3.5 text-emerald-600" /> {exam.problemIds.length} bài
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100">
                            <Users className="h-3.5 w-3.5 text-amber-600" /> {ranking.length} thí sinh
                          </span>
                        </div>

                        {myBest && (
                          <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between text-xs">
                            <span className="font-semibold text-indigo-900">
                              Điểm cao nhất: <strong>{myBest.totalScore}/100</strong> (#{myBest.rank})
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${myBest.tier.badgeClass}`}>
                              {myBest.tier.label}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                        {!isStaff && (
                          <button
                            disabled={!canEnter}
                            onClick={() => handleStartExam(exam)}
                            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                              canEnter
                                ? "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                                : "bg-slate-100 text-slate-400 cursor-not-allowed"
                            }`}
                            title={!unlocked ? `Hoàn thành Đợt ${(exam.roundNumber || 2) - 1} để mở khóa` : undefined}
                          >
                            {!unlocked ? <Lock className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                            <span>
                              {!unlocked
                                ? `Xong Đợt ${(exam.roundNumber || 2) - 1}`
                                : myBest
                                ? "Làm lại"
                                : "Bắt đầu làm bài"}
                            </span>
                          </button>
                        )}
                        {isStaff && (
                          <button
                            onClick={() => handleOpenManageExam(exam)}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Xem & Đổi đề</span>
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setActiveExam(exam);
                            setScreen("ranking");
                            void refreshSubmissions();
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer"
                        >
                          <Trophy className="h-3.5 w-3.5" />
                          <span>Xếp hạng</span>
                        </button>
                        {isStaff && (
                          <>
                            <button
                              onClick={() => handleToggleExamStatus(exam)}
                              title={exam.status === "open" ? "Đóng kỳ thi" : "Mở lại kỳ thi"}
                              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                            >
                              {exam.status === "open" ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                            </button>
                            <button
                              onClick={() => handleDeleteExam(exam.id)}
                              title="Xóa kỳ khảo sát"
                              className="p-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SCREEN 2: CREATE EXAM (TEACHER/ADMIN) */}
        {screen === "create" && isStaff && (
          <form onSubmit={handleCreateExam} className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
              <h2 className="text-base font-black text-slate-900">Thiết lập kỳ khảo sát chất lượng</h2>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Tên kỳ khảo sát</label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Khảo sát chất lượng Bảng A tháng 12"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Thời gian làm bài (phút)</label>
                  <div className="flex items-center gap-2">
                    {[60, 75, 90].map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setDurationMinutes(m)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                          durationMinutes === m
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {m} phút
                      </button>
                    ))}
                    <input
                      type="number"
                      min={15}
                      max={180}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value) || 60)}
                      className="w-20 px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Mô tả / Hướng dẫn</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">Cách chọn đề:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectionMode("random");
                      handleRandomizePick(problemCount);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      selectionMode === "random"
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    Chọn ngẫu nhiên (cân đối độ khó)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectionMode("manual")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      selectionMode === "manual"
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    Tự chọn từ Đề thi Bảng A
                  </button>
                </div>

                {selectionMode === "random" && (
                  <div className="flex items-center gap-2">
                    {([4, 5] as const).map((cnt) => (
                      <button
                        type="button"
                        key={cnt}
                        onClick={() => {
                          setProblemCount(cnt);
                          handleRandomizePick(cnt);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                          problemCount === cnt
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-white text-slate-600 border-slate-200"
                        }`}
                      >
                        {cnt} đề
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => handleRandomizePick(problemCount)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 cursor-pointer"
                    >
                      <Shuffle className="h-3.5 w-3.5" /> Đổi bộ đề ngẫu nhiên
                    </button>
                  </div>
                )}
              </div>

              {/* Selected Problems Preview */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700">
                  Các đề đã chọn ({pickedIds.length}/{MAX_EXAM_PROBLEMS}):
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {pickedIds.map((pid, idx) => {
                    const p = problemById.get(pid);
                    if (!p) return null;
                    return (
                      <div
                        key={pid}
                        className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-slate-900">
                            Bài {idx + 1}: {p.title}
                          </span>
                          <div className="text-[11px] text-slate-500 mt-0.5">{p.source}</div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${DIFF_BADGE[p.difficulty]}`}>
                            {p.difficulty}
                          </span>
                          {selectionMode === "manual" && (
                            <button
                              type="button"
                              onClick={() => handleToggleManualProblem(pid)}
                              className="text-rose-600 hover:underline font-bold cursor-pointer"
                            >
                              Bỏ
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Manual Picker */}
              {selectionMode === "manual" && (
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        value={pickerSearch}
                        onChange={(e) => setPickerSearch(e.target.value)}
                        placeholder="Tìm đề trong ngân hàng Đề thi Bảng A..."
                        className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                    {(["all", "Dễ", "Trung bình", "Khó"] as const).map((d) => (
                      <button
                        type="button"
                        key={d}
                        onClick={() => setPickerDiff(d)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                          pickerDiff === d
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-white text-slate-600 border-slate-200"
                        }`}
                      >
                        {d === "all" ? "Tất cả" : d}
                      </button>
                    ))}
                  </div>
                  <div className="max-h-72 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2 pr-1">
                    {filteredPickerPool.map((p) => {
                      const selected = pickedIds.includes(p.id);
                      return (
                        <button
                          type="button"
                          key={p.id}
                          onClick={() => handleToggleManualProblem(p.id)}
                          className={`text-left p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            selected
                              ? "bg-indigo-50 border-indigo-400 text-indigo-900"
                              : "bg-white border-slate-200 hover:border-indigo-200"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-bold truncate">{p.title}</div>
                            <div className="text-[11px] text-slate-500 truncate">{p.source}</div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 ${DIFF_BADGE[p.difficulty]}`}>
                            {p.difficulty}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setScreen("list")}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm cursor-pointer"
                >
                  Lưu & Mở kỳ khảo sát
                </button>
              </div>
            </div>
          </form>
        )}

        {/* SCREEN 3: TAKE EXAM (STUDENT) */}
        {screen === "take" && activeExam && currentProblem && (
          <div className="h-full flex flex-col">
            {/* Exam Top Bar */}
            <div className="bg-slate-900 text-white px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-xs sm:text-sm font-bold">{activeExam.title}</span>
                <div className="flex items-center gap-1">
                  {activeExam.problemIds.map((pid, idx) => {
                    const r = resultMap[pid];
                    return (
                      <button
                        key={pid}
                        onClick={() => {
                          setCurrentProblemIdx(idx);
                          setSampleOutput(null);
                          setShowHints(false);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1 ${
                          currentProblemIdx === idx
                            ? "bg-indigo-500 text-white"
                            : r?.passed
                            ? "bg-emerald-600/80 text-white"
                            : r
                            ? "bg-amber-600/80 text-white"
                            : "bg-slate-700 text-slate-200 hover:bg-slate-600"
                        }`}
                      >
                        <span>Bài {idx + 1}</span>
                        {r && <span className="text-[10px]">({r.score})</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono font-bold ${
                    remainingSeconds <= 300 ? "bg-rose-600 animate-pulse" : "bg-slate-800"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>{formatDurationSeconds(remainingSeconds)}</span>
                </div>
                <button
                  onClick={() => handleSubmitAll(false)}
                  disabled={isSubmittingAll}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isSubmittingAll ? "Đang chấm..." : "Nộp toàn bộ bài thi"}</span>
                </button>
              </div>
            </div>

            {/* Split Workspace */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
              {/* Left: Statement & Hints (NO teacher solutions!) */}
              <div className="lg:w-1/2 overflow-y-auto bg-white border-r border-slate-200 p-4 sm:p-6 space-y-4 text-xs sm:text-sm">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${DIFF_BADGE[currentProblem.difficulty]}`}>
                    {currentProblem.difficulty}
                  </span>
                  {currentProblem.source && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs">{currentProblem.source}</span>
                  )}
                  {resultMap[currentProblem.id] && (
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                        resultMap[currentProblem.id].passed
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      Điểm hiện tại: {resultMap[currentProblem.id].score}/100 ({resultMap[currentProblem.id].passedTests}/{resultMap[currentProblem.id].totalTests} test)
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-black text-slate-900">
                  Bài {currentProblemIdx + 1}: {currentProblem.title}
                </h2>

                <RichText className="text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200" text={currentProblem.problemStatement} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 space-y-1">
                    <div className="font-bold text-blue-900">Dữ liệu vào (Input)</div>
                    <RichText className="text-blue-900" text={currentProblem.inputFormat} />
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 space-y-1">
                    <div className="font-bold text-emerald-900">Dữ liệu ra (Output)</div>
                    <RichText className="text-emerald-900" text={currentProblem.outputFormat} />
                  </div>
                </div>

                {currentProblem.sampleCases?.length > 0 && (
                  <div className="space-y-2 text-xs">
                    <div className="font-bold text-slate-700">Ví dụ mẫu</div>
                    {currentProblem.sampleCases.map((s, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 overflow-hidden">
                        <div className="bg-slate-100 px-3 py-1 font-bold text-slate-700 flex justify-between gap-2">
                          <span>Ví dụ {i + 1}</span>
                          {s.explanation && (
                            <span className="font-normal text-slate-500 text-right">
                              <RichInline text={s.explanation} />
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 divide-x divide-slate-200 bg-white font-mono">
                          <pre className="p-2.5 whitespace-pre-wrap">{s.input || "(rỗng)"}</pre>
                          <pre className="p-2.5 whitespace-pre-wrap text-emerald-700 font-semibold">{s.output}</pre>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {currentProblem.hints?.length > 0 && (
                  <div className="pt-2">
                    <button
                      onClick={() => setShowHints(!showHints)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>{showHints ? "Ẩn gợi ý" : "Xem gợi ý"}</span>
                    </button>
                    {showHints && (
                      <ul className="mt-2 space-y-1.5 text-xs text-amber-900 bg-amber-50/60 border border-amber-200 rounded-xl p-3 list-disc list-inside">
                        {currentProblem.hints.map((h, i) => (
                          <li key={i}>
                            <RichInline text={h} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Right: Code Editor & Auto-grade */}
              <div className="lg:w-1/2 flex flex-col min-h-[420px] bg-slate-900 text-slate-100 overflow-hidden">
                <div className="px-4 py-2 bg-slate-800 border-b border-slate-700 flex items-center justify-between gap-2 shrink-0">
                  <span className="text-xs font-mono text-slate-300">main.py — Bài {currentProblemIdx + 1}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleRunSample}
                      disabled={isRunning}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>{isRunning ? "Đang chạy..." : "Chạy thử"}</span>
                    </button>
                    <button
                      onClick={handleGradeCurrent}
                      disabled={isGrading}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isGrading ? "Đang chấm..." : "Chấm & Lưu bài này"}</span>
                    </button>
                  </div>
                </div>

                <div className="relative flex-1 min-h-[320px] overflow-hidden">
                  <CodeEditor
                    value={codeMap[currentProblem.id] || ""}
                    onChange={(val) =>
                      setCodeMap((prev) => ({
                        ...prev,
                        [currentProblem.id]: val,
                      }))
                    }
                    lineNumbers
                  />
                </div>

                {sampleOutput && (
                  <div className="p-3 border-t border-slate-700 bg-slate-950 text-xs font-mono max-h-40 overflow-y-auto shrink-0">
                    <div className={`font-bold mb-1 ${sampleOutput.ok ? "text-emerald-400" : "text-rose-400"}`}>
                      {sampleOutput.ok ? "Kết quả chạy thử (test mẫu #1):" : "Lỗi thực thi:"}
                    </div>
                    <pre className="whitespace-pre-wrap text-slate-200">
                      {sampleOutput.ok ? sampleOutput.output : sampleOutput.error}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 4: RANKING & CAPABILITY EVALUATION */}
        {screen === "ranking" && activeExam && (
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-500" />
                  Bảng xếp hạng & Đánh giá năng lực — {activeExam.title}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeExam.problemIds.length} bài • {activeExam.durationMinutes} phút • {activeRanking.length} thí sinh đã nộp bài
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
                {!isStaff && activeExam.status === "open" && (
                  <button
                    onClick={() => handleStartExam(activeExam)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Làm lại bài thi
                  </button>
                )}
              </div>
            </div>

            {activeRanking.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
                Chưa có học sinh nào nộp bài cho kỳ khảo sát này.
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
                      <th className="px-4 py-3 text-center">Bài AC</th>
                      <th className="px-4 py-3 text-center">Thời gian</th>
                      {activeExam.problemIds.map((pid, idx) => (
                        <th key={pid} className="px-3 py-3 text-center" title={problemById.get(pid)?.title || pid}>
                          Bài {idx + 1}
                        </th>
                      ))}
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
                      <tr key={row.id} className={row.userId === currentUser?.id ? "bg-indigo-50/50" : "hover:bg-slate-50"}>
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
                        <td className="px-4 py-3 text-center font-black text-indigo-700">{row.totalScore}</td>
                        <td className="px-4 py-3 text-center font-semibold">
                          {row.solvedCount}/{row.totalProblems}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-slate-600">
                          {formatDurationSeconds(row.elapsedSeconds)}
                        </td>
                        {activeExam.problemIds.map((pid) => {
                          const r = row.results[pid];
                          const score = r?.score ?? 0;
                          return (
                            <td key={pid} className="px-3 py-3 text-center font-mono">
                              <span
                                className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded font-bold ${
                                  r?.passed
                                    ? "bg-emerald-100 text-emerald-800"
                                    : score > 0
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                {r?.passed ? (
                                  <CheckCircle2 className="h-3 w-3" />
                                ) : score === 0 ? (
                                  <XCircle className="h-3 w-3" />
                                ) : null}
                                {score}
                              </span>
                            </td>
                          );
                        })}
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${row.tier.badgeClass}`}>
                            {row.tier.label}
                          </span>
                          <div className="text-[11px] text-slate-500 mt-1 max-w-xs">{computeCapabilityTier(row.totalScore).summary}</div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SCREEN 5: MANAGE / VIEW & SWAP EXAM PROBLEMS (TEACHER/ADMIN) */}
        {screen === "manage" && isStaff && activeExam && (
          <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-indigo-600" />
                  Bộ đề kỳ khảo sát: {activeExam.title}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {manageProblemIds.length} bài • {activeExam.durationMinutes} phút — Xem nội dung từng đề và đổi câu khác nếu thấy quá dễ hoặc chưa phù hợp.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {manageProblemIds.length < MAX_EXAM_PROBLEMS && (
                  <button
                    type="button"
                    onClick={handleAddOneProblem}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm câu (tối đa {MAX_EXAM_PROBLEMS})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSaveManageProblems}
                  disabled={isSavingManage}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{isSavingManage ? "Đang lưu..." : "Lưu bộ đề"}</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {manageProblemIds.map((pid, idx) => {
                const p = problemById.get(pid);
                if (!p) return null;
                const isExpanded = expandedProblemId === pid;
                const isSwapping = swappingIdx === idx;
                return (
                  <div key={`${pid}-${idx}`} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="p-4 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 border-b border-slate-100">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600 text-white text-xs font-bold">
                            Bài {idx + 1}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${DIFF_BADGE[p.difficulty]}`}>
                            {p.difficulty}
                          </span>
                          {p.source && (
                            <span className="text-xs text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded">
                              {p.source}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-black text-slate-900 mt-1.5">{p.title}</h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleRandomSwapAt(idx, true)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer"
                          title="Đổi ngẫu nhiên sang một câu khó hơn (nếu có)"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>Đổi câu khó hơn</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSwappingIdx(isSwapping ? null : idx);
                            setSwapSearch("");
                            setSwapDiff("all");
                          }}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                            isSwapping
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200"
                          }`}
                        >
                          <Shuffle className="h-3.5 w-3.5" />
                          <span>Chọn câu khác</span>
                        </button>
                        {manageProblemIds.length > MIN_EXAM_PROBLEMS && (
                          <button
                            type="button"
                            onClick={() => handleRemoveProblemAt(idx)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200 cursor-pointer"
                            title="Bỏ câu này"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedProblemId(isExpanded ? null : pid)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 cursor-pointer"
                        >
                          {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          <span>{isExpanded ? "Thu gọn" : "Xem đề"}</span>
                        </button>
                      </div>
                    </div>

                    {isSwapping && (
                      <div className="p-4 bg-indigo-50/50 border-b border-indigo-100 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                            <input
                              value={swapSearch}
                              onChange={(e) => setSwapSearch(e.target.value)}
                              placeholder="Tìm bài trong ngân hàng Đề thi Bảng A..."
                              className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                            />
                          </div>
                          {(["all", "Dễ", "Trung bình", "Khó"] as const).map((d) => (
                            <button
                              type="button"
                              key={d}
                              onClick={() => setSwapDiff(d)}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                                swapDiff === d
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white text-slate-600 border-slate-200"
                              }`}
                            >
                              {d === "all" ? "Tất cả" : d}
                            </button>
                          ))}
                        </div>
                        <div className="max-h-60 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2">
                          {filteredSwapPool.map((cand) => (
                            <button
                              type="button"
                              key={cand.id}
                              onClick={() => handleReplaceProblemAt(idx, cand.id)}
                              className="text-left p-2.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/60 text-xs flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="font-bold text-slate-900 truncate">{cand.title}</div>
                                <div className="text-[11px] text-slate-500 truncate">{cand.source}</div>
                              </div>
                              <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 ${DIFF_BADGE[cand.difficulty]}`}>
                                {cand.difficulty}
                              </span>
                            </button>
                          ))}
                          {filteredSwapPool.length === 0 && (
                            <div className="col-span-2 text-center py-4 text-xs text-slate-500">
                              Không tìm thấy đề phù hợp.
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {isExpanded && (
                      <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm">
                        <RichText className="text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200" text={p.problemStatement} />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 space-y-1">
                            <div className="font-bold text-blue-900">Dữ liệu vào (Input)</div>
                            <RichText className="text-blue-900" text={p.inputFormat} />
                          </div>
                          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 space-y-1">
                            <div className="font-bold text-emerald-900">Dữ liệu ra (Output)</div>
                            <RichText className="text-emerald-900" text={p.outputFormat} />
                          </div>
                        </div>
                        {p.sampleCases?.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                            {p.sampleCases.map((s, si) => (
                              <div key={si} className="rounded-xl border border-slate-200 overflow-hidden">
                                <div className="bg-slate-100 px-3 py-1 font-bold text-slate-700">Ví dụ {si + 1}</div>
                                <div className="grid grid-cols-2 divide-x divide-slate-200 font-mono bg-white">
                                  <pre className="p-2 whitespace-pre-wrap">{s.input || "(rỗng)"}</pre>
                                  <pre className="p-2 whitespace-pre-wrap text-emerald-700 font-semibold">{s.output}</pre>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {/* SCREEN 6: AGGREGATE MULTI-ROUND LEADERBOARD */}
        {screen === "aggregate" && (
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-500" />
                  Bảng Xếp Hạng Tổng Hợp — Chuỗi {seriesExams.length} đợt khảo sát Bảng A
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tổng điểm tích lũy = cộng điểm cao nhất của từng đợt đã hoàn thành (tối đa {seriesExams.length * 100} điểm · {bangAPool.length} bài)
                </p>
              </div>
              <button
                type="button"
                onClick={() => void refreshSubmissions()}
                disabled={isRefreshingRanking}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshingRanking ? "animate-spin" : ""}`} />
                <span>Làm mới</span>
              </button>
            </div>

            {aggregateRanking.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
                Chưa có học sinh nào hoàn thành đợt khảo sát trong lộ trình Bảng A.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-xs">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Hạng</th>
                      <th className="px-4 py-3">Học sinh</th>
                      <th className="px-3 py-3 text-center">Đã làm</th>
                      <th className="px-3 py-3 text-center">Tổng điểm</th>
                      <th className="px-3 py-3 text-center">Điểm TB</th>
                      <th className="px-3 py-3 text-center">Tổng AC</th>
                      <th className="px-3 py-3 text-center">Thời gian</th>
                      <th className="px-3 py-3">Điểm từng đợt</th>
                      <th className="px-4 py-3">Đánh giá năng lực</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {aggregateRanking.map((row) => {
                      const liveUser = userById.get(row.userId);
                      const displayName = liveUser?.fullName || row.fullName;
                      const displayUsername = liveUser?.username || row.username;
                      const displayAvatar = liveUser?.avatar || row.avatar;
                      const displayGrade = liveUser?.grade || row.grade;
                      return (
                        <tr key={row.userId} className={row.userId === currentUser?.id ? "bg-indigo-50/50" : "hover:bg-slate-50"}>
                          <td className="px-4 py-3 font-black text-slate-800 whitespace-nowrap">
                            {row.rank === 1 ? "🥇 1" : row.rank === 2 ? "🥈 2" : row.rank === 3 ? "🥉 3" : row.rank}
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-900">
                            <div className="flex items-center gap-2">
                              <img src={displayAvatar} alt={displayName} className="h-6 w-6 rounded-full bg-slate-100 shrink-0" />
                              <div>
                                <div className="whitespace-nowrap">{displayName}</div>
                                <div className="text-[11px] font-normal text-slate-500 whitespace-nowrap">
                                  @{displayUsername}{displayGrade ? ` · ${displayGrade}` : ""}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-center font-bold tabular-nums whitespace-nowrap">
                            {row.completedRounds}/{row.totalRounds}
                          </td>
                          <td className="px-3 py-3 text-center font-black text-indigo-700 tabular-nums">
                            {row.totalAggregateScore}
                          </td>
                          <td className="px-3 py-3 text-center font-bold text-slate-700 tabular-nums">
                            {row.avgScore}
                          </td>
                          <td className="px-3 py-3 text-center font-semibold tabular-nums whitespace-nowrap">
                            {row.totalSolved}/{row.totalProblemsAttempted}
                          </td>
                          <td className="px-3 py-3 text-center font-mono text-slate-600 tabular-nums whitespace-nowrap">
                            {formatDurationSeconds(row.totalElapsedSeconds)}
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex flex-wrap gap-1 min-w-[200px]">
                              {seriesExams.map((ex, i) => {
                                const rs = row.roundScores[ex.id];
                                return (
                                  <span
                                    key={ex.id}
                                    title={`${ex.title}: ${rs ? `${rs.score}/100 (${rs.solvedCount}/${rs.totalProblems} AC)` : "Chưa làm"}`}
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                                      !rs
                                        ? "bg-slate-100 text-slate-400"
                                        : rs.score >= 80
                                        ? "bg-emerald-100 text-emerald-800"
                                        : rs.score >= 50
                                        ? "bg-amber-100 text-amber-800"
                                        : "bg-rose-100 text-rose-800"
                                    }`}
                                  >
                                    Đ{ex.roundNumber || i + 1}:{rs ? rs.score : "-"}
                                  </span>
                                );
                              })}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${row.tier.badgeClass}`}>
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
          </div>
        )}
      </div>
    </div>
  );
};
