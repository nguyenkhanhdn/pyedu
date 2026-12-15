import { ClassroomConnection } from "../services/classroomRealtime";
import { createRefreshQueue } from "../utils/refreshQueue";
import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { canViewAlgorithmSolution } from "../utils/algorithmAccess";
import type { DailySampleUsage, SampleSolutionTarget } from "../utils/sampleSolution";
import {
  User,
  Lesson,
  SubmissionResult,
  Badge,
  LeaderboardEntry,
  StudyGroup,
  PersonalNote,
  NotificationItem,
  AIChatMessage,
  AlgorithmProblem,
  AlgorithmSubmission,
  AlgorithmLeaderboardEntry,
  AlgorithmLevel,
  ResetScope,
  GROUP_MESSAGE_MAX_LENGTH,
  DirectChatMessage
} from "../types";
import { ChatService } from "../services/chatService";
import { subscribeChatRealtime, ChatConnectionStatus } from "../services/chatRealtime";
import { buildClassRoomId, buildDmRoomId, canAccessChatRoom, CLASS_ALL_ROOM_ID, countUnreadMessages, mergeChatMessages } from "../utils/chatRooms";
import {
  CURRICULUM_MODULES,
  BADGES_DATA,
  INITIAL_STUDY_GROUPS,
  OFFLINE_HANDBOOK_TOPICS,
  ALGORITHM_PROBLEMS,
  INITIAL_ALGORITHM_LEADERBOARD
} from "../data/curriculum";
import { ApiService } from "../services/apiClient";
import { computeXpLoss, describeScope } from "../utils/progressReset";
import confetti from "canvas-confetti";

interface AppContextType {
  classroomConnection: ClassroomConnection;
  classActivityVersion: number;
  submissionSyncStatus: "idle" | "syncing" | "synced" | "error";
  submissionSyncError: string | null;
  openSampleSolution: (target: SampleSolutionTarget) => Promise<number>;
  isOpeningSampleSolution: boolean;
  sampleSolutionDailyUsage: DailySampleUsage | null;
  currentUser: User | null;
  allUsers: User[];
  login: (usernameOrEmail: string, password?: string, options?: { impersonate?: boolean }) => Promise<boolean>;
  register: (userData: { username: string; email: string; fullName: string; grade: string; role: 'student' | 'teacher' | 'admin'; school?: string; password?: string }) => Promise<boolean>;
  logout: () => void;
  updateUserProfile: (updates: Partial<User>) => Promise<void>;
  authErrorMessage: string | null;
  clearAuthError: () => void;

  // Admin Management Actions
  adminCreateUser: (userData: { username: string; email: string; fullName: string; grade: string; role: 'student' | 'teacher' | 'admin'; school?: string; password?: string }) => Promise<boolean>;
  adminUpdateUser: (userId: string, updates: Partial<User> & { password?: string }) => Promise<boolean>;
  adminResetPassword: (userId: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  adminDeleteUser: (userId: string, username?: string, email?: string, fullName?: string) => Promise<boolean>;
  adminBatchDeleteUsers: (userIds: string[]) => Promise<boolean>;
  adminResetUserProgress: (userId: string) => Promise<boolean>;
  resetStudentProgress: (userIds: string[], scope: ResetScope) => Promise<{ done: number; failed: number }>;
  adminBatchAddXp: (userIds: string[], xpAmount: number) => Promise<void>;
  refreshUsers: () => Promise<void>;
  adminApproveUser: (userId: string, role?: 'student' | 'teacher' | 'admin') => Promise<boolean>;
  adminRejectUser: (userId: string, username?: string, email?: string, fullName?: string) => Promise<boolean>;
  adminBlockUser: (userId: string, reason?: string) => Promise<boolean>;
  adminUnblockUser: (userId: string) => Promise<boolean>;
  adminBatchApproveUsers: (userIds: string[]) => Promise<boolean>;
  adminBatchBlockUsers: (userIds: string[], reason?: string) => Promise<boolean>;
  requireApprovalForRegistration: boolean;
  setRequireApprovalForRegistration: (enabled: boolean) => void;

  // Curriculum & Progression
  modules: typeof CURRICULUM_MODULES;
  selectedLesson: Lesson;
  setSelectedLesson: (lesson: Lesson) => void;
  isLessonUnlocked: (lessonId: string) => boolean;
  isLessonCompleted: (lessonId: string) => boolean;
  getLessonProgressPercentage: () => number;
  teacherMode: boolean;
  setTeacherMode: (val: boolean) => void;
  enforceSequentialProgression: boolean;
  setEnforceSequentialProgression: (enabled: boolean) => Promise<boolean>;
  canManageSequentialMode: boolean;

  // Code & Submissions
  userCodes: Record<string, string>;
  setUserCodeForLesson: (lessonId: string, code: string) => void;
  submitLessonCode: (lessonId: string, result: SubmissionResult, completesLesson?: boolean) => Promise<void>;
  passedPractices: string[];
  markPracticePassed: (practiceKey: string) => void;
  lessonSubmissions: Record<string, SubmissionResult[]>;

  // Algorithm / Problem Solving Module
  algorithmProblems: AlgorithmProblem[];
  algorithmSubmissions: AlgorithmSubmission[];
  solvedProblemIds: string[];
  submitAlgorithmProblem: (problemId: string, result: SubmissionResult, code: string) => Promise<void>;
  algorithmLeaderboard: AlgorithmLeaderboardEntry[];

  // Leaderboard
  leaderboard: LeaderboardEntry[];
  weeklyLeaderboard: LeaderboardEntry[];

  // Badges
  badges: Badge[];
  userBadges: Badge[];

  // Study Groups
  studyGroups: StudyGroup[];
  joinGroup: (groupId: string) => Promise<void>;
  leaveGroup: (groupId: string) => Promise<void>;
  sendMessageToGroup: (groupId: string, content: string, codeSnippet?: string) => Promise<void>;
  likeGroupMessage: (groupId: string, messageId: string) => Promise<void>;

  // Personal Notes
  personalNotes: PersonalNote[];
  addNote: (note: Omit<PersonalNote, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateNote: (id: string, updates: Partial<PersonalNote>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;

  // Notifications & Daily Reminders
  notifications: NotificationItem[];
  markNotificationAsRead: (id: string) => Promise<void>;
  clearAllNotifications: () => Promise<void>;
  triggerDailyReminder: () => Promise<void>;

  // 24/7 AI Chatbot
  aiChatMessages: AIChatMessage[];
  sendAiMessage: (text: string, context?: any) => Promise<string>;
  isAiThinking: boolean;

  // Offline Docs & Handbook
  handbookTopics: typeof OFFLINE_HANDBOOK_TOPICS;

  // Class & 1-on-1 Direct Chat
  chatThreads: Record<string, DirectChatMessage[]>;
  chatReadTimestamps: Record<string, number>;
  chatConnectionStatus: ChatConnectionStatus;
  selectedChatRoomId: string | null;
  setSelectedChatRoomId: (roomId: string | null) => void;
  totalChatUnread: number;
  refreshChatThreads: () => Promise<void>;
  refreshChatRoom: (roomId: string) => Promise<void>;
  sendDirectChatMessage: (roomId: string, content: string, codeSnippet?: string, pinned?: boolean) => Promise<DirectChatMessage>;
  markChatRoomRead: (roomId: string) => Promise<void>;
  togglePinClassChatMessage: (roomId: string, messageId: string) => Promise<void>;
  openPrivateChat: (peerUserId: string) => void;
  openClassChat: (grade?: string) => void;

  // Active View Tab
  activeTab: 'learn' | 'algorithms' | 'quality_exam' | 'leaderboard' | 'groups' | 'chat' | 'notes' | 'handbook' | 'profile' | 'admin' | 'class' | 'review';
  setActiveTab: (tab: 'learn' | 'algorithms' | 'quality_exam' | 'leaderboard' | 'groups' | 'chat' | 'notes' | 'handbook' | 'profile' | 'admin' | 'class' | 'review') => void;
  adminSection: 'users' | 'stats' | 'curriculum' | 'algorithms';
  setAdminSection: (sec: 'users' | 'stats' | 'curriculum' | 'algorithms') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [classroomConnection, setClassroomConnection] = useState<ClassroomConnection>("offline");
  const [classActivityVersion, setClassActivityVersion] = useState(0);
  const [submissionSyncStatus, setSubmissionSyncStatus] = useState<"idle" | "syncing" | "synced" | "error">("idle");
  const [submissionSyncError, setSubmissionSyncError] = useState<string | null>(null);
  const sampleSolutionPending = useRef(false);
  const [isOpeningSampleSolution, setIsOpeningSampleSolution] = useState(false);
  const [sampleSolutionDailyUsage, setSampleSolutionDailyUsage] = useState<DailySampleUsage | null>(null);
  // 1. User State - initialized from local storage or null to require login
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("pyedu_current_user");
    return saved ? JSON.parse(saved) : null;
  });
  const currentUserRef = useRef<User | null>(currentUser);
  currentUserRef.current = currentUser;

  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [teacherMode, setTeacherMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'learn' | 'algorithms' | 'quality_exam' | 'leaderboard' | 'groups' | 'chat' | 'notes' | 'handbook' | 'profile' | 'admin' | 'class' | 'review'>(() => {
    try {
      const saved = localStorage.getItem("pyedu_current_user");
      if (saved) {
        const u = JSON.parse(saved);
        if (u.role === 'admin') return 'admin';
      }
    } catch {}
    return 'learn';
  });
  const [adminSection, setAdminSection] = useState<'users' | 'stats' | 'curriculum' | 'algorithms'>('users');
  const [chatThreads, setChatThreads] = useState<Record<string, DirectChatMessage[]>>({});
  const [chatReadTimestamps, setChatReadTimestamps] = useState<Record<string, number>>({});
  const [chatConnectionStatus, setChatConnectionStatus] = useState<ChatConnectionStatus>("offline");
  const [selectedChatRoomId, setSelectedChatRoomId] = useState<string | null>(CLASS_ALL_ROOM_ID);

  // 2. Selected Lesson State
  const [selectedLesson, setSelectedLessonState] = useState<Lesson>(() => {
    try {
      const savedLessonId = localStorage.getItem("pyedu_selected_lesson_id");
      if (savedLessonId) {
        const allLessons = CURRICULUM_MODULES.flatMap(m => m.lessons);
        const found = allLessons.find(l => l.id === savedLessonId);
        if (found) return found;
      }
    } catch {}
    return CURRICULUM_MODULES[0].lessons[0];
  });

  const setSelectedLesson = (lesson: Lesson) => {
    setSelectedLessonState(lesson);
    try {
      localStorage.setItem("pyedu_selected_lesson_id", lesson.id);
    } catch {}
  };

  // 3. User code per lesson
  const [userCodes, setUserCodes] = useState<Record<string, string>>({});

  // Các bài tập (khởi động / luyện tập / chính) đã vượt qua, lưu theo từng người dùng
  const [passedPractices, setPassedPractices] = useState<string[]>([]);
  const practiceStoreKey = `pyedu_passed_practices_${currentUser?.id || "guest"}`;
  useEffect(() => {
    try {
      const raw = localStorage.getItem(practiceStoreKey);
      setPassedPractices(raw ? JSON.parse(raw) : []);
    } catch {
      setPassedPractices([]);
    }
  }, [practiceStoreKey]);
  const markPracticePassed = (practiceKey: string) => {
    setPassedPractices(prev => {
      if (prev.includes(practiceKey)) return prev;
      const next = [...prev, practiceKey];
      try {
        localStorage.setItem(practiceStoreKey, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // 4. Submissions per lesson
  const [lessonSubmissions, setLessonSubmissions] = useState<Record<string, SubmissionResult[]>>({});

  // 4. Algorithm Problems & Submissions State
  const [algorithmProblems, setAlgorithmProblems] = useState<AlgorithmProblem[]>(ALGORITHM_PROBLEMS);
  const [algorithmSubmissions, setAlgorithmSubmissions] = useState<AlgorithmSubmission[]>(() => {
    try {
      const uid = currentUser?.id;
      const saved = (uid && localStorage.getItem(`pyedu_algo_submissions_${uid}`)) || localStorage.getItem("pyedu_algo_submissions");
      const parsed: AlgorithmSubmission[] = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed)
        ? parsed.filter(s => !uid || !s.userId || s.userId === uid)
        : [];
    } catch {
      return [];
    }
  });

  // Unique solved algorithm problems
  const solvedProblemIds = Array.from(new Set(
    algorithmSubmissions.filter(s => s.passed).map(s => s.problemId)
  ));

  // 5. Notes
  const [personalNotes, setPersonalNotes] = useState<PersonalNote[]>([]);

  // 6. Study Groups
  const [studyGroups, setStudyGroups] = useState<StudyGroup[]>(INITIAL_STUDY_GROUPS);

  // 7. Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // 8. AI Tutor Messages
  const [aiChatMessages, setAiChatMessages] = useState<AIChatMessage[]>([
    {
      id: "welcome-ai",
      role: "model",
      text: "Xin chào em! Thầy là Trợ lý AI Gia sư Python 24/7 của PyEdu 🤖. Thầy luôn sẵn sàng giải thích cú pháp, hướng dẫn tư duy giải bài tập hoặc gỡ lỗi code (debugging) từng bước cho em. Em có thắc mắc gì về bài học không?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Helper to load user's full SQLite / persistent data
  const loadUserData = async (user: User) => {
    try {
      const data = await ApiService.loadUserData(user.id);
      if (data.user) {
        setCurrentUser(data.user);
        localStorage.setItem("pyedu_current_user", JSON.stringify(data.user));
      }
      if (data.codes) {
        setUserCodes(data.codes);
      }
      if (data.submissions) {
        const grouped: Record<string, SubmissionResult[]> = {};
        data.submissions.forEach((sub: SubmissionResult) => {
          if (!grouped[sub.lessonId]) grouped[sub.lessonId] = [];
          grouped[sub.lessonId].push(sub);
        });
        setLessonSubmissions(grouped);

        // Giáo viên / admin có thể đã đặt lại bài trên máy chủ: bỏ các bài tập "đã qua" lưu cục bộ
        // của những bài học không còn bài nộp nào và chưa hoàn thành (mỗi lần vượt qua đều có bài nộp).
        try {
          const storeKey = `pyedu_passed_practices_${user.id}`;
          const raw = localStorage.getItem(storeKey);
          if (raw) {
            const done = new Set<string>(data.user?.completedLessons || user.completedLessons || []);
            const passed: string[] = JSON.parse(raw);
            const keep = passed.filter(k => {
              const lessonId = k.replace(/_p\d+$/, "");
              return done.has(lessonId) || (grouped[lessonId] && grouped[lessonId].length > 0);
            });
            if (keep.length !== passed.length) {
              localStorage.setItem(storeKey, JSON.stringify(keep));
              setPassedPractices(keep);
            }
          }
        } catch {}
      }
      if (data.notes) {
        setPersonalNotes(data.notes);
      }
      if (data.groups && data.groups.length > 0) {
        setStudyGroups(data.groups);
      }
      if (data.notifications) {
        setNotifications(data.notifications);
      }

      // Also load algorithm submissions for user
      const algoSubs = await ApiService.fetchAlgorithmSubmissions(user.id);
      if (Array.isArray(algoSubs)) {
        setAlgorithmSubmissions(algoSubs);
        try {
          localStorage.setItem(`pyedu_algo_submissions_${user.id}`, JSON.stringify(algoSubs));
          localStorage.removeItem("pyedu_algo_submissions");
        } catch {}
      }
      // Load today's sample solution view count
      const usage = await ApiService.getSampleSolutionDailyUsage(user.id);
      setSampleSolutionDailyUsage(usage);
    } catch (e) {
      console.warn("Notice: loadUserData handled safely:", e);
    }
  };

  // Initial load of users, problems & groups
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [users, groups, problems] = await Promise.all([
          ApiService.fetchUsers(),
          ApiService.fetchGroups(currentUser?.id),
          ApiService.fetchAlgorithmProblems()
        ]);

        if (users && users.length > 0) {
          setAllUsers(users);
        }

        if (groups && groups.length > 0) {
          setStudyGroups(groups);
        }

        if (problems && problems.length > 0) {
          setAlgorithmProblems(problems);
        }

        if (currentUser) {
          await loadUserData(currentUser);
        }
      } catch (err) {
        console.warn("Initial load notice:", err);
      }
    };

    fetchInitialData();
  }, []);

  // Admin: tự động làm mới danh sách người dùng để thấy tài khoản mới đăng ký chờ duyệt
  useEffect(() => {
    if (currentUser?.role !== 'admin') return;
    const timer = setInterval(() => {
      ApiService.fetchUsers().then(users => { if (users) setAllUsers(users); }).catch(() => {});
    }, 20000);
    return () => clearInterval(timer);
  }, [currentUser?.role]);

  // Sync Current User changes to LocalStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("pyedu_current_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("pyedu_current_user");
    }
  }, [currentUser]);

  // Chế độ ràng buộc học bài: học sinh phải pass bài trước mới mở bài sau.
  // Chỉ giáo viên (và admin) được bật/tắt; thiết lập lưu trên Supabase để áp dụng đồng loạt cho mọi học sinh.
  // MẶC ĐỊNH: BẬT
  const SEQUENTIAL_KEY = "enforce_sequential";
  const canManageSequentialMode = currentUser?.role === "teacher" || currentUser?.role === "admin";
  const [enforceSequentialProgression, setEnforceSequentialProgressionState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("pyedu_enforce_sequential");
      if (saved !== null) {
        return saved === "true";
      }
    } catch {}
    return true; // Mặc định BẬT
  });

  const applySequentialValue = (enabled: boolean) => {
    setEnforceSequentialProgressionState(enabled);
    try {
      localStorage.setItem("pyedu_enforce_sequential", String(enabled));
    } catch {}
  };

  // Giáo viên / admin đổi thiết lập; trả về false nếu không có quyền hoặc không lưu được lên máy chủ
  const setEnforceSequentialProgression = async (enabled: boolean): Promise<boolean> => {
    if (!canManageSequentialMode) return false;
    const previous = enforceSequentialProgression;
    applySequentialValue(enabled);
    const ok = await ApiService.setAppSetting(SEQUENTIAL_KEY, String(enabled), currentUser?.id);
    if (!ok) applySequentialValue(previous);
    return ok;
  };

  // Mọi người dùng đọc thiết lập chung từ máy chủ khi đăng nhập, khi quay lại tab và định kỳ
  useEffect(() => {
    if (!currentUser) return;
    let cancelled = false;
    const sync = async () => {
      const v = await ApiService.getAppSetting(SEQUENTIAL_KEY);
      if (!cancelled && v !== null) applySequentialValue(v === "true");
    };
    sync();
    const timer = window.setInterval(sync, 60000);
    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [currentUser?.id]);

  // Lưu tiến trình cho cả khách vãng lai (guest)
  const [guestCompletedLessons, setGuestCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("pyedu_guest_completed_lessons");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const isLessonCompleted = (lessonId: string): boolean => {
    if (currentUser) {
      if (currentUser.completedLessons?.includes(lessonId)) return true;
      if (lessonSubmissions[lessonId]?.some(s => s.passed && s.lessonId === lessonId)) return true;
      return false;
    }
    if (guestCompletedLessons.includes(lessonId)) return true;
    if (lessonSubmissions[lessonId]?.some(s => s.passed && s.lessonId === lessonId)) return true;
    return false;
  };

  // Unlock check logic:
  // - Nếu tắt chế độ ràng buộc -> mở khóa tất cả
  // - Giáo viên / Admin -> mở khóa tất cả
  // - Học sinh: Bài 1 của mỗi chuyên đề luôn mở. Các bài tiếp theo (Bài 2, 3, 4...) BẮT BUỘC bài ngay trước phải đạt/pass bài thực hành
  const isLessonUnlocked = (lessonId: string): boolean => {
    if (!enforceSequentialProgression) return true;
    if (teacherMode || currentUser?.role === 'teacher' || currentUser?.role === 'admin') return true;

    // Tìm vị trí bài học trong từng chuyên đề
    for (const mod of CURRICULUM_MODULES) {
      const idxInMod = mod.lessons.findIndex(l => l.id === lessonId);
      if (idxInMod !== -1) {
        // Bài đầu tiên của chuyên đề luôn mở để học sinh tiếp thu kiến thức chủ đề mới
        if (idxInMod === 0) return true;

        // Các bài tiếp theo trong chuyên đề (Bài 2, 3, 4...): BẮT BUỘC bài ngay trước đó phải ĐẠT / PASS bài thực hành
        const previousLessonInMod = mod.lessons[idxInMod - 1];
        return isLessonCompleted(previousLessonInMod.id);
      }
    }

    return true;
  };

  const getLessonProgressPercentage = (): number => {
    const allLessons = CURRICULUM_MODULES.flatMap(m => m.lessons);
    if (allLessons.length === 0) return 0;
    const completedCount = allLessons.filter(l => isLessonCompleted(l.id)).length;
    return Math.round((completedCount / allLessons.length) * 100);
  };

  const setUserCodeForLesson = (lessonId: string, code: string) => {
    setUserCodes(prev => ({ ...prev, [lessonId]: code }));
    if (currentUser) {
      ApiService.saveCode(currentUser.id, lessonId, code).catch(() => {});
    }
  };

  const acknowledgeSubmission = () => {
    if (ApiService.isServerStorageEnabled()) setSubmissionSyncStatus("synced");
    else {
      setSubmissionSyncStatus("error");
      setSubmissionSyncError("Bài chỉ lưu trên trình duyệt này, chưa đồng bộ lên máy chủ.");
    }
  };

  const submitLessonCode = async (lessonId: string, result: SubmissionResult, completesLesson: boolean = true) => {
    // Đạt một bài tập nhưng chưa đủ điều kiện hoàn thành cả bài học
    const completes = result.passed && completesLesson;
    setSubmissionSyncError(null);
    setSubmissionSyncStatus("syncing");
    // Update local state immediately
    setLessonSubmissions(prev => ({
      ...prev,
      [lessonId]: [result, ...(prev[lessonId] || [])]
    }));

    const allLessons = CURRICULUM_MODULES.flatMap(m => m.lessons);
    const lessonObj = allLessons.find(l => l.id === lessonId);
    const xpEarned = lessonObj?.xpReward || 50;

    if (completes) {
      // Đánh dấu hoàn thành cho guest (chỉ khi chưa đăng nhập, tránh dính lại sau khi giáo viên reset tài khoản)
      if (!currentUser) {
        setGuestCompletedLessons(prev => {
          if (!prev.includes(lessonId)) {
            const next = [...prev, lessonId];
            try {
              localStorage.setItem("pyedu_guest_completed_lessons", JSON.stringify(next));
            } catch {}
            return next;
          }
          return prev;
        });
      }

      // Cập nhật ngay lập tức vào state currentUser
      if (currentUser && !currentUser.completedLessons.includes(lessonId)) {
        const nextUser: User = {
          ...currentUser,
          completedLessons: [...currentUser.completedLessons, lessonId],
          totalXp: currentUser.totalXp + xpEarned,
          weeklyXp: currentUser.weeklyXp + xpEarned,
        };
        setCurrentUser(nextUser);
        try {
          localStorage.setItem("pyedu_current_user", JSON.stringify(nextUser));
        } catch {}
      }

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore in iframe
      }
    }

    if (!currentUser) return;

    try {
      const updatedUser = await ApiService.recordSubmission(currentUser.id, {
        lessonId,
        id: result.id,
        code: result.code,
        practiceKey: result.practiceKey || result.lessonId,
        timestamp: result.timestamp,
        passed: result.passed,
        completesLesson: completes,
        score: result.score,
        totalTests: result.totalTests,
        passedTests: result.passedTests,
        runtimeMs: result.runtimeMs,
        testResults: result.testResults,
        xpReward: xpEarned
      });

      acknowledgeSubmission();
      if (updatedUser) {
        setCurrentUser(updatedUser);
        setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
      }
    } catch (e) {
      setSubmissionSyncError("Kết quả đã chấm nhưng chưa đồng bộ lên máy chủ. Vui lòng nộp lại khi kết nối ổn định.");
      setSubmissionSyncStatus("error");
      console.warn("Submit recording notice:", e);
    }
  };

  // Submit Algorithm Problem Solution Handler
  const submitAlgorithmProblem = async (problemId: string, result: SubmissionResult, code: string) => {
    setSubmissionSyncError(null);
    setSubmissionSyncStatus("syncing");
    const problem = ALGORITHM_PROBLEMS.find(p => p.id === problemId);
    const probTitle = problem?.title || problemId;
    const probLevel: AlgorithmLevel = problem?.level || 'primary';
    const probPoints = problem?.points || 40;

    const newSub: AlgorithmSubmission = {
      id: `algo-sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      userId: currentUser?.id,
      problemId,
      problemTitle: probTitle,
      level: probLevel,
      code,
      score: result.score,
      passed: result.passed,
      passedTests: result.passedTests,
      totalTests: result.totalTests,
      runtimeMs: result.runtimeMs,
      testResults: result.testResults,
      timestamp: new Date().toISOString()
    };


    if (currentUser) {
      try {
        await ApiService.recordAlgorithmSubmission(currentUser.id, newSub);
        acknowledgeSubmission();
      } catch {
        setSubmissionSyncStatus("error");
        setSubmissionSyncError("Kết quả đã chấm nhưng chưa đồng bộ lên máy chủ. Vui lòng nộp lại khi kết nối ổn định.");
        return;
      }
    }

    const updatedSubmissions = [newSub, ...algorithmSubmissions];
    setAlgorithmSubmissions(updatedSubmissions);
    try {
      const storageKey = currentUser?.id ? `pyedu_algo_submissions_${currentUser.id}` : "pyedu_algo_submissions";
      localStorage.setItem(storageKey, JSON.stringify(updatedSubmissions));
    } catch (e) {
      console.warn("Could not save to localStorage:", e);
    }


    if (result.passed) {
      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore in iframe
      }

      // Check if user has already solved this problem before
      const alreadySolved = algorithmSubmissions.some(s => s.problemId === problemId && s.passed);

      if (currentUser && !alreadySolved) {
        const updatedTotalXp = (currentUser.totalXp || 0) + probPoints;
        const updatedWeeklyXp = (currentUser.weeklyXp || 0) + probPoints;
        const updatedUser = {
          ...currentUser,
          totalXp: updatedTotalXp,
          weeklyXp: updatedWeeklyXp
        };
        setCurrentUser(updatedUser);
        localStorage.setItem("pyedu_current_user", JSON.stringify(updatedUser));
        setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));

        // Update server profile
        ApiService.updateProfile(currentUser.id, {
          totalXp: updatedTotalXp,
          weeklyXp: updatedWeeklyXp
        }).catch(() => {});

        addNotification({
          title: `🏆 Đã giải xong: ${probTitle}`,
          message: `Tuyệt vời! Bạn đã vượt qua 100% test cases của bài toán "${probTitle}" (${probLevel === 'primary' ? 'Tiểu học' : 'THCS'}) và nhận được +${probPoints} XP!`,
          type: "contest",
          linkTab: "algorithms"
        });
      }
    }
  };

  const openSampleSolution = async (target: SampleSolutionTarget): Promise<number> => {
    if (!currentUser) throw new Error("Vui lòng đăng nhập để xem bài mẫu.");
    if (sampleSolutionPending.current) throw new Error("Đang xử lý yêu cầu xem bài mẫu.");
    let reward: number;
    let solution: string | undefined;
    if (target.kind === "lesson") {
      const lesson = CURRICULUM_MODULES.flatMap(m => m.lessons).find(l => l.id === target.lessonId);
      const practice = (lesson?.practices?.length ? lesson.practices : lesson ? [lesson.practice] : [])[target.practiceIndex];
      if (!lesson || !practice || !isLessonUnlocked(lesson.id)) throw new Error("Bài học chưa được mở khóa.");
      reward = lesson.xpReward;
      solution = practice.sampleSolution;
    } else {
      if (!canViewAlgorithmSolution(currentUser)) {
        throw new Error("Mục lời giải trong phần Giải đề chỉ dành cho giáo viên. Học sinh chỉ có thể xem phần Gợi ý giải.");
      }
      const problem = algorithmProblems.find(p => p.id === target.problemId);
      if (!problem) throw new Error("Không tìm thấy đề bài.");
      reward = problem.points;
      solution = problem.sampleSolution;
    }
    if (!solution?.trim()) throw new Error("Bài này chưa có bài mẫu. Bạn không bị trừ điểm.");
    sampleSolutionPending.current = true;
    setIsOpeningSampleSolution(true);
    try {
      const { user, penalty, dailyUsage } = await ApiService.chargeSampleSolution(currentUser.id, reward);
      setCurrentUser(prev => prev?.id === user.id ? { ...prev, totalXp: user.totalXp, weeklyXp: user.weeklyXp } : prev);
      setAllUsers(prev => prev.map(u => u.id === user.id ? { ...u, totalXp: user.totalXp, weeklyXp: user.weeklyXp } : u));
      setSampleSolutionDailyUsage(dailyUsage);
      return penalty;
    } catch (err) {
      ApiService.getSampleSolutionDailyUsage(currentUser.id).then(setSampleSolutionDailyUsage).catch(() => {});
      throw err;
    } finally {
      sampleSolutionPending.current = false;
      setIsOpeningSampleSolution(false);
    }
  };

  const addNotification = async (item: Omit<NotificationItem, "id" | "timestamp" | "read">) => {
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      timestamp: "Vừa xong",
      read: false,
      ...item
    };
    setNotifications(prev => [newNotif, ...prev]);

    if (currentUser) {
      ApiService.addNotification(currentUser.id, item).catch(() => {});
    }
  };

  const markNotificationAsRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    if (currentUser) {
      await ApiService.markNotificationRead(currentUser.id, id);
    }
  };

  const clearAllNotifications = async () => {
    setNotifications([]);
    if (currentUser) {
      await ApiService.clearNotifications(currentUser.id);
    }
  };

  const triggerDailyReminder = async () => {
    addNotification({
      title: "⏰ Nhắc nhở học tập hàng ngày!",
      message: `Đã đến giờ luyện code theo mục tiêu ${currentUser?.dailyGoal || 20} phút/ngày của bạn. Hãy mở một bài tập để giữ vững ngọn lửa Streak nhé! 🔥`,
      type: "reminder",
      linkTab: "learn"
    });
  };

  const [authErrorMessage, setAuthErrorMessage] = useState<string | null>(null);
  const clearAuthError = () => setAuthErrorMessage(null);

  const [requireApprovalForRegistration, setRequireApprovalForRegistrationState] = useState<boolean>(() => {
    return ApiService.getRequireApprovalSetting();
  });

  const setRequireApprovalForRegistration = (enabled: boolean) => {
    setRequireApprovalForRegistrationState(enabled);
    ApiService.setRequireApprovalSetting(enabled);
  };

  // Login via Supabase Direct / Auth
  const login = async (usernameOrEmail: string, password?: string, options?: { impersonate?: boolean }): Promise<boolean> => {
    setAuthErrorMessage(null);
    try {
      // Chỉ admin đang đăng nhập mới được chuyển tài khoản không cần mật khẩu
      const user = await ApiService.login(usernameOrEmail, password, Boolean(options?.impersonate) && currentUser?.role === 'admin');
      if (user) {
        setCurrentUser(user);
        if (user.role === 'admin') {
          setActiveTab('admin');
          setAdminSection('users');
        }
        await loadUserData(user);
        const users = await ApiService.fetchUsers();
        setAllUsers(users);
        return true;
      }
      setAuthErrorMessage("Tên đăng nhập hoặc mật khẩu không chính xác.");
      return false;
    } catch (err: any) {
      console.warn("Login notice:", err);
      setAuthErrorMessage(err?.message || "Lỗi đăng nhập.");
      return false;
    }
  };

  // Register via API / SQLite
  const register = async (userData: {
    username: string;
    email: string;
    fullName: string;
    grade: string;
    role: 'student' | 'teacher' | 'admin';
    school?: string;
    password?: string;
  }): Promise<boolean> => {
    setAuthErrorMessage(null);
    try {
      // Đăng ký công khai không được tự chọn quyền admin
      const user = await ApiService.register({ ...userData, role: userData.role === 'teacher' ? 'teacher' : 'student' });
      if (user) {
        const users = await ApiService.fetchUsers();
        setAllUsers(users);
        // Chỉ tự động đăng nhập khi tài khoản đã được kích hoạt/active
        if (user.status === 'active') {
          setCurrentUser(user);
          await loadUserData(user);
        }
        return true;
      }
      return false;
    } catch (err: any) {
      console.warn("Register notice:", err);
      setAuthErrorMessage(err?.message || "Lỗi đăng ký.");
      return false;
    }
  };

  // Admin User Management Handlers
  const adminCreateUser = async (userData: {
    username: string;
    email: string;
    fullName: string;
    grade: string;
    role: 'student' | 'teacher' | 'admin';
    school?: string;
    password?: string;
  }): Promise<boolean> => {
    try {
      const user = await ApiService.register(userData);
      if (user) {
        const users = await ApiService.fetchUsers();
        setAllUsers(users);
        return true;
      }
      return false;
    } catch (e) {
      console.error("Admin create user error:", e);
      return false;
    }
  };

  const adminUpdateUser = async (userId: string, updates: Partial<User> & { password?: string }): Promise<boolean> => {
    try {
      const updated = await ApiService.adminUpdateUser(userId, updates);
      if (updated) {
        setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, ...updated } : u));
        if (currentUser && currentUser.id === userId) {
          const merged = { ...currentUser, ...updated };
          setCurrentUser(merged);
          try {
            localStorage.setItem("pyedu_current_user", JSON.stringify(merged));
          } catch {}
        }
        return true;
      }
      return false;
    } catch (e) {
      console.error("Admin update user error:", e);
      return false;
    }
  };

  const adminResetPassword = async (userId: string, newPassword: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await ApiService.adminResetPassword(userId, newPassword);
      if (res.ok) {
        const clean = newPassword.trim();
        setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, password: clean } : u));
      }
      return res;
    } catch (e: any) {
      console.error("Admin reset password error:", e);
      return { ok: false, error: e?.message || "Không thể đặt lại mật khẩu." };
    }
  };

  const adminDeleteUser = async (userId: string, username?: string, email?: string, fullName?: string): Promise<boolean> => {
    try {
      const success = await ApiService.adminDeleteUser(userId, username, email, fullName);
      if (success) {
        setAllUsers(prev => prev.filter(u => {
          if (ApiService.isUserDeleted(u.id, u.username, u.email, u.fullName)) return false;
          if (userId && (u.id === userId || u.username?.toLowerCase() === userId.toLowerCase() || (u.email && u.email.toLowerCase() === userId.toLowerCase()))) return false;
          if (username && (u.username?.toLowerCase() === username.toLowerCase() || u.id === username)) return false;
          if (email && u.email && u.email.toLowerCase() === email.toLowerCase()) return false;
          if (fullName && u.fullName && u.fullName.toLowerCase() === fullName.toLowerCase()) return false;
          return true;
        }));
        if (currentUser && (
          currentUser.id === userId ||
          currentUser.username?.toLowerCase() === userId.toLowerCase() ||
          (username && currentUser.username?.toLowerCase() === username.toLowerCase()) ||
          (email && currentUser.email?.toLowerCase() === email.toLowerCase()) ||
          (fullName && currentUser.fullName?.toLowerCase() === fullName.toLowerCase()) ||
          ApiService.isUserDeleted(currentUser.id, currentUser.username, currentUser.email, currentUser.fullName)
        )) {
          logout();
        }
        return true;
      }
      return false;
    } catch (e) {
      console.error("Admin delete user error:", e);
      return false;
    }
  };

  const adminBatchDeleteUsers = async (userIds: string[]): Promise<boolean> => {
    try {
      const userObjects = allUsers.filter(u => userIds.includes(u.id));
      const success = await ApiService.adminBatchDeleteUsers(userIds, userObjects);
      if (success) {
        setAllUsers(prev => prev.filter(u => 
          !userIds.includes(u.id) && !ApiService.isUserDeleted(u.id, u.username, u.email, u.fullName)
        ));
        if (currentUser && (
          userIds.includes(currentUser.id) ||
          ApiService.isUserDeleted(currentUser.id, currentUser.username, currentUser.email, currentUser.fullName)
        )) {
          logout();
        }
        return true;
      }
      return false;
    } catch (e) {
      console.error("Admin batch delete error:", e);
      return false;
    }
  };

  const adminResetUserProgress = async (userId: string): Promise<boolean> => {
    try {
      const updated = await ApiService.adminResetUserProgress(userId);
      if (updated) {
        setAllUsers(prev => prev.map(u => u.id === userId ? updated : u));
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(updated);
          try {
            localStorage.setItem("pyedu_current_user", JSON.stringify(updated));
          } catch {}
          setUserCodes({});
          setLessonSubmissions({});
          setAlgorithmSubmissions([]);
          setPassedPractices([]);
          setSampleSolutionDailyUsage(null);
        }
        await refreshUsers();
        return true;
      }
      return false;
    } catch (e) {
      console.error("Admin reset user progress error:", e);
      return false;
    }
  };

  // Đặt lại tiến độ (toàn bộ hoặc một số chủ đề) cho học sinh — dành cho admin và giáo viên
  const resetStudentProgress = async (userIds: string[], scope: ResetScope): Promise<{ done: number; failed: number }> => {
    const result = { done: 0, failed: 0 };
    const caller = currentUser;
    if (!caller || (caller.role !== "admin" && caller.role !== "teacher")) {
      return { done: 0, failed: userIds.length };
    }

    for (const uid of userIds) {
      const target = allUsers.find(u => u.id === uid);
      // Giáo viên chỉ được đặt lại tiến độ của học sinh
      if (!target || (caller.role === "teacher" && target.role !== "student")) {
        result.failed++;
        continue;
      }
      try {
        let totalXp = 0;
        let weeklyXp = 0;
        if (scope.mode === "topics") {
          const algoSubs = scope.problemIds.length > 0 ? await ApiService.fetchAlgorithmSubmissions(uid) : [];
          const loss = computeXpLoss(target, algoSubs, scope);
          totalXp = Math.max(0, (target.totalXp || 0) - loss);
          weeklyXp = Math.max(0, (target.weeklyXp || 0) - loss);
        }
        const res = await ApiService.adminResetProgress(uid, scope, { totalXp, weeklyXp });
        if (!res.ok) {
          result.failed++;
          continue;
        }
        const lessonSet = new Set(scope.lessonIds);
        const updated: User = res.user || (scope.mode === "all"
          ? { ...target, completedLessons: [], badges: [], totalXp: 0, weeklyXp: 0, streakDays: 1 }
          : { ...target, completedLessons: (target.completedLessons || []).filter(id => !lessonSet.has(id)), totalXp, weeklyXp });
        setAllUsers(prev => prev.map(u => (u.id === uid ? updated : u)));
        if (currentUser && currentUser.id === uid) {
          setCurrentUser(updated);
          try {
            localStorage.setItem("pyedu_current_user", JSON.stringify(updated));
          } catch {}
          if (scope.mode === "all") {
            setUserCodes({});
            setLessonSubmissions({});
            setAlgorithmSubmissions([]);
            setPassedPractices([]);
            setSampleSolutionDailyUsage(null);
          }
          await loadUserData(updated);
        }
        if (scope.notify) {
          ApiService.addNotification(uid, {
            title: "🔄 Giáo viên yêu cầu làm lại bài",
            message: scope.mode === "all"
              ? "Tiến độ học tập của em đã được đặt lại về 0. Hãy bắt đầu học lại từ đầu nhé!"
              : `Em cần làm lại: ${describeScope(scope)}. Điểm XP của các bài này đã được trừ, hãy hoàn thành lại để nhận điểm.`,
            type: "system",
            linkTab: scope.mode === "topics" && scope.lessonIds.length === 0 ? "algorithms" : "learn"
          }).catch(() => {});
        }
        result.done++;
      } catch (e) {
        console.error("Reset student progress error:", e);
        result.failed++;
      }
    }
    if (result.done > 0) {
      await refreshUsers();
    }
    return result;
  };

  const adminBatchAddXp = async (userIds: string[], xpAmount: number): Promise<void> => {
    try {
      await ApiService.adminBatchAddXp(userIds, xpAmount);
      setAllUsers(prev => prev.map(u => {
        if (userIds.includes(u.id)) {
          return {
            ...u,
            totalXp: u.totalXp + xpAmount,
            weeklyXp: u.weeklyXp + xpAmount
          };
        }
        return u;
      }));
      if (currentUser && userIds.includes(currentUser.id)) {
        setCurrentUser(prev => prev ? {
          ...prev,
          totalXp: prev.totalXp + xpAmount,
          weeklyXp: prev.weeklyXp + xpAmount
        } : null);
      }
    } catch (e) {
      console.error("Admin batch add XP error:", e);
    }
  };

  const refreshUsers = async (): Promise<void> => {
    try {
      const users = await ApiService.fetchUsers();
      if (users) setAllUsers(users);
    } catch (e) {
      console.warn("Refresh users notice:", e);
    }
  };

  useEffect(() => {
    if (!currentUser || !["teacher", "admin"].includes(currentUser.role) || (currentUser.status && currentUser.status !== "active")) {
      setClassroomConnection("offline");
      return;
    }
    const updates = createRefreshQueue(async () => {
      await refreshUsers();
      setClassActivityVersion(version => version + 1);
    });
    const unsubscribe = ApiService.subscribeClassroomChanges(() => updates.trigger(), setClassroomConnection);
    return () => { unsubscribe(); updates.dispose(); };
  }, [currentUser?.id, currentUser?.role, currentUser?.status]);

  const adminApproveUser = async (userId: string, role?: 'student' | 'teacher' | 'admin'): Promise<boolean> => {
    try {
      const updated = await ApiService.adminApproveUser(userId, role);
      if (updated) {
        setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'active', approvedAt: updated.approvedAt, ...(role ? { role } : {}) } : u));
        return true;
      }
      return false;
    } catch (e) {
      console.error("Admin approve user error:", e);
      return false;
    }
  };

  const adminRejectUser = async (userId: string, username?: string, email?: string, fullName?: string): Promise<boolean> => {
    try {
      const success = await ApiService.adminDeleteUser(userId, username, email, fullName);
      if (success) {
        setAllUsers(prev => prev.filter(u => {
          if (ApiService.isUserDeleted(u.id, u.username, u.email, u.fullName)) return false;
          if (userId && (u.id === userId || u.username?.toLowerCase() === userId.toLowerCase())) return false;
          if (username && (u.username?.toLowerCase() === username.toLowerCase() || u.id === username)) return false;
          if (email && u.email && u.email.toLowerCase() === email.toLowerCase()) return false;
          if (fullName && u.fullName && u.fullName.toLowerCase() === fullName.toLowerCase()) return false;
          return true;
        }));
        return true;
      }
      return false;
    } catch (e) {
      console.error("Admin reject user error:", e);
      return false;
    }
  };

  const adminBlockUser = async (userId: string, reason?: string): Promise<boolean> => {
    try {
      const updated = await ApiService.adminBlockUser(userId, reason);
      if (updated) {
        setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'blocked', banReason: updated.banReason, bannedAt: updated.bannedAt } : u));
        return true;
      }
      return false;
    } catch (e) {
      console.error("Admin block user error:", e);
      return false;
    }
  };

  const adminUnblockUser = async (userId: string): Promise<boolean> => {
    try {
      const updated = await ApiService.adminUnblockUser(userId);
      if (updated) {
        setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'active', banReason: undefined, bannedAt: undefined } : u));
        return true;
      }
      return false;
    } catch (e) {
      console.error("Admin unblock user error:", e);
      return false;
    }
  };

  const adminBatchApproveUsers = async (userIds: string[]): Promise<boolean> => {
    try {
      const success = await ApiService.adminBatchApproveUsers(userIds);
      if (success) {
        const now = new Date().toISOString().split("T")[0];
        setAllUsers(prev => prev.map(u => userIds.includes(u.id) ? { ...u, status: 'active', approvedAt: now } : u));
        return true;
      }
      return false;
    } catch (e) {
      console.error("Admin batch approve error:", e);
      return false;
    }
  };

  const adminBatchBlockUsers = async (userIds: string[], reason?: string): Promise<boolean> => {
    try {
      const success = await ApiService.adminBatchBlockUsers(userIds, reason);
      if (success) {
        const now = new Date().toISOString().split("T")[0];
        setAllUsers(prev => prev.map(u => userIds.includes(u.id) && u.role !== 'admin' ? { ...u, status: 'blocked', banReason: reason || "Khóa hàng loạt", bannedAt: now } : u));
        return true;
      }
      return false;
    } catch (e) {
      console.error("Admin batch block error:", e);
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem("pyedu_current_user");
    localStorage.removeItem("pyedu_algo_submissions");
    setUserCodes({});
    setLessonSubmissions({});
    setAlgorithmSubmissions([]);
    setPassedPractices([]);
    setPersonalNotes([]);
    setNotifications([]);
    setSampleSolutionDailyUsage(null);
    setChatThreads({});
    setChatReadTimestamps({});
    setSelectedChatRoomId(CLASS_ALL_ROOM_ID);
  };

  // Kiểm tra lại phiên đăng nhập đã lưu: tài khoản bị khóa / chuyển về chờ duyệt / bị reset sẽ được đồng bộ
  const currentUserId = currentUser?.id;
  useEffect(() => {
    if (!currentUserId) return;
    let cancelled = false;
    const validateSession = async () => {
      try {
        const users = await ApiService.fetchUsers();
        if (cancelled || !users) return;
        setAllUsers(users);
        const fresh = users.find(u => u.id === currentUserId);
        if (!fresh) return;
        if (fresh.status === 'blocked') {
          logout();
          setAuthErrorMessage(`Tài khoản @${fresh.username} đã bị KHÓA bởi Quản trị viên!\nLý do: ${fresh.banReason || 'Vi phạm quy định sử dụng hệ thống'}`);
        } else if (fresh.status === 'pending') {
          logout();
          setAuthErrorMessage(`Tài khoản @${fresh.username} đang CHỜ DUYỆT từ Quản trị viên.`);
        } else {
          const prev = currentUserRef.current;
          const prevLessons = prev?.completedLessons || [];
          const freshLessons = fresh.completedLessons || [];
          const prevBadges = prev?.badges || [];
          const freshBadges = fresh.badges || [];
          const lessonsChanged =
            prevLessons.length !== freshLessons.length ||
            prevLessons.some(id => !freshLessons.includes(id)) ||
            freshLessons.some(id => !prevLessons.includes(id));
          const badgesChanged =
            prevBadges.length !== freshBadges.length ||
            prevBadges.some(id => !freshBadges.includes(id)) ||
            freshBadges.some(id => !prevBadges.includes(id));
          const needsReloadData = Boolean(
            prev &&
              prev.id === fresh.id &&
              (freshLessons.length < prevLessons.length ||
                prevLessons.some(id => !freshLessons.includes(id)) ||
                fresh.totalXp < prev.totalXp ||
                fresh.weeklyXp < prev.weeklyXp)
          );
          if (
            prev &&
            prev.id === fresh.id &&
            (prev.role !== fresh.role ||
              prev.fullName !== fresh.fullName ||
              prev.grade !== fresh.grade ||
              prev.school !== fresh.school ||
              prev.totalXp !== fresh.totalXp ||
              prev.weeklyXp !== fresh.weeklyXp ||
              prev.streakDays !== fresh.streakDays ||
              lessonsChanged ||
              badgesChanged)
          ) {
            setCurrentUser(cur =>
              cur && cur.id === fresh.id
                ? {
                    ...cur,
                    role: fresh.role,
                    fullName: fresh.fullName,
                    grade: fresh.grade,
                    school: fresh.school,
                    totalXp: fresh.totalXp,
                    weeklyXp: fresh.weeklyXp,
                    streakDays: fresh.streakDays,
                    completedLessons: freshLessons,
                    badges: freshBadges,
                  }
                : cur
            );
          }
          if (needsReloadData && !cancelled) {
            await loadUserData(fresh);
          } else {
            const usage = await ApiService.getSampleSolutionDailyUsage(currentUserId);
            if (!cancelled) setSampleSolutionDailyUsage(usage);
          }
        }
      } catch {}
    };
    validateSession();
    const timer = setInterval(validateSession, 30000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [currentUserId]);

  const updateUserProfile = async (updates: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setAllUsers(prev => prev.map(u => u.id === updated.id ? updated : u));

    try {
      await ApiService.updateProfile(currentUser.id, updates);
    } catch (e) {
      console.warn("Update profile notice:", e);
    }
  };

  // Study group interactions
  const joinGroup = async (groupId: string) => {
    if (!currentUser) return;
    setStudyGroups(prev => prev.map(g => g.id === groupId ? { ...g, isJoined: true, memberCount: g.memberCount + 1 } : g));
    await ApiService.joinGroup(groupId, currentUser.id);
  };

  const leaveGroup = async (groupId: string) => {
    if (!currentUser) return;
    setStudyGroups(prev => prev.map(g => g.id === groupId ? { ...g, isJoined: false, memberCount: Math.max(1, g.memberCount - 1) } : g));
    await ApiService.leaveGroup(groupId, currentUser.id);
  };

  const sendMessageToGroup = async (groupId: string, content: string, codeSnippet?: string) => {
    if (!currentUser) return;
    // Giới hạn độ dài tin nhắn (giao diện đã chặn; đây là lớp bảo vệ cuối)
    content = (content || "").slice(0, GROUP_MESSAGE_MAX_LENGTH);
    codeSnippet = codeSnippet ? codeSnippet.slice(0, GROUP_MESSAGE_MAX_LENGTH) : codeSnippet;
    if (!content.trim() && !codeSnippet?.trim()) return;
    const msg = await ApiService.sendGroupMessage(groupId, {
      userId: currentUser.id,
      userName: currentUser.fullName,
      userAvatar: currentUser.avatar,
      userRole: currentUser.role,
      content,
      codeSnippet
    });
    setStudyGroups(prev => prev.map(g => g.id === groupId ? { ...g, messages: [...g.messages, msg] } : g));
  };

  const likeGroupMessage = async (groupId: string, messageId: string) => {
    if (!currentUser) return;
    setStudyGroups(prev => prev.map(g => {
      if (g.id !== groupId) return g;
      return {
        ...g,
        messages: g.messages.map(m => {
          if (m.id !== messageId) return m;
          const isLiked = !m.isLiked;
          return {
            ...m,
            isLiked,
            likes: isLiked ? m.likes + 1 : Math.max(0, m.likes - 1)
          };
        })
      };
    }));
    await ApiService.likeGroupMessage(groupId, messageId, currentUser.id);
  };

  // Class & 1-on-1 Direct Chat handlers & real-time subscription
  const refreshChatThreads = async () => {
    if (!currentUser || (currentUser.status && currentUser.status !== "active")) return;
    try {
      const [threads, reads] = await Promise.all([
        ChatService.fetchAccessibleThreads(currentUser),
        ChatService.getReadReceipts(currentUser.id),
      ]);
      setChatThreads(threads);
      setChatReadTimestamps(reads);
    } catch (err) {
      console.warn("Refresh chat threads notice:", err);
    }
  };

  const refreshChatRoom = async (roomId: string) => {
    if (!currentUser || !canAccessChatRoom(currentUser, roomId)) return;
    try {
      const messages = await ChatService.fetchRoomMessages(currentUser, roomId);
      setChatThreads(prev => ({
        ...prev,
        [roomId]: mergeChatMessages(prev[roomId] || [], messages),
      }));
    } catch (err) {
      console.warn("Refresh chat room notice:", err);
    }
  };

  const markChatRoomRead = async (roomId: string) => {
    if (!currentUser || !roomId) return;
    const msgs = chatThreads[roomId] || [];
    const latestTs = msgs.reduce((max, m) => Math.max(max, Date.parse(m.timestamp) || 0), Date.now());
    setChatReadTimestamps(prev => ({ ...prev, [roomId]: Math.max(prev[roomId] || 0, latestTs) }));
    try {
      const updated = await ChatService.markRoomRead(currentUser.id, roomId, latestTs);
      setChatReadTimestamps(updated);
    } catch {}
  };

  const sendDirectChatMessage = async (
    roomId: string,
    content: string,
    codeSnippet?: string,
    pinned?: boolean
  ): Promise<DirectChatMessage> => {
    if (!currentUser) throw new Error("Vui lòng đăng nhập để nhắn tin.");
    const sent = await ChatService.sendMessage(currentUser, roomId, { content, codeSnippet, pinned }, allUsers);
    setChatThreads(prev => ({
      ...prev,
      [roomId]: mergeChatMessages(prev[roomId] || [], [sent]),
    }));
    void markChatRoomRead(roomId);
    return sent;
  };

  const togglePinClassChatMessage = async (roomId: string, messageId: string) => {
    if (!currentUser) return;
    const nextMessages = await ChatService.togglePinMessage(currentUser, roomId, messageId);
    setChatThreads(prev => ({ ...prev, [roomId]: nextMessages }));
  };

  const openPrivateChat = (peerUserId: string) => {
    if (!currentUser || !peerUserId || peerUserId === currentUser.id) return;
    try {
      const roomId = buildDmRoomId(currentUser.id, peerUserId);
      setSelectedChatRoomId(roomId);
      setActiveTab("chat");
    } catch (err) {
      console.warn("openPrivateChat notice:", err);
    }
  };

  const openClassChat = (grade?: string) => {
    const roomId = buildClassRoomId(grade || (currentUser?.role === "student" ? currentUser.grade : "all"));
    setSelectedChatRoomId(roomId);
    setActiveTab("chat");
  };

  useEffect(() => {
    if (!currentUser || (currentUser.status && currentUser.status !== "active")) {
      setChatConnectionStatus("offline");
      return;
    }
    void refreshChatThreads();
    const activeRoom = activeTab === "chat" ? selectedChatRoomId : null;
    const unsubscribe = subscribeChatRealtime(currentUser, activeRoom, {
      onMessage: (message) => {
        if (!canAccessChatRoom(currentUser, message.roomId)) return;
        setChatThreads(prev => ({
          ...prev,
          [message.roomId]: mergeChatMessages(prev[message.roomId] || [], [message]),
        }));
      },
      onRoomSync: (roomId) => {
        void refreshChatRoom(roomId);
      },
      onStatusChange: setChatConnectionStatus,
    });
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshChatThreads();
      }
    }, 15000);
    return () => {
      unsubscribe();
      window.clearInterval(timer);
    };
  }, [currentUser?.id, currentUser?.role, currentUser?.grade, currentUser?.status, activeTab, selectedChatRoomId]);

  const totalChatUnread = currentUser
    ? Object.entries<DirectChatMessage[]>(chatThreads).reduce((sum, [roomId, msgs]) => {
        if (!canAccessChatRoom(currentUser, roomId)) return sum;
        return sum + countUnreadMessages(msgs, chatReadTimestamps[roomId] || 0, currentUser.id);
      }, 0)
    : 0;

  // Notes with SQLite
  const addNote = async (note: Omit<PersonalNote, "id" | "createdAt" | "updatedAt">) => {
    if (!currentUser) return;
    const newNote = await ApiService.addNote({
      userId: currentUser.id,
      ...note
    });
    setPersonalNotes(prev => [newNote, ...prev]);
  };

  const updateNote = async (id: string, updates: Partial<PersonalNote>) => {
    if (!currentUser) return;
    setPersonalNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n));
    await ApiService.updateNote(currentUser.id, id, updates);
  };

  const deleteNote = async (id: string) => {
    if (!currentUser) return;
    setPersonalNotes(prev => prev.filter(n => n.id !== id));
    await ApiService.deleteNote(currentUser.id, id);
  };

  // 24/7 AI tutor handler
  const sendAiMessage = async (text: string, context?: any): Promise<string> => {
    const userMsg: AIChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setAiChatMessages(prev => [...prev, userMsg]);
    setIsAiThinking(true);

    try {
      const response = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: aiChatMessages.map(m => ({ role: m.role, text: m.text })),
          context: {
            lessonTitle: selectedLesson.title,
            lessonObjective: selectedLesson.practice.problemStatement,
            currentCode: userCodes[selectedLesson.id] || selectedLesson.practice.starterCode,
            ...context
          }
        })
      });

      let replyText = "";
      if (response.ok) {
        const data = await response.json();
        replyText = data.response;
      }

      if (!replyText) {
        replyText = `Chào em! Thầy là AI Gia Sư Python. Với bài "${selectedLesson.title}", em hãy chú ý:
1. Đọc kỹ định dạng đầu vào và đầu ra mong muốn.
2. Kiểm tra lại thụt dòng (indentation) và kiểu dữ liệu của biến.
3. Nếu cần gợi ý giải thuật từng bước, em cứ nhắn thầy nhé! 🚀`;
      }

      const aiReply: AIChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setAiChatMessages(prev => [...prev, aiReply]);
      setIsAiThinking(false);
      return replyText;
    } catch (err: any) {
      console.warn("AI chat fallback notice:", err);
      const fallbackReply: AIChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: `Chào em! Về bài học "${selectedLesson.title}", em hãy chú ý đọc kỹ các ràng buộc đề bài và kiểm tra lại cú pháp indent (thụt dòng). Nếu gặp khó khăn, hãy nhấn "Gợi ý" trong bài tập nhé!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setAiChatMessages(prev => [...prev, fallbackReply]);
      setIsAiThinking(false);
      return fallbackReply.text;
    }
  };

  // Compute dynamic leaderboards from allUsers
  const userListForLeaderboard = (allUsers.length > 0 ? allUsers : (currentUser ? [currentUser] : [])).filter(
    u => !ApiService.isUserDeleted(u.id, u.username, u.email, u.fullName) && u.role !== 'deleted' && u.fullName !== '[Tài khoản đã xóa]'
  );

  // Sort by Total XP
  const leaderboard: LeaderboardEntry[] = [...userListForLeaderboard]
    .sort((a, b) => b.totalXp - a.totalXp)
    .map((u, idx) => ({
      rank: idx + 1,
      userId: u.id,
      fullName: u.fullName,
      username: u.username,
      avatar: u.avatar,
      grade: u.grade,
      totalXp: u.totalXp,
      weeklyXp: u.weeklyXp,
      streakDays: u.streakDays,
      badgesCount: u.badges.length,
      solvedCount: u.completedLessons.length,
      isCurrentUser: u.id === currentUser?.id
    }));

  // Sort by Weekly XP
  const weeklyLeaderboard: LeaderboardEntry[] = [...userListForLeaderboard]
    .sort((a, b) => b.weeklyXp - a.weeklyXp)
    .map((u, idx) => ({
      rank: idx + 1,
      userId: u.id,
      fullName: u.fullName,
      username: u.username,
      avatar: u.avatar,
      grade: u.grade,
      totalXp: u.totalXp,
      weeklyXp: u.weeklyXp,
      streakDays: u.streakDays,
      badgesCount: u.badges.length,
      solvedCount: u.completedLessons.length,
      isCurrentUser: u.id === currentUser?.id
    }));

  // Compute Algorithm Leaderboard
  const userPassedSubs = algorithmSubmissions.filter(s => s.passed);
  const userSolvedPrimary = Array.from(new Set(userPassedSubs.filter(s => s.level === 'primary').map(s => s.problemId))).length;
  const userSolvedSecondary = Array.from(new Set(userPassedSubs.filter(s => s.level === 'secondary').map(s => s.problemId))).length;
  const userSolvedTotal = userSolvedPrimary + userSolvedSecondary;

  // Calculate algorithm score: sum of points for each solved problem
  const userAlgoScore = Array.from(new Set(userPassedSubs.map(s => s.problemId)))
    .reduce<number>((acc: number, pId: string) => {
      const p = ALGORITHM_PROBLEMS.find(prob => prob.id === pId);
      return acc + (p?.points || 40);
    }, 0);

  const userAlgoAccuracy = algorithmSubmissions.length > 0
    ? Math.round((userPassedSubs.length / algorithmSubmissions.length) * 100)
    : 100;

  const currentUserAlgoEntry: AlgorithmLeaderboardEntry | null = currentUser ? {
    rank: 1,
    userId: currentUser.id,
    fullName: currentUser.fullName,
    username: currentUser.username,
    avatar: currentUser.avatar,
    grade: currentUser.grade,
    level: 'all',
    totalScore: userAlgoScore,
    solvedCount: userSolvedTotal,
    primarySolved: userSolvedPrimary,
    secondarySolved: userSolvedSecondary,
    accuracy: userAlgoAccuracy,
    isCurrentUser: true
  } : null;

  // Build dynamic algorithm leaderboard including all users from Supabase
  const rawAlgoList: AlgorithmLeaderboardEntry[] = userListForLeaderboard.map((u) => {
    if (currentUser && u.id === currentUser.id && currentUserAlgoEntry) {
      return currentUserAlgoEntry;
    }

    const safeTotalXp = Math.max(0, u.totalXp || 0);
    const completedCount = (u.completedLessons || []).length;
    const estimatedScore = safeTotalXp > 0 ? Math.round(safeTotalXp * 0.8) : 0;
    const estimatedSolved = safeTotalXp > 0 && completedCount > 0 ? Math.max(1, Math.round(completedCount * 1.5)) : 0;
    const primarySolved = Math.min(estimatedSolved, Math.ceil(estimatedSolved * 0.6));
    const secondarySolved = Math.max(0, estimatedSolved - primarySolved);

    return {
      rank: 0,
      userId: u.id,
      fullName: u.fullName,
      username: u.username,
      avatar: u.avatar,
      grade: u.grade,
      level: 'all' as const,
      totalScore: estimatedScore,
      solvedCount: estimatedSolved,
      primarySolved,
      secondarySolved,
      accuracy: safeTotalXp > 0 ? 85 + (safeTotalXp % 15) : 0,
      isCurrentUser: u.id === currentUser?.id
    };
  });

  // Also merge any initial algorithm leaderboard entries if user list is small
  if (rawAlgoList.length < 5) {
    INITIAL_ALGORITHM_LEADERBOARD.forEach(initEntry => {
      if (!rawAlgoList.some(e => e.userId === initEntry.userId || e.username === initEntry.username)) {
        rawAlgoList.push(initEntry);
      }
    });
  }

  // Sort by totalScore desc, then solvedCount desc, then accuracy desc
  const algorithmLeaderboard: AlgorithmLeaderboardEntry[] = rawAlgoList
    .sort((a, b) => b.totalScore - a.totalScore || b.solvedCount - a.solvedCount || b.accuracy - a.accuracy)
    .map((entry, idx) => ({
      ...entry,
      rank: idx + 1
    }));

  const userBadges = BADGES_DATA.filter(b => currentUser?.badges.includes(b.id));

  return (
    <AppContext.Provider
      value={{
        currentUser,
        openSampleSolution,
        submissionSyncError,
        submissionSyncStatus,
        classroomConnection,
        classActivityVersion,
        isOpeningSampleSolution,
        sampleSolutionDailyUsage,
        allUsers,
        login,
        register,
        logout,
        updateUserProfile,
        authErrorMessage,
        clearAuthError,

        // Admin methods
        adminCreateUser,
        adminUpdateUser,
        adminResetPassword,
        adminDeleteUser,
        adminBatchDeleteUsers,
        adminResetUserProgress,
        resetStudentProgress,
        adminBatchAddXp,
        adminApproveUser,
        refreshUsers,
        adminRejectUser,
        adminBlockUser,
        adminUnblockUser,
        adminBatchApproveUsers,
        adminBatchBlockUsers,
        requireApprovalForRegistration,
        setRequireApprovalForRegistration,

        modules: CURRICULUM_MODULES,
        selectedLesson,
        setSelectedLesson,
        isLessonUnlocked,
        isLessonCompleted,
        getLessonProgressPercentage,
        teacherMode,
        setTeacherMode,
        enforceSequentialProgression,
        setEnforceSequentialProgression,
        canManageSequentialMode,

        userCodes,
        setUserCodeForLesson,
        submitLessonCode,
        passedPractices,
        markPracticePassed,
        lessonSubmissions,

        // Algorithm Problem Solving
        algorithmProblems: ALGORITHM_PROBLEMS,
        algorithmSubmissions,
        solvedProblemIds,
        submitAlgorithmProblem,
        algorithmLeaderboard,

        leaderboard,
        weeklyLeaderboard,

        badges: BADGES_DATA,
        userBadges,

        studyGroups,
        joinGroup,
        leaveGroup,
        sendMessageToGroup,
        likeGroupMessage,

        personalNotes,
        addNote,
        updateNote,
        deleteNote,

        notifications,
        markNotificationAsRead,
        clearAllNotifications,
        triggerDailyReminder,

        aiChatMessages,
        sendAiMessage,
        isAiThinking,

        handbookTopics: OFFLINE_HANDBOOK_TOPICS,

        chatThreads,
        chatReadTimestamps,
        chatConnectionStatus,
        selectedChatRoomId,
        setSelectedChatRoomId,
        totalChatUnread,
        refreshChatThreads,
        refreshChatRoom,
        sendDirectChatMessage,
        markChatRoomRead,
        togglePinClassChatMessage,
        openPrivateChat,
        openClassChat,

        activeTab,
        setActiveTab,
        adminSection,
        setAdminSection,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
