import { subscribeClassroomChanges, ClassroomConnection } from "./classroomRealtime";
import { assertChatAllowed } from "../utils/chatRateLimit";
import { User, StudyGroup, PersonalNote, NotificationItem, SubmissionResult, GroupMessage, AlgorithmProblem, AlgorithmSubmission, AlgorithmLeaderboardEntry, ResetScope } from "../types";
import { lessonCodeKeys } from "../utils/progressReset";
import { PracticeEvent, parseActivityTime } from "../utils/practiceStats";
import { INITIAL_STUDY_GROUPS, ALGORITHM_PROBLEMS } from "../data/curriculum";
import { SupabaseService } from "./supabaseService";
import {
  chargeSampleSolution,
  DailySampleUsage,
  getSampleSolutionDateKey,
  parseDailySampleUsage,
  SampleSolutionQuotaStore,
  serializeDailySampleUsage,
} from "../utils/sampleSolution";

// Chỉ 2 tài khoản hệ thống được phép tồn tại cục bộ ngoài Supabase
const CORE_ACCOUNT_IDENTIFIERS = ["admin", "admin@pyedu.edu.vn", "khanh_it", "khanhdsp@gmail.com"];

// Initial seed users for offline / static fallback
const INITIAL_FALLBACK_USERS: User[] = [
  {
    id: "usr-admin",
    username: "admin",
    email: "admin@pyedu.edu.vn",
    password: "admin@password",
    fullName: "Quản trị viên Hệ thống (Admin)",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=AdminPyEdu",
    grade: "Ban Quản trị PyEdu",
    school: "Hệ thống Đào tạo Lập trình PyEdu",
    role: "admin",
    totalXp: 9999,
    weeklyXp: 1250,
    streakDays: 60,
    lastActiveDate: new Date().toISOString().split("T")[0],
    completedLessons: ["lesson-1-1", "lesson-1-2", "lesson-1-3", "lesson-2-1", "lesson-2-2", "lesson-3-1", "lesson-3-2", "lesson-4-1", "lesson-5-1", "lesson-6-1"],
    badges: ["first_step", "streak_3", "streak_7", "streak_30", "perfect_score", "loop_master", "algo_wizard"],
    dailyGoal: 60,
    reminderTime: "08:00",
    reminderEnabled: true
  },
  {
    id: "student-khanh",
    username: "khanh_it",
    email: "khanhdsp@gmail.com",
    password: "123456",
    fullName: "Đặng Song Phúc Khánh",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=KhanhIT",
    grade: "Lớp 10A1",
    school: "THPT Chuyên Tin",
    role: "student",
    totalXp: 1450,
    weeklyXp: 420,
    streakDays: 5,
    lastActiveDate: new Date().toISOString().split("T")[0],
    completedLessons: ["lesson-1-1", "lesson-1-2", "lesson-1-3", "lesson-2-1"],
    badges: ["first_step", "streak_3", "perfect_score"],
    dailyGoal: 25,
    reminderTime: "19:30",
    reminderEnabled: true
  }
];

// Helper to safely parse JSON or return null
async function safeFetchJson<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// Local persistent storage manager
export class LocalDataManager {
  private static STORAGE_KEY_USERS = "pyedu_offline_users";
  private static STORAGE_KEY_CODES = "pyedu_offline_codes";
  private static STORAGE_KEY_SUBS = "pyedu_offline_subs";
  private static STORAGE_KEY_ALGO_SUBS = "pyedu_algo_submissions";
  private static STORAGE_KEY_NOTES = "pyedu_offline_notes";
  private static STORAGE_KEY_GROUPS = "pyedu_offline_groups";
  private static STORAGE_KEY_NOTIFS = "pyedu_offline_notifs";
  private static STORAGE_KEY_REQUIRE_APPROVAL = "pyedu_require_approval";
  private static STORAGE_KEY_DELETED_USERS = "pyedu_deleted_users";
  private static STORAGE_KEY_SAMPLE_VIEWS = "pyedu_sample_views";

  public static getSampleSolutionDailyUsage(userId: string, dateKey = getSampleSolutionDateKey()): { usage: DailySampleUsage; raw: string | null } {
    try {
      const raw = localStorage.getItem(`${this.STORAGE_KEY_SAMPLE_VIEWS}_${userId}`);
      return { usage: parseDailySampleUsage(raw, dateKey), raw };
    } catch {
      return { usage: { date: dateKey, count: 0 }, raw: null };
    }
  }

  public static saveSampleSolutionDailyUsage(userId: string, usage: DailySampleUsage): void {
    try {
      localStorage.setItem(`${this.STORAGE_KEY_SAMPLE_VIEWS}_${userId}`, serializeDailySampleUsage(usage));
    } catch {}
  }

  private static readonly LEGACY_DELETED_TOKENS = new Set([
    "hahaha",
    "hahahahahaha",
    "@hahahahahaha",
    "test-user-temp-999",
    "usr-test-delete-123",
  ]);

  public static getDeletedIdentifiers(): Set<string> {
    let stored: string[] = [];
    try {
      const data = localStorage.getItem(this.STORAGE_KEY_DELETED_USERS);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) stored = parsed;
      }
    } catch {}
    const set = new Set<string>(LocalDataManager.LEGACY_DELETED_TOKENS);
    stored.forEach(s => {
      if (s && typeof s === "string") {
        const clean = s.toLowerCase().trim();
        if (clean) set.add(clean);
      }
    });
    return set;
  }

  public static isUserDeleted(id?: string, username?: string, email?: string, fullName?: string): boolean {
    const deletedSet = this.getDeletedIdentifiers();
    if (id && typeof id === "string") {
      const cleanId = id.toLowerCase().trim();
      if (cleanId && (deletedSet.has(cleanId) || cleanId.startsWith("deleted_"))) {
        return true;
      }
    }
    // Only check explicit deletion/legacy-spam markers on username/email/fullName so active or
    // re-registered students with the same display name or email are never hidden.
    for (const c of [username, email, fullName]) {
      if (!c || typeof c !== "string") continue;
      const clean = c.toLowerCase().trim();
      const normalized = clean.startsWith("@") ? clean.substring(1) : clean;
      if (LocalDataManager.LEGACY_DELETED_TOKENS.has(clean) || LocalDataManager.LEGACY_DELETED_TOKENS.has(normalized)) return true;
      if (clean.startsWith("deleted_")) return true;
      if (clean === "[tài khoản đã xóa]" || clean === "[đã xóa]") return true;
    }
    return false;
  }

  public static recordDeletedIdentifier(...identifiers: (string | undefined)[]) {
    try {
      const current = this.getDeletedIdentifiers();
      identifiers.forEach(id => {
        if (id && typeof id === "string") {
          const clean = id.toLowerCase().trim();
          current.add(clean);
          if (clean.startsWith("@")) {
            current.add(clean.substring(1));
          }
        }
      });
      localStorage.setItem(this.STORAGE_KEY_DELETED_USERS, JSON.stringify(Array.from(current)));
    } catch {}
  }

  public static getRequireApprovalSetting(): boolean {
    try {
      const val = localStorage.getItem(this.STORAGE_KEY_REQUIRE_APPROVAL);
      if (val !== null) return val === "true";
    } catch {}
    return true; // Mặc định BẬT chế độ kiểm duyệt tài khoản đăng ký
  }

  public static setRequireApprovalSetting(enabled: boolean) {
    try {
      localStorage.setItem(this.STORAGE_KEY_REQUIRE_APPROVAL, String(enabled));
    } catch {}
  }

  public static getUsers(): User[] {
    let users: User[] = [];
    try {
      const data = localStorage.getItem(this.STORAGE_KEY_USERS);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          users = parsed;
        }
      }
    } catch {}

    const deletedSet = this.getDeletedIdentifiers();

    if (users.length === 0) {
      users = [...INITIAL_FALLBACK_USERS];
    } else {
      // Ensure all users have valid status
      users = users.map(u => ({
        ...u,
        status: u.status || 'active'
      }));

      // Self-heal: ensure default system accounts exist
      // 1. Admin account
      const adminIdx = users.findIndex(u => u.username?.toLowerCase() === "admin" || u.email?.toLowerCase() === "admin@pyedu.edu.vn");
      const defaultAdmin = INITIAL_FALLBACK_USERS.find(u => u.username === "admin")!;
      if (adminIdx === -1) {
        users.unshift(defaultAdmin);
      } else {
        users[adminIdx] = {
          ...defaultAdmin,
          ...users[adminIdx],
          role: "admin",
          status: "active",
          password: users[adminIdx].password || "admin@password"
        };
      }

      // 2. Khanh student account
      const khanhIdx = users.findIndex(u => u.username?.toLowerCase() === "khanh_it" || u.username?.toLowerCase() === "khanh_tin10");
      const defaultKhanh = INITIAL_FALLBACK_USERS.find(u => u.username === "khanh_it")!;
      if (khanhIdx === -1) {
        users.push(defaultKhanh);
      } else {
        users[khanhIdx] = {
          ...defaultKhanh,
          ...users[khanhIdx],
          status: users[khanhIdx].status || "active",
          password: users[khanhIdx].password || "123456"
        };
      }
    }

    // Filter out deleted accounts definitively
    users = users.filter(u => 
      u.role !== 'deleted' &&
      u.fullName !== '[Tài khoản đã xóa]' &&
      u.fullName !== '[Đã xóa]' &&
      !this.isUserDeleted(u.id, u.username, u.email, u.fullName)
    );

    this.saveUsers(users);
    return users;
  }

  public static saveUsers(users: User[]) {
    try {
      const cleanUsers = users.filter(u => 
        u.role !== 'deleted' &&
        u.fullName !== '[Tài khoản đã xóa]' &&
        u.fullName !== '[Đã xóa]' &&
        !this.isUserDeleted(u.id, u.username, u.email, u.fullName)
      );
      localStorage.setItem(this.STORAGE_KEY_USERS, JSON.stringify(cleanUsers));
    } catch {}
  }

  public static getUserById(id: string): User | null {
    const users = this.getUsers();
    return users.find(u => u.id === id || u.username?.toLowerCase() === id.toLowerCase()) || null;
  }

  public static updateUser(id: string, updates: Partial<User>): User | null {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === id || u.username?.toLowerCase() === id.toLowerCase());
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...updates };
    this.saveUsers(users);
    return users[idx];
  }

  public static deleteUser(id: string, username?: string, email?: string, fullName?: string): boolean {
    const candidates = [id, username, email, fullName].filter(Boolean) as string[];
    const users = this.getUsers();
    const targets = users.filter(u => 
      (id && (u.id === id || u.username?.toLowerCase() === id.toLowerCase() || (u.email && u.email.toLowerCase() === id.toLowerCase()))) ||
      (username && (u.username?.toLowerCase() === username.toLowerCase() || u.id === username)) ||
      (email && u.email && u.email.toLowerCase() === email.toLowerCase()) ||
      (fullName && u.fullName && u.fullName.toLowerCase() === fullName.toLowerCase()) ||
      this.isUserDeleted(u.id, u.username, u.email, u.fullName)
    );

    // Only persist unique user IDs so deleting a duplicate or old account never hides another
    // student who has the same name, username, or email.
    this.recordDeletedIdentifier(id, ...targets.map(t => t.id));

    const filtered = users.filter(u => {
      if (this.isUserDeleted(u.id, u.username, u.email, u.fullName)) return false;
      if (id && (u.id === id || u.username?.toLowerCase() === id.toLowerCase() || (u.email && u.email.toLowerCase() === id.toLowerCase()))) return false;
      if (username && (u.username?.toLowerCase() === username.toLowerCase() || u.id === username)) return false;
      if (email && u.email && u.email.toLowerCase() === email.toLowerCase()) return false;
      if (fullName && u.fullName && u.fullName.toLowerCase() === fullName.toLowerCase()) return false;
      if (targets.some(t => t.id === u.id || (t.username && u.username && t.username.toLowerCase() === u.username.toLowerCase()))) return false;
      return true;
    });

    this.saveUsers(filtered);

    // Clean up user-related storage for all identifiers
    const allIdsAndNames = new Set<string>();
    candidates.forEach(c => allIdsAndNames.add(c));
    targets.forEach(t => {
      if (t.id) allIdsAndNames.add(t.id);
      if (t.username) allIdsAndNames.add(t.username);
    });

    allIdsAndNames.forEach(ident => {
      try {
        localStorage.removeItem(`${this.STORAGE_KEY_CODES}_${ident}`);
        localStorage.removeItem(`${this.STORAGE_KEY_SUBS}_${ident}`);
        localStorage.removeItem(`${this.STORAGE_KEY_NOTES}_${ident}`);
        localStorage.removeItem(`${this.STORAGE_KEY_NOTIFS}_${ident}`);
      } catch {}
    });

    // If active user was deleted, clear it from localStorage
    try {
      const cur = localStorage.getItem("pyedu_current_user");
      if (cur) {
        const u = JSON.parse(cur);
        if (
          allIdsAndNames.has(u.id) ||
          allIdsAndNames.has(u.username) ||
          this.isUserDeleted(u.id, u.username, u.email, u.fullName)
        ) {
          localStorage.removeItem("pyedu_current_user");
        }
      }
    } catch {}

    return true;
  }

  public static approveUser(userId: string): User | null {
    const user = this.getUserById(userId);
    if (!user) return null;
    return this.updateUser(userId, {
      status: "active",
      approvedAt: new Date().toISOString().split("T")[0]
    });
  }

  public static blockUser(userId: string, reason?: string): User | null {
    const user = this.getUserById(userId);
    if (!user || user.role === 'admin') return null;
    return this.updateUser(userId, {
      status: "blocked",
      banReason: reason?.trim() || "Vi phạm quy chế sử dụng hệ thống PyEdu",
      bannedAt: new Date().toISOString().split("T")[0]
    });
  }

  public static unblockUser(userId: string): User | null {
    const user = this.getUserById(userId);
    if (!user) return null;
    return this.updateUser(userId, {
      status: "active",
      banReason: undefined,
      bannedAt: undefined
    });
  }

  public static batchApproveUsers(userIds: string[]): boolean {
    const users = this.getUsers();
    let changed = false;
    const now = new Date().toISOString().split("T")[0];
    users.forEach(u => {
      if (userIds.includes(u.id) && u.status === 'pending') {
        u.status = 'active';
        u.approvedAt = now;
        changed = true;
      }
    });
    if (changed) this.saveUsers(users);
    return changed;
  }

  public static batchBlockUsers(userIds: string[], reason?: string): boolean {
    const users = this.getUsers();
    let changed = false;
    const now = new Date().toISOString().split("T")[0];
    users.forEach(u => {
      if (userIds.includes(u.id) && u.role !== 'admin') {
        u.status = 'blocked';
        u.banReason = reason?.trim() || "Bị khóa theo danh sách vi phạm của Quản trị viên";
        u.bannedAt = now;
        changed = true;
      }
    });
    if (changed) this.saveUsers(users);
    return changed;
  }

  public static resetUserProgress(id: string): User | null {
    const user = this.getUserById(id);
    try {
      localStorage.removeItem(`${this.STORAGE_KEY_CODES}_${id}`);
      localStorage.removeItem(`${this.STORAGE_KEY_SUBS}_${id}`);
      localStorage.removeItem(`pyedu_passed_practices_${id}`);
      localStorage.removeItem(`${this.STORAGE_KEY_ALGO_SUBS}_${id}`);
      localStorage.removeItem(`${this.STORAGE_KEY_SAMPLE_VIEWS}_${id}`);
    } catch {}
    if (!user) return null;
    const updated = this.updateUser(id, {
      completedLessons: [],
      totalXp: user.role === 'admin' ? 9999 : 0,
      weeklyXp: 0,
      streakDays: 1,
      badges: user.role === 'admin' ? ["first_step"] : []
    });
    return updated;
  }

  /** Đặt lại tiến độ theo phạm vi (toàn bộ hoặc một số bài); `patch` là điểm XP mới. */
  public static resetProgress(userId: string, scope: ResetScope, patch: { totalXp: number; weeklyXp: number }): User | null {
    if (scope.mode === "all") {
      return this.resetUserProgress(userId);
    }
    const user = this.getUserById(userId);
    if (!user) return null;
    const lessonSet = new Set(scope.lessonIds);
    const updated = this.updateUser(userId, {
      completedLessons: (user.completedLessons || []).filter(id => !lessonSet.has(id)),
      totalXp: patch.totalXp,
      weeklyXp: patch.weeklyXp,
    });
    try {
      // Bài nộp của các bài học được đặt lại
      const subs = this.getSubmissions(userId).filter(s => !lessonSet.has(s.lessonId));
      localStorage.setItem(`${this.STORAGE_KEY_SUBS}_${userId}`, JSON.stringify(subs));
      // Code đã lưu (tùy chọn)
      if (scope.clearCode) {
        const keys = new Set(lessonCodeKeys(scope.lessonIds));
        const codes = this.getCodes(userId);
        Object.keys(codes).forEach(k => { if (keys.has(k)) delete codes[k]; });
        localStorage.setItem(`${this.STORAGE_KEY_CODES}_${userId}`, JSON.stringify(codes));
      }
      // Các bài tập (khởi động / luyện tập) đã vượt qua trên thiết bị này
      const raw = localStorage.getItem(`pyedu_passed_practices_${userId}`);
      if (raw) {
        const passed: string[] = JSON.parse(raw);
        const keep = passed.filter(k => !scope.lessonIds.some(id => k === id || k.startsWith(`${id}_p`)));
        localStorage.setItem(`pyedu_passed_practices_${userId}`, JSON.stringify(keep));
      }
    } catch {}
    return updated;
  }

  /** Lượt nộp bài của mọi học sinh trên trình duyệt này (khi không có Supabase). */
  public static getPracticeEvents(sinceMs: number): PracticeEvent[] {
    const events: PracticeEvent[] = [];
    this.getUsers().forEach(u => {
      this.getSubmissions(u.id).forEach(s => {
        const ts = parseActivityTime(s.timestamp);
        if (Number.isNaN(ts) || ts < sinceMs) return;
        events.push({
          userId: u.id, kind: "lesson", itemId: s.practiceKey || s.lessonId, score: s.score || 0, ts,
          ok: Boolean(s.passed) || (s.totalTests > 0 && s.passedTests === s.totalTests),
        });
      });
    });
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY_ALGO_SUBS);
      const all: AlgorithmSubmission[] = raw ? JSON.parse(raw) : [];
      all.forEach(s => {
        const ts = parseActivityTime(s.timestamp);
        if (!s.userId || Number.isNaN(ts) || ts < sinceMs) return;
        events.push({
          userId: s.userId, kind: "algo", itemId: s.problemId, title: s.problemTitle, score: s.score || 0, ts,
          ok: Boolean(s.passed) || (s.totalTests > 0 && s.passedTests === s.totalTests),
        });
      });
    } catch {}
    return events;
  }

  public static batchAddXp(userIds: string[], xpAmount: number) {
    const users = this.getUsers();
    users.forEach(u => {
      if (userIds.includes(u.id)) {
        u.totalXp += xpAmount;
        u.weeklyXp += xpAmount;
      }
    });
    this.saveUsers(users);
  }

  public static getCodes(userId: string): Record<string, string> {
    try {
      const raw = localStorage.getItem(`${this.STORAGE_KEY_CODES}_${userId}`);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  public static saveCode(userId: string, lessonId: string, code: string) {
    try {
      const codes = this.getCodes(userId);
      codes[lessonId] = code;
      localStorage.setItem(`${this.STORAGE_KEY_CODES}_${userId}`, JSON.stringify(codes));
    } catch {}
  }

  public static getSubmissions(userId: string): SubmissionResult[] {
    try {
      const raw = localStorage.getItem(`${this.STORAGE_KEY_SUBS}_${userId}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public static recordSubmission(userId: string, sub: SubmissionResult & { xpEarned?: number; completesLesson?: boolean }): User | null {
    try {
      const subs = this.getSubmissions(userId);
      subs.unshift(sub);
      localStorage.setItem(`${this.STORAGE_KEY_SUBS}_${userId}`, JSON.stringify(subs));

      // Update user completion & XP
      const user = this.getUserById(userId);
      if (!user) return null;

      const completedLessons = [...user.completedLessons];
      let newXp = user.totalXp;
      let newWeeklyXp = user.weeklyXp;

      if ((sub.completesLesson ?? sub.passed) && !completedLessons.includes(sub.lessonId)) {
        completedLessons.push(sub.lessonId);
        newXp += (sub.xpEarned || 50);
        newWeeklyXp += (sub.xpEarned || 50);
      }

      // Check badges
      const userBadges = [...user.badges];
      if (sub.passed && !userBadges.includes("first_step")) {
        userBadges.push("first_step");
      }
      if (sub.score === 100 && !userBadges.includes("perfect_score")) {
        userBadges.push("perfect_score");
      }

      return this.updateUser(userId, {
        completedLessons,
        totalXp: newXp,
        weeklyXp: newWeeklyXp,
        badges: userBadges
      });
    } catch {
      return null;
    }
  }

  public static getAlgorithmSubmissions(userId: string): AlgorithmSubmission[] {
    try {
      const scopedRaw = localStorage.getItem(`${this.STORAGE_KEY_ALGO_SUBS}_${userId}`);
      if (scopedRaw) {
        const parsed: AlgorithmSubmission[] = JSON.parse(scopedRaw);
        return Array.isArray(parsed) ? parsed : [];
      }
      const raw = localStorage.getItem(this.STORAGE_KEY_ALGO_SUBS);
      if (!raw) return [];
      const all: AlgorithmSubmission[] = JSON.parse(raw);
      return Array.isArray(all) ? all.filter(s => !s.userId || s.userId === userId) : [];
    } catch {
      return [];
    }
  }

  /** Chỉ dùng khi chạy không có Supabase: bộ nhớ trình duyệt lưu bài nộp thuật toán. */
  public static removeAlgorithmSubmissions(problemIds: string[], userId?: string) {
    try {
      const set = new Set(problemIds);
      const keys = userId
        ? [`${this.STORAGE_KEY_ALGO_SUBS}_${userId}`, this.STORAGE_KEY_ALGO_SUBS]
        : [this.STORAGE_KEY_ALGO_SUBS];
      for (const key of keys) {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const all: AlgorithmSubmission[] = JSON.parse(raw);
        localStorage.setItem(
          key,
          JSON.stringify(all.filter(s => (userId && s.userId && s.userId !== userId) || !set.has(s.problemId)))
        );
      }
    } catch {}
  }

  public static saveAlgorithmSubmission(sub: AlgorithmSubmission) {
    try {
      const key = sub.userId ? `${this.STORAGE_KEY_ALGO_SUBS}_${sub.userId}` : this.STORAGE_KEY_ALGO_SUBS;
      const raw = localStorage.getItem(key);
      const all: AlgorithmSubmission[] = raw ? JSON.parse(raw) : [];
      const idx = all.findIndex(s => s.id === sub.id || (s.problemId === sub.problemId && s.score <= sub.score));
      if (idx >= 0) {
        all[idx] = sub;
      } else {
        all.unshift(sub);
      }
      localStorage.setItem(key, JSON.stringify(all));
    } catch {}
  }

  public static getNotes(userId: string): PersonalNote[] {
    try {
      const raw = localStorage.getItem(`${this.STORAGE_KEY_NOTES}_${userId}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public static saveNotes(userId: string, notes: PersonalNote[]) {
    try {
      localStorage.setItem(`${this.STORAGE_KEY_NOTES}_${userId}`, JSON.stringify(notes));
    } catch {}
  }

  public static getGroups(userId?: string): StudyGroup[] {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY_GROUPS);
      if (raw) {
        const groups = JSON.parse(raw);
        if (Array.isArray(groups) && groups.length > 0) return groups as StudyGroup[];
      }
    } catch {}
    const defaultGroups = INITIAL_STUDY_GROUPS as StudyGroup[];
    this.saveGroups(defaultGroups);
    return defaultGroups;
  }

  public static saveGroups(groups: StudyGroup[]) {
    try {
      localStorage.setItem(this.STORAGE_KEY_GROUPS, JSON.stringify(groups));
    } catch {}
  }

  public static getNotifications(userId: string): NotificationItem[] {
    try {
      const raw = localStorage.getItem(`${this.STORAGE_KEY_NOTIFS}_${userId}`);
      return raw ? JSON.parse(raw) : [
        {
          id: "notif-welcome",
          title: "Chào mừng bạn đến với PyEdu!",
          message: "Chúc bạn có những giờ học lập trình Python thật vui và bổ ích cùng thầy và các bạn!",
          timestamp: "Vừa xong",
          read: false,
          type: "system"
        }
      ];
    } catch {
      return [];
    }
  }

  public static saveNotifications(userId: string, notifs: NotificationItem[]) {
    try {
      localStorage.setItem(`${this.STORAGE_KEY_NOTIFS}_${userId}`, JSON.stringify(notifs));
    } catch {}
  }
}

// API Service with 100% Direct Supabase Connection
export const ApiService = {
  isServerStorageEnabled() { return SupabaseService.isAvailable(); },
  subscribeClassroomChanges(onChange: () => void, onStatus: (status: ClassroomConnection) => void) {
    return subscribeClassroomChanges(onChange, onStatus);
  },

  async getSampleSolutionDailyUsage(userId: string): Promise<DailySampleUsage> {
    if (SupabaseService.isAvailable()) {
      const usage = await SupabaseService.getSampleSolutionDailyUsage(userId);
      LocalDataManager.saveSampleSolutionDailyUsage(userId, usage);
      return usage;
    }
    return LocalDataManager.getSampleSolutionDailyUsage(userId).usage;
  },

  async chargeSampleSolution(userId: string, reward: number) {
    const localQuotaStore: SampleSolutionQuotaStore = {
      readUsage: async (dateKey: string) => LocalDataManager.getSampleSolutionDailyUsage(userId, dateKey),
      writeUsageIfUnchanged: async (prevRaw: string | null, nextUsage: DailySampleUsage) => {
        const current = LocalDataManager.getSampleSolutionDailyUsage(userId, nextUsage.date);
        if (current.raw !== prevRaw) return false;
        LocalDataManager.saveSampleSolutionDailyUsage(userId, nextUsage);
        return true;
      },
    };

    const result = SupabaseService.isAvailable()
      ? await SupabaseService.chargeSampleSolution(userId, reward)
      : await chargeSampleSolution(
          reward,
          async () => LocalDataManager.getUserById(userId),
          async (before, after) => {
            const latest = LocalDataManager.getUserById(userId);
            if (!latest || latest.role !== before.role || latest.status !== before.status || latest.totalXp !== before.totalXp || latest.weeklyXp !== before.weeklyXp) return false;
            LocalDataManager.updateUser(userId, after);
            const saved = LocalDataManager.getUserById(userId);
            if (!saved || saved.totalXp !== after.totalXp || saved.weeklyXp !== after.weeklyXp) throw new Error("Không lưu được điểm. Chưa mở bài mẫu.");
            return true;
          },
          localQuotaStore,
        );
    // Cache only after the durable update succeeds. A cache failure must not
    // turn a completed payment into a second charge on retry.
    try { LocalDataManager.updateUser(userId, result.user); } catch {}
    try { LocalDataManager.saveSampleSolutionDailyUsage(userId, result.dailyUsage); } catch {}
    return result;
  },

  async fetchUsers(): Promise<User[]> {
    const deletedSet = LocalDataManager.getDeletedIdentifiers();

    if (SupabaseService.isAvailable()) {
      try {
        const supabaseUsers = await SupabaseService.getAllUsers();
        if (supabaseUsers && supabaseUsers.length > 0) {
          const cleanUsers = supabaseUsers.filter(u => 
            u.role !== 'deleted' && 
            u.fullName !== '[Tài khoản đã xóa]' &&
            u.fullName !== '[Đã xóa]' &&
            !LocalDataManager.isUserDeleted(u.id, u.username, u.email, u.fullName)
          );
          LocalDataManager.saveUsers(cleanUsers);
          return cleanUsers;
        }
      } catch (err) {
        console.warn("Supabase fetchUsers notice:", err);
      }
    }

    // Fallback to SQLite backend if available
    try {
      const res = await fetch("/api/auth/users");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.users) && data.users.length > 0) {
          const cleanApiUsers = data.users.filter((u: User) => 
            u.role !== 'deleted' &&
            u.fullName !== '[Tài khoản đã xóa]' &&
            u.fullName !== '[Đã xóa]' &&
            !LocalDataManager.isUserDeleted(u.id, u.username, u.email, u.fullName)
          );
          if (cleanApiUsers.length > 0) {
            LocalDataManager.saveUsers(cleanApiUsers);
            return cleanApiUsers;
          }
        }
      }
    } catch {}

    return LocalDataManager.getUsers();
  },

  async fetchGroups(userId?: string): Promise<StudyGroup[]> {
    if (SupabaseService.isAvailable() && userId) {
      try {
        const supabaseGroups = await SupabaseService.getStudyGroups(userId);
        if (supabaseGroups && supabaseGroups.length > 0) {
          LocalDataManager.saveGroups(supabaseGroups);
          return supabaseGroups;
        }
      } catch (err) {
        console.warn("Supabase fetchGroups notice:", err);
      }
    }
    return LocalDataManager.getGroups(userId);
  },

  async login(usernameOrEmail: string, password?: string, skipPassword = false): Promise<User | null> {
    const rawQuery = (usernameOrEmail || "").trim();
    const query = rawQuery.toLowerCase();
    const pwd = (password || "").trim();

    // 1. Direct Supabase Cloud Authentication & User retrieval
    let supabaseAnswered = false;
    if (SupabaseService.isAvailable()) {
      try {
        const suUser = await SupabaseService.getUserByCredentials(rawQuery, pwd || undefined, skipPassword);
        supabaseAnswered = true;
        if (suUser) {
          if (suUser.status === 'blocked') {
            const err: any = new Error(`Tài khoản @${suUser.username} đã bị KHÓA bởi Quản trị viên!\nLý do: ${suUser.banReason || 'Vi phạm quy định sử dụng hệ thống'}`);
            err.code = 'USER_BLOCKED';
            throw err;
          }

          if (suUser.status === 'pending') {
            const err: any = new Error(`Tài khoản @${suUser.username} đang CHỜ DUYỆT từ Quản trị viên. Vui lòng liên hệ ban quản trị để kích hoạt tài khoản!`);
            err.code = 'USER_PENDING';
            throw err;
          }

          LocalDataManager.updateUser(suUser.id, suUser);
          return suUser;
        }
      } catch (err: any) {
        if (['USER_BLOCKED', 'USER_PENDING', 'INVALID_PASSWORD', 'SUPABASE_ERROR'].includes(err.code)) {
          throw err;
        }
        console.warn("Supabase login notice:", err);
      }
    }

    // Supabase là nguồn dữ liệu chính: chỉ 2 tài khoản hệ thống được dùng bản sao cục bộ
    // khi Supabase không có tài khoản đó. Mọi tài khoản khác phải tồn tại trên Supabase.
    if (supabaseAnswered && !CORE_ACCOUNT_IDENTIFIERS.includes(query)) {
      return null;
    }

    // 2. Direct Fallback: search in local state cache
    const users = LocalDataManager.getUsers();
    const matched = users.find(u => 
      u.username?.toLowerCase() === query || 
      u.email?.toLowerCase() === query
    );
    
    if (matched) {
      if (query === "admin" || matched.role === "admin") {
        if (pwd && pwd !== "admin@password" && matched.password && matched.password !== pwd) {
          return null;
        }
        return matched;
      } else if (pwd && matched.password && matched.password !== pwd) {
        return null;
      }

      // Kiểm tra trạng thái tài khoản
      if (matched.status === 'blocked') {
        const err: any = new Error(`Tài khoản @${matched.username} đã bị KHÓA bởi Quản trị viên!\nLý do: ${matched.banReason || 'Vi phạm quy định sử dụng hệ thống'}`);
        err.code = 'USER_BLOCKED';
        throw err;
      }

      if (matched.status === 'pending') {
        const err: any = new Error(`Tài khoản @${matched.username} đang CHỜ DUYỆT từ Quản trị viên. Vui lòng liên hệ ban quản trị để kích hoạt tài khoản!`);
        err.code = 'USER_PENDING';
        throw err;
      }

      return matched;
    }

    // Default account emergency fallback
    if (query === "admin" || query === "admin@pyedu.edu.vn") {
      if (!pwd || pwd === "admin@password") {
        const defaultAdmin = INITIAL_FALLBACK_USERS.find(u => u.username === "admin")!;
        LocalDataManager.updateUser(defaultAdmin.id, defaultAdmin);
        return defaultAdmin;
      }
    } else if (query === "khanh_it" || query === "khanhdsp@gmail.com") {
      if (!pwd || pwd === "123456" || pwd === "123") {
        const defaultKhanh = INITIAL_FALLBACK_USERS.find(u => u.username === "khanh_it")!;
        LocalDataManager.updateUser(defaultKhanh.id, defaultKhanh);
        return defaultKhanh;
      }
    }

    return null;
  },

  async register(userData: {
    username: string;
    email: string;
    fullName: string;
    grade: string;
    role: 'student' | 'teacher' | 'admin';
    school?: string;
    password?: string;
  }): Promise<User | null> {
    const requireApproval = LocalDataManager.getRequireApprovalSetting();
    const initialStatus: "active" | "pending" = userData.role === 'admin' ? 'active' : (requireApproval ? 'pending' : 'active');

    // 1. Direct Supabase Creation (lưu lỗi thật thay vì âm thầm chuyển sang bộ nhớ cục bộ,
    //    để tài khoản chờ duyệt luôn xuất hiện trong danh sách của Admin)
    if (SupabaseService.isAvailable()) {
      const suUser = await SupabaseService.createUser({
        ...userData,
        status: initialStatus
      });
      if (suUser) {
        const users = LocalDataManager.getUsers().filter(u => u.id !== suUser.id);
        users.push(suUser);
        LocalDataManager.saveUsers(users);
        return suUser;
      }
      throw new Error("Không thể lưu tài khoản lên Supabase. Vui lòng thử lại sau.");
    }

    // 2. Direct SQLite backend creation
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...userData,
          status: initialStatus
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          const users = LocalDataManager.getUsers().filter(
            u => u.id !== data.user.id && u.username.toLowerCase() !== data.user.username.toLowerCase()
          );
          users.push(data.user);
          LocalDataManager.saveUsers(users);
          return data.user;
        }
      }
    } catch (e) {
      console.warn("Backend register notice:", e);
    }

    // 3. Direct Local Fallback
    const users = LocalDataManager.getUsers();
    const newUser: User = {
      id: `usr-${Date.now()}`,
      username: userData.username.trim(),
      email: userData.email.trim(),
      password: userData.password || (userData.role === 'admin' ? "admin@password" : "123456"),
      fullName: userData.fullName.trim(),
      grade: userData.grade || "Lớp 10 Tin",
      school: userData.school || "THPT Chuyên Tin Học",
      role: userData.role || "student",
      status: initialStatus,
      registeredAt: new Date().toISOString().split("T")[0],
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(userData.username)}`,
      totalXp: userData.role === 'admin' ? 9999 : 0,
      weeklyXp: 0,
      streakDays: 1,
      lastActiveDate: new Date().toISOString().split("T")[0],
      completedLessons: userData.role === 'admin' ? ["lesson-1-1", "lesson-1-2", "lesson-1-3", "lesson-2-1", "lesson-2-2", "lesson-3-1", "lesson-3-2", "lesson-4-1", "lesson-5-1", "lesson-6-1"] : [],
      badges: userData.role === 'admin' ? ["first_step", "streak_3", "streak_7", "perfect_score", "loop_master", "algo_wizard"] : ["first_step"],
      dailyGoal: 20,
      reminderTime: "19:30",
      reminderEnabled: true
    };

    users.push(newUser);
    LocalDataManager.saveUsers(users);
    return newUser;
  },

  async adminApproveUser(userId: string, role?: User["role"]): Promise<User | null> {
    const approvedAt = new Date().toISOString().split("T")[0];
    const updates: Partial<User> = { status: "active", approvedAt };
    if (role) updates.role = role;
    if (SupabaseService.isAvailable()) {
      const saved = await SupabaseService.updateUserProfile(userId, updates);
      if (!saved) return null;
    }
    // Admin có thể đang dùng trình duyệt chưa có bản sao cục bộ của người dùng này
    return LocalDataManager.updateUser(userId, updates) || ({ id: userId, ...updates } as User);
  },

  async adminRejectUser(userId: string, username?: string, email?: string, fullName?: string): Promise<boolean> {
    return this.adminDeleteUser(userId, username, email, fullName);
  },

  async adminBlockUser(userId: string, reason?: string): Promise<User | null> {
    const today = new Date().toISOString().split("T")[0];
    const finalReason = reason?.trim() || "Vi phạm quy chế sử dụng hệ thống PyEdu";
    if (SupabaseService.isAvailable()) {
      await SupabaseService.updateUserProfile(userId, { status: "blocked", banReason: finalReason, bannedAt: today });
    }
    return LocalDataManager.blockUser(userId, finalReason);
  },

  async adminUnblockUser(userId: string): Promise<User | null> {
    if (SupabaseService.isAvailable()) {
      await SupabaseService.updateUserProfile(userId, { status: "active", banReason: null as any, bannedAt: null as any });
    }
    return LocalDataManager.unblockUser(userId);
  },

  async adminBatchApproveUsers(userIds: string[]): Promise<boolean> {
    const now = new Date().toISOString().split("T")[0];
    if (SupabaseService.isAvailable()) {
      const ok = await SupabaseService.batchUpdateUsers(userIds, { status: "active", approved_at: now });
      if (!ok) return false;
    }
    LocalDataManager.batchApproveUsers(userIds);
    return true;
  },

  async adminBatchBlockUsers(userIds: string[], reason?: string): Promise<boolean> {
    if (SupabaseService.isAvailable()) {
      await SupabaseService.batchUpdateUsers(userIds, {
        status: "blocked",
        ban_reason: reason || "Khóa hàng loạt",
        banned_at: new Date().toISOString().split("T")[0]
      });
    }
    return LocalDataManager.batchBlockUsers(userIds, reason);
  },

  async adminBatchDeleteUsers(userIds: string[], userObjects?: User[]): Promise<boolean> {
    // 1. Delete on SQLite backend
    try {
      const identifiers = new Set<string>();
      userIds.forEach(id => identifiers.add(id));
      if (userObjects) {
        userObjects.forEach(u => {
          if (u.id) identifiers.add(u.id);
          if (u.username) identifiers.add(u.username);
          if (u.email) identifiers.add(u.email);
        });
      }
      await fetch("/api/admin/users/batch-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifiers: Array.from(identifiers) })
      });
    } catch (e) {
      console.warn("Backend batch delete notice:", e);
    }

    // 2. Delete on Supabase
    if (SupabaseService.isAvailable()) {
      for (const id of userIds) {
        const obj = userObjects?.find(u => u.id === id);
        await SupabaseService.deleteUser(id, obj?.username, obj?.email);
      }
    }

    // 3. Delete in LocalDataManager
    for (const id of userIds) {
      const obj = userObjects?.find(u => u.id === id);
      LocalDataManager.deleteUser(id, obj?.username, obj?.email, obj?.fullName);
    }

    return true;
  },

  isUserDeleted(id?: string, username?: string, email?: string, fullName?: string): boolean {
    return LocalDataManager.isUserDeleted(id, username, email, fullName);
  },

  getRequireApprovalSetting(): boolean {
    return LocalDataManager.getRequireApprovalSetting();
  },

  setRequireApprovalSetting(enabled: boolean): void {
    LocalDataManager.setRequireApprovalSetting(enabled);
  },

  async adminDeleteUser(userId: string, username?: string, email?: string, fullName?: string): Promise<boolean> {
    // 1. Delete from SQLite backend by all potential keys
    try {
      if (userId) {
        await fetch(`/api/user/${encodeURIComponent(userId)}`, { method: "DELETE" });
      }
      if (username) {
        await fetch(`/api/user/${encodeURIComponent(username)}`, { method: "DELETE" });
      }
      if (email) {
        await fetch(`/api/user/${encodeURIComponent(email)}`, { method: "DELETE" });
      }
    } catch (e) {
      console.warn("Backend user delete notice:", e);
    }

    // 2. Delete from Supabase
    if (SupabaseService.isAvailable()) {
      try {
        await SupabaseService.deleteUser(userId, username, email);
      } catch (e) {
        console.warn("Supabase delete notice:", e);
      }
    }

    // 3. Delete from LocalDataManager and blacklist permanently
    LocalDataManager.deleteUser(userId, username, email, fullName);
    return true;
  },

  async adminResetUserProgress(userId: string): Promise<User | null> {
    const remote = SupabaseService.isAvailable();
    if (remote) {
      const ok = await SupabaseService.resetUserProgress(userId);
      if (!ok) return null;
    }
    const localUpdated = LocalDataManager.resetUserProgress(userId);
    if (remote) {
      const fresh = await SupabaseService.getUserById(userId);
      if (fresh) {
        const users = LocalDataManager.getUsers();
        const idx = users.findIndex(u => u.id === fresh.id);
        if (idx >= 0) users[idx] = fresh;
        else users.push(fresh);
        LocalDataManager.saveUsers(users);
        return fresh;
      }
    }
    return localUpdated;
  },

  /**
   * Đặt lại tiến độ của một học sinh theo phạm vi. Trả về ok = false nếu máy chủ không xử lý được.
   * `user` là bản ghi đã cập nhật (đồng bộ từ Supabase khi khả dụng).
   */
  async adminResetProgress(userId: string, scope: ResetScope, patch: { totalXp: number; weeklyXp: number }): Promise<{ ok: boolean; user: User | null }> {
    const remote = SupabaseService.isAvailable();
    if (remote) {
      const ok = await SupabaseService.resetProgress(userId, scope, patch);
      if (!ok) return { ok: false, user: null };
    } else if (scope.mode === "topics" && scope.problemIds.length > 0) {
      LocalDataManager.removeAlgorithmSubmissions(scope.problemIds, userId);
    } else if (scope.mode === "all") {
      LocalDataManager.removeAlgorithmSubmissions(ALGORITHM_PROBLEMS.map(p => p.id), userId);
    }
    let updated = LocalDataManager.resetProgress(userId, scope, patch);
    if (remote) {
      const fresh = await SupabaseService.getUserById(userId);
      if (fresh) {
        const users = LocalDataManager.getUsers();
        const idx = users.findIndex(u => u.id === fresh.id);
        if (idx >= 0) users[idx] = fresh;
        else users.push(fresh);
        LocalDataManager.saveUsers(users);
        updated = fresh;
      }
    }
    return { ok: true, user: updated };
  },

  /** Cài đặt dùng chung cho cả lớp (lưu trên Supabase); null nếu chưa có / không đọc được. */
  async getAppSetting(key: string): Promise<string | null> {
    if (SupabaseService.isAvailable()) {
      return SupabaseService.getAppSetting(key);
    }
    return null;
  },

  /** Ghi cài đặt dùng chung. Khi có Supabase mà ghi thất bại thì trả về false (học sinh sẽ không nhận được). */
  async setAppSetting(key: string, value: string, updatedBy?: string): Promise<boolean> {
    if (SupabaseService.isAvailable()) {
      return SupabaseService.setAppSetting(key, value, updatedBy);
    }
    return true;
  },

  /** Lượt nộp bài của mọi học sinh trong `days` ngày gần nhất (dùng cho thống kê theo ngày). */
  async fetchPracticeEvents(days: number): Promise<PracticeEvent[]> {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));
    if (SupabaseService.isAvailable()) {
      const remote = await SupabaseService.getPracticeEvents(start.toISOString());
      return remote;
    }
    return LocalDataManager.getPracticeEvents(start.getTime());
  },

  async fetchClassTopicActivities(viewer: User) {
    if (!viewer || !["teacher", "admin"].includes(viewer.role) || (viewer.status && viewer.status !== "active")) throw new Error("Chỉ giáo viên và quản trị viên được xem tiến độ lớp.");
    return SupabaseService.getClassTopicActivities();
  },

  async fetchStudentHistory(studentId: string, viewer: User) {
    if (!viewer || !["teacher", "admin"].includes(viewer.role) || (viewer.status && viewer.status !== "active")) throw new Error("Chỉ giáo viên và quản trị viên được xem lịch sử học sinh.");
    return SupabaseService.getStudentActivities(studentId);
  },

  async fetchStudentSubmissionDetail(studentId: string, kind: "lesson" | "algo", id: string, viewer: User) {
    if (!viewer || !["teacher", "admin"].includes(viewer.role) || (viewer.status && viewer.status !== "active")) throw new Error("Bạn không có quyền xem chi tiết bài nộp.");
    return SupabaseService.getSubmissionDetail(studentId, kind, id);
  },

  async adminUpdateUser(userId: string, updates: Partial<User> & { password?: string }): Promise<User | null> {
    const cleanUpdates = updates.password !== undefined
      ? { ...updates, password: updates.password.trim() || undefined }
      : updates;
    if (SupabaseService.isAvailable()) {
      const saved = await SupabaseService.updateUserProfile(userId, cleanUpdates);
      if (!saved) return null;
      const users = LocalDataManager.getUsers();
      const idx = users.findIndex(u => u.id === saved.id);
      const merged = cleanUpdates.password ? { ...saved, password: cleanUpdates.password } : saved;
      if (idx >= 0) users[idx] = merged;
      else users.push(merged);
      LocalDataManager.saveUsers(users);
      return saved;
    }
    return LocalDataManager.updateUser(userId, cleanUpdates);
  },

  async adminResetPassword(userId: string, newPassword: string): Promise<{ ok: boolean; error?: string }> {
    const clean = (newPassword || "").trim();
    if (!clean) {
      return { ok: false, error: "Mật khẩu mới không được để trống." };
    }
    if (SupabaseService.isAvailable()) {
      const res = await SupabaseService.resetUserPassword(userId, clean);
      if (!res.ok) return res;
    }
    LocalDataManager.updateUser(userId, { password: clean });
    return { ok: true };
  },

  async adminBatchAddXp(userIds: string[], xpAmount: number): Promise<void> {
    LocalDataManager.batchAddXp(userIds, xpAmount);
    if (SupabaseService.isAvailable()) {
      for (const uid of userIds) {
        const u = LocalDataManager.getUserById(uid);
        if (u) {
          await SupabaseService.updateUserProfile(uid, { totalXp: u.totalXp, weeklyXp: u.weeklyXp });
        }
      }
    }
  },

  async loadUserData(userId: string) {
    if (SupabaseService.isAvailable()) {
      try {
        const suData = await SupabaseService.loadUserData(userId);
        if (suData && suData.user) {
          return suData;
        }
      } catch (err) {
        console.warn("Supabase direct loadUserData notice:", err);
      }
    }

    // Fallback: assemble from local manager
    const user = LocalDataManager.getUserById(userId);
    const codes = LocalDataManager.getCodes(userId);
    const submissions = LocalDataManager.getSubmissions(userId);
    const notes = LocalDataManager.getNotes(userId);
    const groups = LocalDataManager.getGroups(userId);
    const notifications = LocalDataManager.getNotifications(userId);

    return {
      user: user || undefined,
      codes,
      submissions,
      notes,
      groups,
      notifications
    };
  },

  async saveCode(userId: string, lessonId: string, code: string) {
    LocalDataManager.saveCode(userId, lessonId, code);
    if (SupabaseService.isAvailable()) {
      await SupabaseService.saveUserCode(userId, lessonId, code);
    }
  },

  async recordSubmission(userId: string, payload: {
    lessonId: string;
    passed: boolean;
    score: number;
    totalTests: number;
    passedTests: number;
    runtimeMs: number;
    testResults: any[];
    xpReward: number;
    id?: string;
    code?: string;
    practiceKey?: string;
    timestamp?: string;
    completesLesson?: boolean;
  }): Promise<User | null> {
    if (SupabaseService.isAvailable()) {
      const saved = await SupabaseService.recordSubmission(userId, {
        id: payload.id,
        code: payload.code,
        practiceKey: payload.practiceKey,
        lessonId: payload.lessonId,
        passed: payload.passed,
        score: payload.score,
        totalTests: payload.totalTests,
        passedTests: payload.passedTests,
        runtimeMs: payload.runtimeMs,
        testResults: payload.testResults,
        timestamp: payload.timestamp || new Date().toISOString(),
      }, payload.completesLesson ?? payload.passed, payload.xpReward);
      if (!saved) throw new Error("Bài đã chấm nhưng chưa đồng bộ được. Vui lòng nộp lại khi có mạng.");
      const user = await SupabaseService.getUserById(userId);
      if (user) {
        LocalDataManager.updateUser(userId, user);
        return user;
      }
      // The submission is already stored remotely; do not create another
      // offline submission merely because the profile refresh failed.
      return null;
    }

    return LocalDataManager.recordSubmission(userId, {
      id: payload.id,
      code: payload.code,
      practiceKey: payload.practiceKey,
      completesLesson: payload.completesLesson,
      lessonId: payload.lessonId,
      passed: payload.passed,
      score: payload.score,
      totalTests: payload.totalTests,
      passedTests: payload.passedTests,
      runtimeMs: payload.runtimeMs,
      testResults: payload.testResults,
      timestamp: new Date().toISOString(),
      xpEarned: payload.xpReward
    });
  },

  async fetchAlgorithmProblems(): Promise<AlgorithmProblem[]> {
    if (SupabaseService.isAvailable()) {
      try {
        const suProblems = await SupabaseService.getAlgorithmProblems();
        if (suProblems && suProblems.length > 0) {
          const remoteIds = new Set(suProblems.map(p => p.id));
          const merged: AlgorithmProblem[] = suProblems.map(problem => {
            const fallback = ALGORITHM_PROBLEMS.find(p => p.id === problem.id);
            return {
              ...problem,
              sampleSolution: problem.sampleSolution || fallback?.sampleSolution,
              solutionExplanation: problem.solutionExplanation || fallback?.solutionExplanation,
            };
          });
          for (const localProb of ALGORITHM_PROBLEMS) {
            if (!remoteIds.has(localProb.id)) merged.push(localProb);
          }
          return merged;
        }
      } catch {}
    }
    return ALGORITHM_PROBLEMS;
  },

  async recordAlgorithmSubmission(userId: string, submission: AlgorithmSubmission): Promise<void> {
    if (SupabaseService.isAvailable()) {
      const fallbackProblem = ALGORITHM_PROBLEMS.find(p => p.id === submission.problemId);
      const saved = await SupabaseService.saveAlgorithmSubmission(userId, submission, fallbackProblem);
      if (!saved) throw new Error("Bài đã chấm nhưng chưa đồng bộ được. Vui lòng nộp lại khi có mạng.");
    }
    LocalDataManager.saveAlgorithmSubmission({ ...submission, userId });
  },

  async updateProfile(userId: string, updates: Partial<User>): Promise<User | null> {
    LocalDataManager.updateUser(userId, updates);
    if (SupabaseService.isAvailable()) {
      await SupabaseService.updateUserProfile(userId, updates);
      return await SupabaseService.getUserById(userId);
    }
    return LocalDataManager.getUserById(userId);
  },

  async joinGroup(groupId: string, userId: string) {
    const groups = LocalDataManager.getGroups(userId);
    const target = groups.find(g => g.id === groupId);
    if (target) {
      target.isJoined = true;
      target.memberCount += 1;
      LocalDataManager.saveGroups(groups);
    }

    if (SupabaseService.isAvailable()) {
      await SupabaseService.joinGroup(groupId, userId);
    }
  },

  async leaveGroup(groupId: string, userId: string) {
    const groups = LocalDataManager.getGroups(userId);
    const target = groups.find(g => g.id === groupId);
    if (target) {
      target.isJoined = false;
      target.memberCount = Math.max(1, target.memberCount - 1);
      LocalDataManager.saveGroups(groups);
    }

    if (SupabaseService.isAvailable()) {
      await SupabaseService.leaveGroup(groupId, userId);
    }
  },

  async sendGroupMessage(groupId: string, payload: any) {
    if (SupabaseService.isAvailable()) {
      const message = await SupabaseService.addGroupMessage(groupId, payload);
      if (!message) throw new Error("Chưa gửi được tin nhắn. Vui lòng thử lại.");
      return message;
    }
    const user = LocalDataManager.getUserById(payload.userId);
    if (!user || (user.status && user.status !== "active")) throw new Error("Tài khoản không được phép gửi tin nhắn.");
    const groups = LocalDataManager.getGroups();
    const recent = groups.flatMap(group => group.messages).filter(message => message.userId === user.id);
    assertChatAllowed(user.role, recent, payload.content || "", payload.codeSnippet || "");
    const msg: GroupMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(), likes: 0, isLiked: false,
      userId: user.id, userName: user.fullName, userAvatar: user.avatar, userRole: user.role,
      content: payload.content, codeSnippet: payload.codeSnippet,
    };
    const target = groups.find(group => group.id === groupId);
    if (!target) throw new Error("Không tìm thấy nhóm học.");
    target.messages.push(msg);
    LocalDataManager.saveGroups(groups);
    return msg;
  },

  async likeGroupMessage(groupId: string, messageId: string, _userId: string) {
    const groups = LocalDataManager.getGroups();
    const target = groups.find(g => g.id === groupId);
    if (target) {
      const msg = target.messages.find(m => m.id === messageId);
      if (msg) {
        msg.isLiked = !msg.isLiked;
        msg.likes = msg.isLiked ? msg.likes + 1 : Math.max(0, msg.likes - 1);
        LocalDataManager.saveGroups(groups);
      }
    }

    if (SupabaseService.isAvailable()) {
      await SupabaseService.likeGroupMessage(messageId);
    }
  },

  async addNote(payload: any): Promise<PersonalNote> {
    const newNote: PersonalNote = {
      id: `note-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...payload
    };
    const notes = LocalDataManager.getNotes(payload.userId);
    notes.unshift(newNote);
    LocalDataManager.saveNotes(payload.userId, notes);

    if (SupabaseService.isAvailable()) {
      const suNote = await SupabaseService.addNote(payload.userId, payload);
      if (suNote) return suNote;
    }

    return newNote;
  },

  async updateNote(userId: string, id: string, updates: Partial<PersonalNote>) {
    const notes = LocalDataManager.getNotes(userId);
    const idx = notes.findIndex(n => n.id === id);
    if (idx !== -1) {
      notes[idx] = { ...notes[idx], ...updates, updatedAt: new Date().toISOString() };
      LocalDataManager.saveNotes(userId, notes);
    }

    if (SupabaseService.isAvailable()) {
      await SupabaseService.updateNote(id, updates);
    }
  },

  async deleteNote(userId: string, id: string) {
    const notes = LocalDataManager.getNotes(userId).filter(n => n.id !== id);
    LocalDataManager.saveNotes(userId, notes);

    if (SupabaseService.isAvailable()) {
      await SupabaseService.deleteNote(id);
    }
  },

  async addNotification(userId: string, item: Omit<NotificationItem, "id" | "timestamp" | "read">): Promise<NotificationItem> {
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      timestamp: "Vừa xong",
      read: false,
      ...item
    };
    const notifs = LocalDataManager.getNotifications(userId);
    notifs.unshift(newNotif);
    LocalDataManager.saveNotifications(userId, notifs);

    if (SupabaseService.isAvailable()) {
      const suNotif = await SupabaseService.addNotification(userId, item);
      if (suNotif) return suNotif;
    }

    return newNotif;
  },

  async markNotificationRead(userId: string, id: string) {
    const notifs = LocalDataManager.getNotifications(userId);
    const target = notifs.find(n => n.id === id);
    if (target) {
      target.read = true;
      LocalDataManager.saveNotifications(userId, notifs);
    }

    if (SupabaseService.isAvailable()) {
      await SupabaseService.markNotificationRead(id);
    }
  },

  async clearNotifications(userId: string) {
    LocalDataManager.saveNotifications(userId, []);

    if (SupabaseService.isAvailable()) {
      await SupabaseService.clearNotifications(userId);
    }
  },

  async fetchAlgorithmSubmissions(userId: string): Promise<AlgorithmSubmission[]> {
    if (SupabaseService.isAvailable()) {
      const suSubs = await SupabaseService.getAlgorithmSubmissions(userId);
      if (suSubs) {
        return suSubs;   // kể cả danh sách rỗng (sau khi giáo viên đặt lại), tránh dùng lại bản lưu cũ
      }
    }
    return LocalDataManager.getAlgorithmSubmissions(userId);
  },

  async fetchAlgorithmLeaderboard(): Promise<AlgorithmLeaderboardEntry[] | null> {
    if (SupabaseService.isAvailable()) {
      return await SupabaseService.getAlgorithmLeaderboard();
    }
    return null;
  }
};
