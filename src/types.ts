export type UserRole = 'student' | 'teacher' | 'admin' | 'deleted';
export type UserStatus = 'active' | 'pending' | 'blocked';

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string;
  fullName: string;
  avatar: string;
  role: UserRole;
  status?: UserStatus; // 'active' (hoạt động/đã duyệt), 'pending' (chờ admin duyệt), 'blocked' (bị khóa/ban)
  banReason?: string; // Lý do bị khóa/cấm
  bannedAt?: string;
  registeredAt?: string; // Ngày đăng ký
  approvedAt?: string; // Ngày phê duyệt
  grade: string;
  school?: string;
  totalXp: number;
  weeklyXp: number;
  streakDays: number;
  lastActiveDate: string;
  badges: string[];
  completedLessons: string[]; // List of lesson IDs solved
  dailyGoal: number; // minutes per day
  reminderTime: string; // e.g. "19:30"
  reminderEnabled: boolean;
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  explanation?: string;
}

export interface LessonExample {
  title: string;
  explanation: string;
  code: string;
  output?: string;
}

export interface InteractiveChallenge {
  prompt: string;
  initialCode: string;
  expectedKeywords?: string[];
  hint: string;
}

export interface MultipleChoiceQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonTheory {
  summary: string;
  keyPoints: string[];
  conceptIllustration: {
    type: 'flow' | 'syntax' | 'memory' | 'comparison' | 'variables' | 'branching' | 'loops' | 'strings' | string;
    title: string;
    description: string;
    visualData: any;
  };
  examples: LessonExample[];
  interactiveChallenge?: InteractiveChallenge;
  multipleChoice?: MultipleChoiceQuiz;
}

export interface LessonPractice {
  sampleSolution?: string;
  id?: string;
  title: string;
  difficulty: 'Cơ bản' | 'Trung bình' | 'Nâng cao';
  problemStatement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  sampleCases: {
    input: string;
    output: string;
    explanation: string;
  }[];
  starterCode: string;
  testCases: TestCase[];
  hints: string[];
  solutionExplanation?: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  moduleTitle: string;
  order: number;
  title: string;
  description: string;
  durationMin: number;
  xpReward: number;
  theory: LessonTheory;
  practice: LessonPractice;
  practices?: LessonPractice[];
}

export interface Module {
  id: string;
  title: string;
  description: string;
  iconName: string;
  order: number;
  color: string;
  lessons: Lesson[];
}

export interface TestResultDetail {
  testId: string;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  isHidden: boolean;
  errorMessage?: string;
  executionTimeMs: number;
}

export interface SubmissionResult {
  id?: string;
  code?: string;
  practiceKey?: string;
  lessonId: string;
  passed: boolean;
  score: number; // 0 to 100
  totalTests: number;
  passedTests: number;
  runtimeMs: number;
  testResults: TestResultDetail[];
  timestamp: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'starter' | 'streak' | 'mastery' | 'accuracy' | 'social' | 'algorithm';
  unlockedAt?: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  fullName: string;
  username: string;
  avatar: string;
  grade: string;
  totalXp: number;
  weeklyXp: number;
  streakDays: number;
  badgesCount: number;
  solvedCount: number;
  isCurrentUser?: boolean;
}

export interface GroupMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRole: UserRole;
  timestamp: string;
  content: string;
  codeSnippet?: string;
  likes: number;
  isLiked?: boolean;
}

export interface StudyGroup {
  id: string;
  name: string;
  description: string;
  category: string;
  memberCount: number;
  isJoined: boolean;
  teacherName: string;
  avatar: string;
  pinnedPost?: {
    title: string;
    content: string;
    author: string;
    date: string;
  };
  messages: GroupMessage[];
}

export interface PersonalNote {
  id: string;
  lessonId?: string;
  lessonTitle?: string;
  title: string;
  content: string;
  codeSnippet?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'streak' | 'badge' | 'reminder' | 'contest' | 'group' | 'system';
  timestamp: string;
  read: boolean;
  linkTab?: string;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export type AlgorithmLevel = 'primary' | 'secondary';

export interface AlgorithmProblem {
  id: string;
  title: string;
  level: AlgorithmLevel;
  gradeGroup: string; // e.g. "Tiểu học (Khối 3-5)" | "THCS (Khối 6-9)"
  topic: string;
  difficulty: 'Dễ' | 'Trung bình' | 'Khó' | 'HSG';
  tags: string[];
  points: number; // XP thưởng
  timeLimit: string;
  memoryLimit: string;
  source?: string;
  problemStatement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  sampleCases: {
    input: string;
    output: string;
    explanation: string;
  }[];
  starterCode: string;
  hints: string[];
  solutionExplanation?: string;
  sampleSolution?: string; // bài mẫu (code Python đã kiểm thử đạt toàn bộ test)
  testCases: TestCase[];
}

export interface AlgorithmSubmission {
  id: string;
  problemId: string;
  problemTitle: string;
  level: AlgorithmLevel;
  code: string;
  score: number; // 0 - 100
  passed: boolean;
  passedTests: number;
  totalTests: number;
  runtimeMs: number;
  testResults: TestResultDetail[];
  timestamp: string;
  userId?: string; // chỉ dùng cho bản lưu cục bộ (không có Supabase) để thống kê theo học sinh
}

export interface AlgorithmLeaderboardEntry {
  rank: number;
  userId: string;
  fullName: string;
  username: string;
  avatar: string;
  grade: string;
  level: 'primary' | 'secondary' | 'all';
  totalScore: number;
  solvedCount: number;
  primarySolved: number;
  secondarySolved: number;
  accuracy: number;
  isCurrentUser?: boolean;
}

/** Phạm vi đặt lại tiến độ học tập của học sinh (dùng cho admin / giáo viên). */
export interface ResetScope {
  mode: 'all' | 'topics';      // all: đưa điểm về 0, xóa mọi tiến độ; topics: chỉ các bài đã chọn
  lessonIds: string[];         // các bài học (mode = topics)
  problemIds: string[];        // các bài luyện thuật toán (mode = topics)
  clearCode: boolean;          // xóa cả code đã lưu của các bài được đặt lại
  notify: boolean;             // gửi thông báo cho học sinh
}

/** Độ dài tối đa (ký tự) của nội dung tin nhắn và của đoạn code đính kèm trong học nhóm. */
export const GROUP_MESSAGE_MAX_LENGTH = 1000;

export type ChatRoomKind = "class" | "dm";

export interface DirectChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderRole: UserRole;
  content: string;
  codeSnippet?: string;
  pinned?: boolean;
  timestamp: string;
}

export interface ChatRoomSummary {
  roomId: string;
  kind: ChatRoomKind;
  title: string;
  subtitle?: string;
  grade?: string;
  peerUser?: User;
  lastMessage?: DirectChatMessage;
  messageCount: number;
  unreadCount: number;
}

export interface QualityExam {
  id: string;
  title: string;
  description: string;
  durationMinutes: number; // thường 60 - 90 phút
  problemIds: string[]; // 4 - 5 bài từ ngân hàng Đề thi Bảng A
  selectionMode: "random" | "manual";
  status: "open" | "closed";
  createdBy: string;
  createdByName: string;
  createdAt: string;
  seriesId?: string;
  roundNumber?: number;
  phaseLabel?: string;
}

export interface QualityExamAggregateRow {
  userId: string;
  fullName: string;
  username: string;
  avatar: string;
  grade: string;
  completedRounds: number;
  totalRounds: number;
  totalAggregateScore: number; // Tổng điểm các đợt đã hoàn thành (tối đa totalRounds * 100)
  avgScore: number; // Điểm trung bình các đợt đã hoàn thành (0 - 100)
  totalSolved: number;
  totalProblemsAttempted: number;
  totalElapsedSeconds: number;
  roundScores: Record<string, { score: number; solvedCount: number; totalProblems: number }>;
  rank: number;
  tier: QualityCapabilityTier;
}

export interface QualityExamProblemResult {
  problemId: string;
  code: string;
  score: number; // 0 - 100
  passedTests: number;
  totalTests: number;
  passed: boolean;
  runtimeMs: number;
}

export interface QualityExamSubmission {
  id: string;
  examId: string;
  userId: string;
  fullName: string;
  username: string;
  avatar: string;
  grade: string;
  startedAt: string;
  submittedAt: string;
  elapsedSeconds: number;
  totalScore: number; // 0 - 100 (trung bình điểm các bài)
  solvedCount: number;
  totalProblems: number;
  results: Record<string, QualityExamProblemResult>;
}

export interface QualityCapabilityTier {
  label: "Xuất sắc" | "Giỏi" | "Khá" | "Trung bình" | "Cần cố gắng";
  badgeClass: string;
  summary: string;
}

export interface QualityExamRankingRow extends QualityExamSubmission {
  rank: number;
  tier: QualityCapabilityTier;
}
