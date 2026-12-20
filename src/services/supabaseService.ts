import { getSupabase } from "../lib/supabase";
import {
  User,
  PersonalNote,
  SubmissionResult,
  StudyGroup,
  GroupMessage,
  NotificationItem,
  AlgorithmProblem,
  AlgorithmSubmission,
  LeaderboardEntry,
  AlgorithmLeaderboardEntry,
  ResetScope,
} from "../types";
import { PracticeEvent, StudentActivity, submissionActivity, newestActivities } from "../utils/practiceStats";
import { lessonCodeKeys } from "../utils/progressReset";
import {
  chargeSampleSolution,
  DailySampleUsage,
  getSampleSolutionDateKey,
  parseDailySampleUsage,
  SampleSolutionQuotaStore,
  serializeDailySampleUsage,
} from "../utils/sampleSolution";

export class SupabaseService {
  private static sampleViewsSettingKey(userId: string): string {
    return `sample_views:${userId}`;
  }

  public static async getSampleSolutionDailyUsage(userId: string, now = new Date()): Promise<DailySampleUsage> {
    const dateKey = getSampleSolutionDateKey(now);
    const supabase = getSupabase();
    if (!supabase) return { date: dateKey, count: 0 };
    try {
      const { data, error } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", this.sampleViewsSettingKey(userId))
        .maybeSingle();
      if (error || !data) return { date: dateKey, count: 0 };
      return parseDailySampleUsage(String(data.value), dateKey);
    } catch {
      return { date: dateKey, count: 0 };
    }
  }

  public static async chargeSampleSolution(userId: string, reward: number) {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Không kết nối được hệ thống điểm. Chưa mở bài mẫu.");

    const settingKey = this.sampleViewsSettingKey(userId);
    const quotaStore: SampleSolutionQuotaStore = {
      readUsage: async (dateKey: string) => {
        const { data, error } = await supabase
          .from("app_settings")
          .select("value")
          .eq("key", settingKey)
          .maybeSingle();
        if (error) {
          throw new Error("Không kiểm tra được lượt xem bài mẫu trong ngày. Vui lòng thử lại.");
        }
        const raw = data?.value !== undefined && data?.value !== null ? String(data.value) : null;
        return { usage: parseDailySampleUsage(raw, dateKey), raw };
      },
      writeUsageIfUnchanged: async (prevRaw: string | null, nextUsage: DailySampleUsage) => {
        const nextRaw = serializeDailySampleUsage(nextUsage);
        if (prevRaw === null) {
          const { error } = await supabase.from("app_settings").insert({
            key: settingKey,
            value: nextRaw,
            updated_by: userId,
            updated_at: new Date().toISOString(),
          });
          if (error) {
            if (error.code === "23505" || (error.message || "").toLowerCase().includes("duplicate")) {
              return false;
            }
            throw new Error("Không lưu được lượt xem bài mẫu trong ngày. Vui lòng thử lại.");
          }
          return true;
        }
        const { data, error } = await supabase
          .from("app_settings")
          .update({
            value: nextRaw,
            updated_by: userId,
            updated_at: new Date().toISOString(),
          })
          .eq("key", settingKey)
          .eq("value", prevRaw)
          .select("key")
          .maybeSingle();
        if (error) {
          throw new Error("Không lưu được lượt xem bài mẫu trong ngày. Vui lòng thử lại.");
        }
        return !!data;
      },
    };

    return chargeSampleSolution(
      reward,
      () => this.getUserById(userId),
      async (before, after) => {
        const { data, error } = await supabase.from("users")
          .update({ total_xp: after.totalXp, weekly_xp: after.weeklyXp })
          .eq("id", userId)
          .eq("role", "student")
          .eq("status", before.status || "active")
          .eq("total_xp", before.totalXp)
          .eq("weekly_xp", before.weeklyXp)
          .select("id")
          .maybeSingle();
        // Never fall back to local points or retry an ambiguous network failure.
        if (error) throw new Error("Không xác nhận được giao dịch điểm. Hãy kiểm tra lại điểm trước khi thử lại.");
        return !!data;
      },
      quotaStore,
    );
  }

  /**
   * Check if Supabase client is available and active
   */
  public static isAvailable(): boolean {
    return Boolean(getSupabase());
  }

  // ===================== AUTH & PROFILES =====================

  private static async readAllPaged<T = any>(
    buildPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: any }>
  ): Promise<T[]> {
    const rows: T[] = [];
    const pageSize = 1000;
    while (true) {
      const { data, error } = await buildPage(rows.length, rows.length + pageSize - 1);
      if (error || !data) break;
      rows.push(...data);
      if (data.length < pageSize) break;
    }
    return rows;
  }

  public static async getAllUsers(): Promise<User[] | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const users: any[] = [];
      const pageSize = 1000;
      while (true) {
        const { data, error } = await supabase
          .from("users")
          .select("*")
          .order("total_xp", { ascending: false })
          .order("id", { ascending: true })
          .range(users.length, users.length + pageSize - 1);
        if (error) return null;
        if (!data || data.length === 0) break;
        users.push(...data);
        if (data.length < pageSize) break;
      }

      // Filter out deleted accounts
      const activeUsers = users.filter((u: any) => 
        u.role !== "deleted" &&
        u.full_name !== "[Tài khoản đã xóa]" &&
        u.full_name !== "[Đã xóa]" &&
        !(u.username && typeof u.username === "string" && u.username.startsWith("deleted_"))
      );

      // Get badges & completed lessons for each user (paginated so >1000 rows are never truncated)
      const [allBadges, allProgress] = await Promise.all([
        this.readAllPaged((from, to) =>
          supabase.from("user_badges").select("user_id,badge_id").order("user_id").order("badge_id").range(from, to)
        ),
        this.readAllPaged((from, to) =>
          supabase.from("user_progress").select("user_id,lesson_id,completed").eq("completed", true).order("user_id").order("lesson_id").range(from, to)
        ),
      ]);

      const badgeMap: Record<string, string[]> = {};
      allBadges.forEach((b: any) => {
        if (!badgeMap[b.user_id]) badgeMap[b.user_id] = [];
        badgeMap[b.user_id].push(b.badge_id);
      });

      const progressMap: Record<string, string[]> = {};
      allProgress.forEach((p: any) => {
        if (p.completed) {
          if (!progressMap[p.user_id]) progressMap[p.user_id] = [];
          progressMap[p.user_id].push(p.lesson_id);
        }
      });

      return activeUsers.map((u: any) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        fullName: u.full_name,
        avatar: u.avatar,
        role: u.role as any,
        status: (u.status as any) || "active",
        banReason: u.ban_reason,
        bannedAt: u.banned_at,
        approvedAt: u.approved_at,
        registeredAt: u.registered_at || (u.created_at ? String(u.created_at).split("T")[0] : undefined),
        grade: u.grade,
        school: u.school,
        totalXp: u.total_xp,
        weeklyXp: u.weekly_xp,
        streakDays: u.streak_days,
        lastActiveDate: u.last_active_date,
        badges: badgeMap[u.id] || [],
        completedLessons: progressMap[u.id] || [],
        dailyGoal: u.daily_goal,
        reminderTime: u.reminder_time,
        reminderEnabled: u.reminder_enabled,
      }));
    } catch (e) {
      console.warn("Supabase getAllUsers error:", e);
      return null;
    }
  }

  public static async getUserById(userId: string): Promise<User | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const { data: u, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", userId)
        .single();

      if (error || !u) return null;

      const { data: badges } = await supabase
        .from("user_badges")
        .select("badge_id")
        .eq("user_id", userId);

      const { data: progress } = await supabase
        .from("user_progress")
        .select("lesson_id")
        .eq("user_id", userId)
        .eq("completed", true);

      return {
        id: u.id,
        username: u.username,
        email: u.email,
        fullName: u.full_name,
        avatar: u.avatar,
        role: u.role as any,
        status: (u.status as any) || "active",
        banReason: u.ban_reason,
        bannedAt: u.banned_at,
        approvedAt: u.approved_at,
        registeredAt: u.registered_at || (u.created_at ? String(u.created_at).split("T")[0] : undefined),
        grade: u.grade,
        school: u.school,
        totalXp: u.total_xp,
        weeklyXp: u.weekly_xp,
        streakDays: u.streak_days,
        lastActiveDate: u.last_active_date,
        badges: badges ? badges.map((b: any) => b.badge_id) : [],
        completedLessons: progress ? progress.map((p: any) => p.lesson_id) : [],
        dailyGoal: u.daily_goal,
        reminderTime: u.reminder_time,
        reminderEnabled: u.reminder_enabled,
      };
    } catch (e) {
      console.warn("Supabase getUserById error:", e);
      return null;
    }
  }

  /**
   * Trả về null nếu không tìm thấy tài khoản. Ném lỗi có `code`:
   * - INVALID_PASSWORD: sai mật khẩu
   * - SUPABASE_ERROR: truy vấn CSDL thất bại (không được phép bỏ qua để đăng nhập bằng bản sao cục bộ)
   */
  public static async getUserByCredentials(usernameOrEmail: string, password?: string, skipPassword = false): Promise<User | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    const makeError = (message: string, code: string) => {
      const err: any = new Error(message);
      err.code = code;
      return err;
    };

    // Tránh chèn cú pháp bộ lọc PostgREST qua tên đăng nhập
    if (/[,()*%\\]/.test(usernameOrEmail)) return null;

    let u: any;
    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .or(`username.eq.${usernameOrEmail},email.eq.${usernameOrEmail}`)
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      u = data;
    } catch (e) {
      console.warn("Supabase getUserByCredentials error:", e);
      throw makeError("Không thể kết nối CSDL Supabase để xác thực tài khoản. Vui lòng thử lại sau.", "SUPABASE_ERROR");
    }

    if (!u) return null;

    if (!skipPassword && u.password && u.password !== password) {
      throw makeError("Tên đăng nhập hoặc mật khẩu không chính xác.", "INVALID_PASSWORD");
    }

    return await this.getUserById(u.id);
  }

  public static async createUser(userData: {
    username: string;
    email: string;
    fullName: string;
    grade: string;
    role: "student" | "teacher" | "admin";
    status?: "active" | "pending" | "blocked";
    school?: string;
    password?: string;
  }): Promise<User | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const newId = `usr-${Date.now()}`;
      const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(userData.username)}`;
      const today = new Date().toISOString().split("T")[0];

      const { error } = await supabase.from("users").insert({
        id: newId,
        username: userData.username,
        email: userData.email,
        password: userData.password || (userData.role === "admin" ? "admin@password" : "123456"),
        full_name: userData.fullName,
        avatar,
        role: userData.role || "student",
        status: userData.status || (userData.role === "admin" ? "active" : "pending"),
        registered_at: today,
        grade: userData.grade || "Lớp 10 Tin",
        school: userData.school || "THPT Chuyên Tin Học",
        total_xp: userData.role === "admin" ? 9999 : 0,
        weekly_xp: 0,
        streak_days: 1,
        last_active_date: today,
        daily_goal: 20,
        reminder_time: "19:30",
        reminder_enabled: true,
      });

      if (error) {
        console.error("Supabase createUser error:", error);
        const msg = (error.message || "").toLowerCase();
        if (error.code === "23505" || msg.includes("duplicate")) {
          throw new Error("Tên đăng nhập hoặc Email đã tồn tại trong CSDL.");
        }
        if (error.code === "PGRST204" || error.code === "42703" || msg.includes("column")) {
          throw new Error("CSDL Supabase thiếu cột duyệt tài khoản (status...). Admin cần chạy lại Script SQL ở mục Supabase.");
        }
        throw new Error("Không thể lưu tài khoản lên Supabase: " + error.message);
      }

      // Add default starter badge
      await supabase.from("user_badges").insert({
        user_id: newId,
        badge_id: "first_step",
        unlocked_at: new Date().toISOString(),
      });

      return await this.getUserById(newId);
    } catch (e: any) {
      console.error("Supabase createUser exception:", e);
      if (e instanceof Error) throw e;
      return null;
    }
  }

  public static async batchUpdateUsers(userIds: string[], updates: Record<string, any>): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase || userIds.length === 0) return false;
    try {
      const { error } = await supabase.from("users").update(updates).in("id", userIds);
      return !error;
    } catch {
      return false;
    }
  }

  public static async deleteUser(userId: string, username?: string, email?: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      const identifiers = [userId, username, email].filter(Boolean) as string[];

      // 1. Clean up associated data for all identifiers
      for (const id of identifiers) {
        await supabase.from("user_progress").delete().eq("user_id", id);
        await supabase.from("user_codes").delete().eq("user_id", id);
        await supabase.from("submissions").delete().eq("user_id", id);
        await supabase.from("algorithm_submissions").delete().eq("user_id", id);
        await supabase.from("user_badges").delete().eq("user_id", id);
        await supabase.from("personal_notes").delete().eq("user_id", id);
        await supabase.from("notifications").delete().eq("user_id", id);
      }

      // 2. Try hard delete by id, username, and email
      const filterConditions = identifiers.map(id => `id.eq.${id},username.eq.${id},email.eq.${id}`).join(",");
      const { data, error } = await supabase.from("users").delete().or(filterConditions).select();

      // If hard delete is restricted by anon RLS (0 rows affected), mark as deleted
      if (error || !data || data.length === 0) {
        for (const id of identifiers) {
          await supabase.from("users").update({
            role: "deleted",
            full_name: "[Tài khoản đã xóa]",
            username: `deleted_${id}_${Date.now()}`,
            email: `deleted_${id}_${Date.now()}@deleted.local`,
            status: "blocked",
            ban_reason: "Tài khoản đã bị xóa bởi Quản trị viên"
          }).or(`id.eq.${id},username.eq.${id},email.eq.${id}`);
        }
      }

      return true;
    } catch (e) {
      console.error("Supabase deleteUser error:", e);
      return false;
    }
  }

  public static async resetUserProgress(userId: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      let failed = false;
      const track = (res: { error: any } | null) => {
        if (res?.error) {
          console.warn("Supabase resetUserProgress error:", res.error);
          failed = true;
        }
      };

      track(await supabase.from("user_progress").delete().eq("user_id", userId));
      track(await supabase.from("user_codes").delete().eq("user_id", userId));
      track(await supabase.from("submissions").delete().eq("user_id", userId));
      track(await supabase.from("algorithm_submissions").delete().eq("user_id", userId));
      track(await supabase.from("user_badges").delete().eq("user_id", userId));
      track(await supabase.from("app_settings").delete().eq("key", this.sampleViewsSettingKey(userId)));

      const { data: updatedUser, error: userErr } = await supabase
        .from("users")
        .update({
          total_xp: 0,
          weekly_xp: 0,
          streak_days: 1,
        })
        .eq("id", userId)
        .select("id")
        .maybeSingle();

      if (userErr || !updatedUser) {
        console.warn("Supabase resetUserProgress users.update error:", userErr);
        failed = true;
      }

      return !failed;
    } catch (e) {
      console.error("Supabase resetUserProgress error:", e);
      return false;
    }
  }

  /**
   * Đặt lại tiến độ theo phạm vi: toàn bộ (điểm về 0) hoặc chỉ một số bài học / bài luyện thuật toán.
   * `patch` là điểm XP mới của học sinh (đã trừ phần các bài bị đặt lại).
   */
  public static async resetProgress(
    userId: string,
    scope: ResetScope,
    patch: { totalXp: number; weeklyXp: number }
  ): Promise<boolean> {
    if (scope.mode === "all") return this.resetUserProgress(userId);
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      let failed = false;
      const track = (res: { error: any } | null) => {
        if (res?.error) {
          console.warn("Supabase resetProgress error:", res.error);
          failed = true;
        }
      };

      if (scope.lessonIds.length > 0) {
        track(await supabase.from("user_progress").delete().eq("user_id", userId).in("lesson_id", scope.lessonIds));
        track(await supabase.from("submissions").delete().eq("user_id", userId).in("lesson_id", scope.lessonIds));
        if (scope.clearCode) {
          track(await supabase.from("user_codes").delete().eq("user_id", userId).in("lesson_id", lessonCodeKeys(scope.lessonIds)));
        }
      }
      if (scope.problemIds.length > 0) {
        track(await supabase.from("algorithm_submissions").delete().eq("user_id", userId).in("problem_id", scope.problemIds));
      }
      const { data: updatedUser, error: userErr } = await supabase
        .from("users")
        .update({ total_xp: patch.totalXp, weekly_xp: patch.weeklyXp })
        .eq("id", userId)
        .select("id")
        .maybeSingle();
      if (userErr || !updatedUser) {
        console.warn("Supabase resetProgress users.update error:", userErr);
        failed = true;
      }
      return !failed;
    } catch (e) {
      console.error("Supabase resetProgress error:", e);
      return false;
    }
  }

  public static async updateUserProfile(userId: string, updates: Partial<User>): Promise<User | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const dbUpdates: any = {};
      if (updates.fullName !== undefined) dbUpdates.full_name = updates.fullName;
      if (updates.email !== undefined) dbUpdates.email = updates.email;
      if (updates.role !== undefined) dbUpdates.role = updates.role;
      if (updates.password !== undefined) dbUpdates.password = updates.password.trim();
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.banReason !== undefined) dbUpdates.ban_reason = updates.banReason;
      if (updates.bannedAt !== undefined) dbUpdates.banned_at = updates.bannedAt;
      if (updates.approvedAt !== undefined) dbUpdates.approved_at = updates.approvedAt;
      if (updates.grade !== undefined) dbUpdates.grade = updates.grade;
      if (updates.school !== undefined) dbUpdates.school = updates.school;
      if (updates.avatar !== undefined) dbUpdates.avatar = updates.avatar;
      if (updates.totalXp !== undefined) dbUpdates.total_xp = updates.totalXp;
      if (updates.weeklyXp !== undefined) dbUpdates.weekly_xp = updates.weeklyXp;
      if (updates.streakDays !== undefined) dbUpdates.streak_days = updates.streakDays;
      if (updates.lastActiveDate !== undefined) dbUpdates.last_active_date = updates.lastActiveDate;
      if (updates.dailyGoal !== undefined) dbUpdates.daily_goal = updates.dailyGoal;
      if (updates.reminderTime !== undefined) dbUpdates.reminder_time = updates.reminderTime;
      if (updates.reminderEnabled !== undefined) dbUpdates.reminder_enabled = updates.reminderEnabled;

      if (Object.keys(dbUpdates).length > 0) {
        const { data, error } = await supabase
          .from("users")
          .update(dbUpdates)
          .eq("id", userId)
          .select("id")
          .maybeSingle();
        if (error || !data) {
          console.warn("Supabase updateUserProfile error:", error);
          return null;
        }
      }

      if (updates.completedLessons) {
        for (const lessonId of updates.completedLessons) {
          await supabase.from("user_progress").upsert({
            user_id: userId,
            lesson_id: lessonId,
            completed: true,
            score: 100,
            completed_at: new Date().toISOString(),
          }, { onConflict: "user_id,lesson_id" });
        }
      }

      if (updates.badges) {
        for (const badgeId of updates.badges) {
          await supabase.from("user_badges").upsert({
            user_id: userId,
            badge_id: badgeId,
            unlocked_at: new Date().toISOString(),
          }, { onConflict: "user_id,badge_id" });
        }
      }

      return await this.getUserById(userId);
    } catch (e) {
      console.warn("Supabase updateUserProfile error:", e);
      return null;
    }
  }

  /**
   * Đặt lại mật khẩu trực tiếp trên bảng users (chỉ cập nhật cột password).
   * Tránh bị lỗi do các cột phụ khác khi cập nhật toàn bộ hồ sơ.
   */
  public static async resetUserPassword(
    userId: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> {
    const clean = (newPassword || "").trim();
    if (!clean) {
      return { ok: false, error: "Mật khẩu mới không được để trống." };
    }
    const supabase = getSupabase();
    if (!supabase) {
      return { ok: false, error: "Chưa kết nối Supabase." };
    }
    try {
      const { data, error } = await supabase
        .from("users")
        .update({ password: clean })
        .eq("id", userId)
        .select("id")
        .maybeSingle();
      if (error) {
        console.warn("Supabase resetUserPassword error:", error);
        return { ok: false, error: error.message || "Không thể cập nhật mật khẩu trên Supabase." };
      }
      if (!data) {
        return { ok: false, error: "Không tìm thấy tài khoản trên Supabase để đặt lại mật khẩu." };
      }
      return { ok: true };
    } catch (e: any) {
      console.warn("Supabase resetUserPassword exception:", e);
      return { ok: false, error: e?.message || "Lỗi kết nối Supabase khi đặt lại mật khẩu." };
    }
  }

  // ===================== FULL USER DATA PACK =====================

  public static async loadUserData(userId: string): Promise<{
    user: User | null;
    codes: Record<string, string>;
    submissions: SubmissionResult[];
    notes: PersonalNote[];
    groups: StudyGroup[];
    notifications: NotificationItem[];
  } | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const user = await this.getUserById(userId);
      if (!user) return null;

      // Codes
      const { data: codeRows } = await supabase
        .from("user_codes")
        .select("lesson_id, code")
        .eq("user_id", userId);
      const codes: Record<string, string> = {};
      if (codeRows) {
        codeRows.forEach((r: any) => {
          codes[r.lesson_id] = r.code;
        });
      }

      // Submissions
      const { data: subRows } = await supabase
        .from("submissions")
        .select("*")
        .eq("user_id", userId)
        .order("timestamp", { ascending: false });

      const submissions: SubmissionResult[] = subRows
        ? subRows.map((s: any) => ({
            id: s.id,
            code: s.code,
            practiceKey: s.practice_key,
            lessonId: s.lesson_id,
            passed: s.passed,
            score: s.score,
            totalTests: s.total_tests,
            passedTests: s.passed_tests,
            runtimeMs: s.runtime_ms,
            testResults: s.test_results || [],
            timestamp: s.timestamp,
          }))
        : [];

      // Notes
      const { data: noteRows } = await supabase
        .from("personal_notes")
        .select("*")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false });

      const notes: PersonalNote[] = noteRows
        ? noteRows.map((n: any) => ({
            id: n.id,
            lessonId: n.lesson_id,
            lessonTitle: n.lesson_title,
            title: n.title,
            content: n.content,
            codeSnippet: n.code_snippet,
            tags: n.tags || [],
            createdAt: n.created_at,
            updatedAt: n.updated_at,
          }))
        : [];

      // Groups
      const groups = await this.getStudyGroups(userId);

      // Notifications
      const { data: notifRows } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("timestamp", { ascending: false });

      const notifications: NotificationItem[] = notifRows
        ? notifRows.map((n: any) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            type: n.type,
            timestamp: n.timestamp,
            read: n.read,
            linkTab: n.link_tab,
          }))
        : [];

      return {
        user,
        codes,
        submissions,
        notes,
        groups: groups || [],
        notifications,
      };
    } catch (e) {
      console.warn("Supabase loadUserData error:", e);
      return null;
    }
  }

  // ===================== USER CODES & LESSON SUBMISSIONS =====================

  public static async saveUserCode(userId: string, lessonId: string, code: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      const { error } = await supabase.from("user_codes").upsert({
        user_id: userId,
        lesson_id: lessonId,
        code,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id,lesson_id" });

      return !error;
    } catch (e) {
      console.warn("Supabase saveUserCode error:", e);
      return false;
    }
  }

  public static async recordSubmission(
    userId: string,
    submission: SubmissionResult,
    completesLesson = submission.passed,
    xpReward = 0
  ): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      let wasAlreadyCompleted = false;
      if (completesLesson && xpReward > 0) {
        const { data: existingProg } = await supabase
          .from("user_progress")
          .select("completed")
          .eq("user_id", userId)
          .eq("lesson_id", submission.lessonId)
          .maybeSingle();
        wasAlreadyCompleted = Boolean(existingProg?.completed);
      }

      const subId = submission.id || `sub-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      const safeInt = (val: unknown) => {
        const n = Number(val);
        return Number.isFinite(n) ? Math.round(n) : 0;
      };
      const safeTimestamp = /^\d{4}-\d{2}-\d{2}T/.test(submission.timestamp || "")
        ? submission.timestamp
        : new Date().toISOString();

      const { error } = await supabase.from("submissions").upsert({
        id: subId,
        user_id: userId,
        lesson_id: submission.lessonId,
        practice_key: submission.practiceKey || submission.lessonId,
        code: submission.code ?? null,
        passed: Boolean(submission.passed),
        score: safeInt(submission.score),
        total_tests: safeInt(submission.totalTests),
        passed_tests: safeInt(submission.passedTests),
        runtime_ms: safeInt(submission.runtimeMs),
        test_results: Array.isArray(submission.testResults) ? submission.testResults : [],
        timestamp: safeTimestamp,
      }, { onConflict: "id" });
      if (error) {
        console.warn("Supabase recordSubmission failed:", error.code, error.message);
        return false;
      }

      if (completesLesson) {
        const { error: progressError } = await supabase.from("user_progress").upsert({
          user_id: userId,
          lesson_id: submission.lessonId,
          completed: true,
          score: safeInt(submission.score),
          completed_at: new Date().toISOString(),
        }, { onConflict: "user_id,lesson_id" });
        if (progressError) {
          console.warn("Supabase recordSubmission user_progress failed:", progressError.code, progressError.message);
          return false;
        }

        if (!wasAlreadyCompleted && xpReward > 0) {
          const { data: userRow } = await supabase
            .from("users")
            .select("total_xp, weekly_xp")
            .eq("id", userId)
            .maybeSingle();
          if (userRow) {
            const currentTotal = Number(userRow.total_xp || 0);
            const currentWeekly = Number(userRow.weekly_xp || 0);
            await supabase
              .from("users")
              .update({
                total_xp: currentTotal + xpReward,
                weekly_xp: currentWeekly + xpReward,
              })
              .eq("id", userId);
          }
        }
      }

      return true;
    } catch (e) {
      console.warn("Supabase recordSubmission error:", e);
      return false;
    }
  }

  // ===================== ALGORITHM PROBLEMS & SUBMISSIONS =====================

  public static async getAlgorithmProblems(): Promise<AlgorithmProblem[] | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from("algorithm_problems")
        .select("*")
        .order("points", { ascending: true });

      if (error || !data || data.length === 0) return null;

      return data.map((p: any) => ({
        id: p.id,
        title: p.title,
        level: p.level,
        gradeGroup: p.grade_group,
        topic: p.topic,
        difficulty: p.difficulty,
        tags: p.tags || [],
        points: p.points,
        timeLimit: p.time_limit,
        memoryLimit: p.memory_limit,
        source: p.source,
        problemStatement: p.problem_statement,
        inputFormat: p.input_format,
        outputFormat: p.output_format,
        constraints: p.constraints,
        sampleCases: p.sample_cases || [],
        starterCode: p.starter_code,
        hints: p.hints || [],
        solutionExplanation: p.solution_explanation,
        testCases: p.test_cases || [],
      }));
    } catch (e) {
      console.warn("Supabase getAlgorithmProblems error:", e);
      return null;
    }
  }

  public static async upsertAlgorithmProblem(problem: AlgorithmProblem): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      const { error } = await supabase.from("algorithm_problems").upsert({
        id: problem.id,
        title: problem.title,
        level: problem.level,
        grade_group: problem.gradeGroup,
        topic: problem.topic,
        difficulty: problem.difficulty,
        tags: problem.tags || [],
        points: Math.round(Number(problem.points) || 10),
        time_limit: problem.timeLimit || "1.0s",
        memory_limit: problem.memoryLimit || "128MB",
        source: problem.source || "PyEdu Olympiad",
        problem_statement: problem.problemStatement,
        input_format: problem.inputFormat || "",
        output_format: problem.outputFormat || "",
        constraints: problem.constraints || "",
        sample_cases: problem.sampleCases || [],
        starter_code: problem.starterCode || "",
        hints: problem.hints || [],
        solution_explanation: problem.solutionExplanation || "",
        test_cases: problem.testCases || [],
      }, { onConflict: "id" });

      if (error) {
        console.warn("Supabase upsertAlgorithmProblem failed:", error.code, error.message);
        return false;
      }
      return true;
    } catch (e) {
      console.warn("Supabase upsertAlgorithmProblem error:", e);
      return false;
    }
  }

  public static async saveAlgorithmSubmission(
    userId: string,
    submission: AlgorithmSubmission,
    fallbackProblem?: AlgorithmProblem
  ): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    const safeInt = (val: unknown) => {
      const n = Number(val);
      return Number.isFinite(n) ? Math.round(n) : 0;
    };

    const row = {
      id: submission.id || `algo-sub-${Date.now()}`,
      user_id: userId,
      problem_id: submission.problemId,
      problem_title: submission.problemTitle,
      level: submission.level,
      code: submission.code,
      score: safeInt(submission.score),
      passed: Boolean(submission.passed),
      passed_tests: safeInt(submission.passedTests),
      total_tests: safeInt(submission.totalTests),
      runtime_ms: safeInt(submission.runtimeMs),
      test_results: Array.isArray(submission.testResults) ? submission.testResults : [],
      // Cột là TIMESTAMPTZ: chuỗi giờ địa phương (vd. "14:05 21/10/2026") làm lưu thất bại, nên chuẩn hóa về ISO
      timestamp: /^\d{4}-\d{2}-\d{2}T/.test(submission.timestamp || "") ? submission.timestamp : new Date().toISOString(),
    };

    try {
      let { error } = await supabase.from("algorithm_submissions").upsert(row, { onConflict: "id" });

      // Nếu đề bài chưa được đồng bộ vào bảng algorithm_problems (lỗi khóa ngoại 23503), tự động bổ sung rồi lưu lại bài nộp
      if (
        error &&
        error.code === "23503" &&
        fallbackProblem &&
        (error.message || "").toLowerCase().includes("problem_id")
      ) {
        const syncedProblem = await this.upsertAlgorithmProblem(fallbackProblem);
        if (syncedProblem) {
          ({ error } = await supabase.from("algorithm_submissions").upsert(row, { onConflict: "id" }));
        }
      }

      if (error) {
        // Keep the database cause visible; FK/schema errors are not connectivity errors.
        console.warn("Supabase saveAlgorithmSubmission failed:", error.code, error.message);
      }
      return !error;
    } catch (e) {
      console.warn("Supabase saveAlgorithmSubmission error:", e);
      return false;
    }
  }

  public static async getAlgorithmSubmissions(userId: string): Promise<AlgorithmSubmission[] | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from("algorithm_submissions")
        .select("*")
        .eq("user_id", userId)
        .order("timestamp", { ascending: false });

      if (error || !data) return null;

      return data.map((s: any) => ({
        id: s.id,
        problemId: s.problem_id,
        problemTitle: s.problem_title,
        level: s.level,
        code: s.code,
        score: s.score,
        passed: s.passed,
        passedTests: s.passed_tests,
        totalTests: s.total_tests,
        runtimeMs: s.runtime_ms,
        testResults: s.test_results || [],
        timestamp: s.timestamp,
      }));
    } catch (e) {
      console.warn("Supabase getAlgorithmSubmissions error:", e);
      return null;
    }
  }

  // ===================== PRACTICE STATS (thống kê luyện tập) =====================

  /** Stable pagination: do not treat a failed page as a successful partial result. */
  private static async readActivityRows(table: string, columns: string, sinceIso?: string, userId?: string): Promise<any[]> {
    const client = getSupabase();
    if (!client) throw new Error("Không kết nối được dữ liệu bài nộp.");
    const rows: any[] = [];
    let total = Infinity;
    while (rows.length < total) {
      let query = client.from(table).select(columns, { count: "exact" });
      if (sinceIso) query = query.gte("timestamp", sinceIso);
      if (userId) query = query.eq("user_id", userId);
      const { data, error, count } = await query.order("timestamp", { ascending: false })
        .order("id", { ascending: false }).range(rows.length, rows.length + 499);
      if (error || !data) throw new Error(`Không tải được dữ liệu ${table}. Vui lòng tải lại.`);
      if (count !== null) total = count;
      if (!data.length) break;
      rows.push(...data);
    }
    return rows;
  }

  public static async getPracticeEvents(sinceIso: string): Promise<PracticeEvent[]> {
    const columns = "id,user_id,passed,score,total_tests,passed_tests,runtime_ms,timestamp";
    const [lessons, algos] = await Promise.all([
      this.readActivityRows("submissions", `${columns},lesson_id,practice_key`, sinceIso),
      this.readActivityRows("algorithm_submissions", `${columns},problem_id,problem_title`, sinceIso),
    ]);
    return newestActivities([
      ...lessons.map(row => submissionActivity(row, "lesson")),
      ...algos.map(row => submissionActivity(row, "algo")),
    ].filter((event): event is StudentActivity => event !== null));
  }

  /** All-time classroom lesson milestones and attempts; no code or test payloads. */
  public static async getClassTopicActivities(): Promise<StudentActivity[]> {
    const client = getSupabase();
    if (!client) throw new Error("Không kết nối được dữ liệu tiến độ.");
    const [submissions, progress] = await Promise.all([
      this.readActivityRows("submissions", "id,user_id,lesson_id,practice_key,passed,score,total_tests,passed_tests,timestamp"),
      (async () => {
        const rows: any[] = [];
        let total = Infinity;
        while (rows.length < total) {
          const { data, error, count } = await client.from("user_progress")
            .select("user_id,lesson_id,completed_at,score", { count: "exact" }).eq("completed", true)
            .order("user_id").order("lesson_id").range(rows.length, rows.length + 499);
          if (error || !data) throw new Error("Không tải được tiến độ chủ đề. Vui lòng thử lại.");
          if (count !== null) total = count;
          if (!data.length) break;
          rows.push(...data);
        }
        return rows;
      })(),
    ]);
    const events = submissions.map(row => submissionActivity(row, "lesson")).filter((e): e is StudentActivity => e !== null);
    for (const row of progress) {
      // Legacy completed rows can lack a date: count them, without inventing recent activity.
      const ts = Date.parse(row.completed_at);
      events.push({ id: `progress:${row.user_id}:${row.lesson_id}`, userId: row.user_id,
        kind: "lesson", type: "completion", itemId: row.lesson_id,
        ts: Number.isFinite(ts) ? ts : 0, ok: true, score: row.score || 0 });
    }
    return newestActivities(events);
  }

  public static async getStudentActivities(userId: string): Promise<StudentActivity[]> {
    const client = getSupabase();
    if (!client) throw new Error("Không kết nối được dữ liệu học sinh.");
    const columns = "id,user_id,passed,score,total_tests,passed_tests,runtime_ms,timestamp";
    const [lessons, algos, progress] = await Promise.all([
      this.readActivityRows("submissions", `${columns},lesson_id,practice_key`, undefined, userId),
      this.readActivityRows("algorithm_submissions", `${columns},problem_id,problem_title`, undefined, userId),
      client.from("user_progress").select("lesson_id,completed,completed_at,score").eq("user_id", userId).eq("completed", true),
    ]);
    if (progress.error) throw new Error("Không tải được tiến độ học. Vui lòng tải lại.");
    const events = [
      ...lessons.map(row => submissionActivity(row, "lesson")),
      ...algos.map(row => submissionActivity(row, "algo")),
    ].filter((event): event is StudentActivity => event !== null);
    for (const row of progress.data || []) {
      const ts = Date.parse(row.completed_at);
      if (Number.isFinite(ts)) events.push({ id: `progress:${row.lesson_id}`, userId, kind: "lesson", type: "completion", itemId: row.lesson_id, ts, ok: true, score: row.score || 0 });
    }
    return newestActivities(events);
  }

  public static async getSubmissionDetail(userId: string, kind: "lesson" | "algo", id: string) {
    const client = getSupabase();
    if (!client) throw new Error("Không kết nối được dữ liệu bài nộp.");
    const { data, error } = await client.from(kind === "lesson" ? "submissions" : "algorithm_submissions")
      .select("code,test_results").eq("id", id).eq("user_id", userId).single();
    if (error || !data) throw new Error("Không tải được chi tiết bài nộp. Vui lòng thử lại.");
    return { code: data.code as string | null, testResults: (data.test_results || []) as SubmissionResult["testResults"] };
  }

  // ===================== APP SETTINGS (cài đặt dùng chung) =====================

  /** Đọc một cài đặt dùng chung; trả về null nếu chưa có hoặc bảng `app_settings` chưa được tạo. */
  public static async getAppSetting(key: string): Promise<string | null> {
    const supabase = getSupabase();
    if (!supabase) return null;
    try {
      const { data, error } = await supabase.from("app_settings").select("value").eq("key", key).maybeSingle();
      if (error || !data) return null;
      return String(data.value);
    } catch {
      return null;
    }
  }

  public static async setAppSetting(key: string, value: string, updatedBy?: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;
    try {
      const { error } = await supabase.from("app_settings").upsert(
        { key, value, updated_by: updatedBy || null, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );
      if (error) {
        console.warn("Supabase setAppSetting error:", error);
        return false;
      }
      return true;
    } catch (e) {
      console.warn("Supabase setAppSetting error:", e);
      return false;
    }
  }

  // ===================== PERSONAL NOTES =====================

  public static async addNote(userId: string, note: Omit<PersonalNote, "id" | "createdAt" | "updatedAt">): Promise<PersonalNote | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const newId = `note-${Date.now()}`;
      const now = new Date().toISOString();

      const { error } = await supabase.from("personal_notes").insert({
        id: newId,
        user_id: userId,
        lesson_id: note.lessonId || null,
        lesson_title: note.lessonTitle || null,
        title: note.title,
        content: note.content,
        code_snippet: note.codeSnippet || null,
        tags: note.tags || [],
        created_at: now,
        updated_at: now,
      });

      if (error) return null;

      return {
        id: newId,
        lessonId: note.lessonId,
        lessonTitle: note.lessonTitle,
        title: note.title,
        content: note.content,
        codeSnippet: note.codeSnippet,
        tags: note.tags || [],
        createdAt: now,
        updatedAt: now,
      };
    } catch (e) {
      console.warn("Supabase addNote error:", e);
      return null;
    }
  }

  public static async updateNote(noteId: string, updates: Partial<PersonalNote>): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      const dbUpdates: any = {
        updated_at: new Date().toISOString(),
      };
      if (updates.title !== undefined) dbUpdates.title = updates.title;
      if (updates.content !== undefined) dbUpdates.content = updates.content;
      if (updates.codeSnippet !== undefined) dbUpdates.code_snippet = updates.codeSnippet;
      if (updates.tags !== undefined) dbUpdates.tags = updates.tags;

      const { error } = await supabase
        .from("personal_notes")
        .update(dbUpdates)
        .eq("id", noteId);

      return !error;
    } catch (e) {
      console.warn("Supabase updateNote error:", e);
      return false;
    }
  }

  public static async deleteNote(noteId: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      const { error } = await supabase.from("personal_notes").delete().eq("id", noteId);
      return !error;
    } catch (e) {
      console.warn("Supabase deleteNote error:", e);
      return false;
    }
  }

  // ===================== STUDY GROUPS & MESSAGES =====================

  public static async getStudyGroups(userId: string): Promise<StudyGroup[] | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const { data: groups, error } = await supabase.from("study_groups").select("*");
      if (error || !groups) return null;

      const { data: userMemberships } = await supabase
        .from("study_group_members")
        .select("group_id")
        .eq("user_id", userId);

      const joinedSet = new Set(userMemberships ? userMemberships.map((m: any) => m.group_id) : []);

      const { data: messages } = await supabase
        .from("group_messages")
        .select("*")
        .order("timestamp", { ascending: true });

      const messageMap: Record<string, GroupMessage[]> = {};
      if (messages) {
        messages.forEach((m: any) => {
          if (!messageMap[m.group_id]) messageMap[m.group_id] = [];
          messageMap[m.group_id].push({
            id: m.id,
            userId: m.user_id,
            userName: m.user_name,
            userAvatar: m.user_avatar,
            userRole: m.user_role,
            timestamp: m.timestamp,
            content: m.content,
            codeSnippet: m.code_snippet,
            likes: m.likes,
          });
        });
      }

      return groups.map((g: any) => ({
        id: g.id,
        name: g.name,
        description: g.description,
        category: g.category,
        memberCount: g.member_count,
        isJoined: joinedSet.has(g.id),
        teacherName: g.teacher_name,
        avatar: g.avatar,
        pinnedPost: g.pinned_title
          ? {
              title: g.pinned_title,
              content: g.pinned_content || "",
              author: g.pinned_author || "Giáo viên",
              date: g.pinned_date || "Hôm nay",
            }
          : undefined,
        messages: messageMap[g.id] || [],
      }));
    } catch (e) {
      console.warn("Supabase getStudyGroups error:", e);
      return null;
    }
  }

  public static async joinGroup(groupId: string, userId: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      await supabase.from("study_group_members").upsert({
        group_id: groupId,
        user_id: userId,
        joined_at: new Date().toISOString(),
      }, { onConflict: "group_id,user_id" });

      // Increment member count
      const { data: grp } = await supabase.from("study_groups").select("member_count").eq("id", groupId).single();
      if (grp) {
        await supabase.from("study_groups").update({ member_count: (grp.member_count || 1) + 1 }).eq("id", groupId);
      }
      return true;
    } catch (e) {
      console.warn("Supabase joinGroup error:", e);
      return false;
    }
  }

  public static async leaveGroup(groupId: string, userId: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      await supabase.from("study_group_members").delete().eq("group_id", groupId).eq("user_id", userId);
      const { data: grp } = await supabase.from("study_groups").select("member_count").eq("id", groupId).single();
      if (grp && grp.member_count > 1) {
        await supabase.from("study_groups").update({ member_count: grp.member_count - 1 }).eq("id", groupId);
      }
      return true;
    } catch (e) {
      console.warn("Supabase leaveGroup error:", e);
      return false;
    }
  }

  public static async addGroupMessage(
    groupId: string,
    message: {
      userId: string;
      userName: string;
      userAvatar: string;
      userRole: any;
      content: string;
      codeSnippet?: string;
    }
  ): Promise<GroupMessage | null> {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Không kết nối được nhóm học.");

    try {
      const msgId = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
      const now = new Date().toISOString();

      const { data, error } = await supabase.from("group_messages").insert({
        id: msgId,
        group_id: groupId,
        user_id: message.userId,
        user_name: message.userName,
        user_avatar: message.userAvatar,
        user_role: message.userRole,
        content: message.content,
        code_snippet: message.codeSnippet || null,
        likes: 0,
        timestamp: now,
      }).select("id,timestamp,user_role,user_name,user_avatar").single();

      if (error) {
        const message = error.message || "";
        if (/CHAT_(RATE_LIMIT|DUPLICATE|INVALID|BLOCKED):/.test(message)) throw new Error(message.replace(/^.*?CHAT_[A-Z_]+:\s*/, ""));
        throw new Error("Chưa gửi được tin nhắn. Vui lòng thử lại khi kết nối ổn định.");
      }

      return {
        id: msgId,
        userId: message.userId,
        userName: data.user_name,
        userAvatar: data.user_avatar,
        userRole: data.user_role,
        timestamp: data.timestamp,
        content: message.content,
        codeSnippet: message.codeSnippet,
        likes: 0,
        isLiked: false,
      };
    } catch (e) {
      console.warn("Supabase addGroupMessage error:", e);
      throw e;
    }
  }

  public static async likeGroupMessage(messageId: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      const { data: msg } = await supabase.from("group_messages").select("likes").eq("id", messageId).single();
      if (msg) {
        await supabase.from("group_messages").update({ likes: (msg.likes || 0) + 1 }).eq("id", messageId);
      }
      return true;
    } catch (e) {
      console.warn("Supabase likeGroupMessage error:", e);
      return false;
    }
  }

  // ===================== NOTIFICATIONS =====================

  public static async getNotifications(userId: string): Promise<NotificationItem[] | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("timestamp", { ascending: false });

      if (error || !data) return null;

      return data.map((n: any) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type,
        timestamp: n.timestamp,
        read: n.read,
        linkTab: n.link_tab,
      }));
    } catch (e) {
      console.warn("Supabase getNotifications error:", e);
      return null;
    }
  }

  public static async addNotification(userId: string, item: Omit<NotificationItem, "id" | "timestamp" | "read">): Promise<NotificationItem | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const newId = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
      const now = new Date().toISOString();

      const { error } = await supabase.from("notifications").insert({
        id: newId,
        user_id: userId,
        title: item.title,
        message: item.message,
        type: item.type || "system",
        read: false,
        link_tab: item.linkTab || null,
        timestamp: now,
      });

      if (error) return null;

      return {
        id: newId,
        title: item.title,
        message: item.message,
        type: item.type,
        timestamp: "Vừa xong",
        read: false,
        linkTab: item.linkTab,
      };
    } catch (e) {
      console.warn("Supabase addNotification error:", e);
      return null;
    }
  }

  public static async markNotificationRead(id: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      const { error } = await supabase.from("notifications").update({ read: true }).eq("id", id);
      return !error;
    } catch (e) {
      console.warn("Supabase markNotificationRead error:", e);
      return false;
    }
  }

  public static async clearNotifications(userId: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;

    try {
      const { error } = await supabase.from("notifications").delete().eq("user_id", userId);
      return !error;
    } catch (e) {
      console.warn("Supabase clearNotifications error:", e);
      return false;
    }
  }

  // ===================== ALGORITHM LEADERBOARD =====================

  public static async getAlgorithmLeaderboard(): Promise<AlgorithmLeaderboardEntry[] | null> {
    const supabase = getSupabase();
    if (!supabase) return null;

    try {
      const { data: users, error: userErr } = await supabase.from("users").select("*");
      if (userErr || !users) return null;

      const { data: subs, error: subErr } = await supabase.from("algorithm_submissions").select("*");
      if (subErr || !subs) return null;

      const userSubMap: Record<string, any[]> = {};
      subs.forEach((s: any) => {
        if (!userSubMap[s.user_id]) userSubMap[s.user_id] = [];
        userSubMap[s.user_id].push(s);
      });

      const entries: AlgorithmLeaderboardEntry[] = users.map((u: any) => {
        const uSubs = userSubMap[u.id] || [];
        const passedSubs = uSubs.filter((s: any) => s.passed);
        
        const solvedProblemIds = Array.from(new Set(passedSubs.map((s: any) => s.problem_id)));
        const primarySolved = Array.from(new Set(passedSubs.filter((s: any) => s.level === "primary").map((s: any) => s.problem_id))).length;
        const secondarySolved = Array.from(new Set(passedSubs.filter((s: any) => s.level === "secondary").map((s: any) => s.problem_id))).length;
        const solvedCount = solvedProblemIds.length;

        // Calculate score
        const totalScore = passedSubs.reduce((sum: number, s: any) => sum + (s.score || 0), 0);
        const accuracy = uSubs.length > 0 ? Math.round((passedSubs.length / uSubs.length) * 100) : 100;

        return {
          rank: 0,
          userId: u.id,
          fullName: u.full_name,
          username: u.username,
          avatar: u.avatar,
          grade: u.grade,
          level: "all" as const,
          totalScore: totalScore > 0 ? totalScore : (u.total_xp || 0),
          solvedCount,
          primarySolved,
          secondarySolved,
          accuracy,
        };
      });

      // Sort by totalScore desc, then solvedCount desc
      return entries
        .sort((a, b) => b.totalScore - a.totalScore || b.solvedCount - a.solvedCount || b.accuracy - a.accuracy)
        .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
    } catch (e) {
      console.warn("Supabase getAlgorithmLeaderboard error:", e);
      return null;
    }
  }
}
