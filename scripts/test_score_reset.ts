import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { SupabaseService } from "../src/services/supabaseService";
import { ApiService, LocalDataManager } from "../src/services/apiClient";
import type { User } from "../src/types";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

test("LocalDataManager.resetUserProgress clears all scoped caches and zeroes totalXp and weeklyXp", () => {
  globalThis.localStorage = createMemoryStorage();
  const uid = "usr-tankiet-test";
  const student: User = {
    id: uid,
    username: "tankiet",
    email: "tankiet@test.local",
    fullName: "Tan Kiet",
    avatar: "",
    grade: "10",
    role: "student",
    status: "active",
    totalXp: 0,
    weeklyXp: -8360,
    streakDays: 9,
    lastActiveDate: "2026-12-04",
    completedLessons: ["t1-l1", "t4-l2"],
    badges: ["first_step", "perfect_score"],
    dailyGoal: 20,
    reminderTime: "19:30",
    reminderEnabled: true,
  };
  LocalDataManager.saveUsers([student]);
  localStorage.setItem(`pyedu_offline_codes_${uid}`, JSON.stringify({ "t1-l1": "print(1)" }));
  localStorage.setItem(`pyedu_offline_subs_${uid}`, JSON.stringify([{ id: "s1" }]));
  localStorage.setItem(`pyedu_passed_practices_${uid}`, JSON.stringify(["t1-l1_p0"]));
  localStorage.setItem(`pyedu_algo_submissions_${uid}`, JSON.stringify([{ id: "a1", problemId: "p1", passed: true }]));
  localStorage.setItem(`pyedu_sample_views_${uid}`, JSON.stringify({ date: "2026-12-04", count: 2 }));

  const reset = LocalDataManager.resetUserProgress(uid);
  assert.ok(reset);
  assert.equal(reset.totalXp, 0);
  assert.equal(reset.weeklyXp, 0);
  assert.equal(reset.streakDays, 1);
  assert.deepEqual(reset.completedLessons, []);
  assert.deepEqual(reset.badges, []);

  assert.equal(localStorage.getItem(`pyedu_offline_codes_${uid}`), null);
  assert.equal(localStorage.getItem(`pyedu_offline_subs_${uid}`), null);
  assert.equal(localStorage.getItem(`pyedu_passed_practices_${uid}`), null);
  assert.equal(localStorage.getItem(`pyedu_algo_submissions_${uid}`), null);
  assert.equal(localStorage.getItem(`pyedu_sample_views_${uid}`), null);
});

test("SupabaseService.resetUserProgress deletes badges/sample_views, resets both XP columns, and fails when update hits 0 rows", async () => {
  globalThis.localStorage = createMemoryStorage();
  const calls: Array<{ method: string; path: string; body?: any }> = [];
  let simulateMissingUser = false;
  let simulateDeleteError = false;

  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    const method = (init?.method || "GET").toUpperCase();
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, path: url.pathname, body });

    if (method === "DELETE" && url.pathname.endsWith("/user_badges") && simulateDeleteError) {
      return Response.json({ message: "RLS denied" }, { status: 403 });
    }
    if (method === "PATCH" && url.pathname.endsWith("/users")) {
      if (simulateMissingUser) {
        return Response.json(null, { status: 200 });
      }
      return Response.json({ id: "usr-tankiet" }, { status: 200 });
    }
    return Response.json([], { status: 200 });
  };

  const ok = await SupabaseService.resetUserProgress("usr-tankiet");
  assert.equal(ok, true);
  assert.ok(calls.some((c) => c.method === "DELETE" && c.path.endsWith("/user_badges")));
  assert.ok(calls.some((c) => c.method === "DELETE" && c.path.endsWith("/app_settings")));
  const userPatch = calls.find((c) => c.method === "PATCH" && c.path.endsWith("/users"));
  assert.deepEqual(userPatch?.body, { total_xp: 0, weekly_xp: 0, streak_days: 1 });

  simulateMissingUser = true;
  assert.equal(await SupabaseService.resetUserProgress("usr-missing"), false);

  simulateMissingUser = false;
  simulateDeleteError = true;
  assert.equal(await SupabaseService.resetUserProgress("usr-tankiet"), false);
});

test("ApiService.adminResetUserProgress updates remote and returns fresh zeroed user even when absent from admin local cache", async () => {
  globalThis.localStorage = createMemoryStorage();
  const uid = "usr-1793622680754";
  const serverRow = {
    id: uid,
    username: "tankiet",
    email: "tankiet@school.edu.vn",
    full_name: "Tan Kiet",
    avatar: "",
    role: "student",
    status: "active",
    grade: "10A1",
    total_xp: 0,
    weekly_xp: -8360,
    streak_days: 4,
  };

  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    const method = (init?.method || "GET").toUpperCase();
    if (method === "PATCH" && url.pathname.endsWith("/users")) {
      const body = JSON.parse(String(init?.body || "{}"));
      serverRow.total_xp = body.total_xp ?? serverRow.total_xp;
      serverRow.weekly_xp = body.weekly_xp ?? serverRow.weekly_xp;
      serverRow.streak_days = body.streak_days ?? serverRow.streak_days;
      return Response.json({ id: uid }, { status: 200 });
    }
    if (method === "GET" && url.pathname.endsWith("/users")) {
      return Response.json(serverRow, { status: 200 });
    }
    return Response.json([], { status: 200 });
  };

  const updated = await ApiService.adminResetUserProgress(uid);
  assert.ok(updated);
  assert.equal(updated.id, uid);
  assert.equal(updated.totalXp, 0);
  assert.equal(updated.weeklyXp, 0);
  assert.equal(updated.streakDays, 1);
  assert.deepEqual(updated.completedLessons, []);
});

test("SupabaseService.recordSubmission persists XP once for newly completed lessons and skips duplicate XP", async () => {
  globalThis.localStorage = createMemoryStorage();
  let alreadyCompleted = false;
  let userRow = { total_xp: 0, weekly_xp: 0 };

  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    const method = (init?.method || "GET").toUpperCase();
    if (method === "GET" && url.pathname.endsWith("/user_progress")) {
      return Response.json(alreadyCompleted ? { completed: true } : null, { status: 200 });
    }
    if (method === "GET" && url.pathname.endsWith("/users")) {
      return Response.json(userRow, { status: 200 });
    }
    if (method === "PATCH" && url.pathname.endsWith("/users")) {
      const patch = JSON.parse(String(init?.body || "{}"));
      userRow = { total_xp: patch.total_xp, weekly_xp: patch.weekly_xp };
      return Response.json(userRow, { status: 200 });
    }
    return Response.json({}, { status: 200 });
  };

  const sub = {
    id: "sub-1",
    lessonId: "t4-l2",
    passed: true,
    score: 100,
    totalTests: 3,
    passedTests: 3,
    runtimeMs: 12,
    testResults: [],
    timestamp: "2026-12-04T14:20:00Z",
  };

  assert.equal(await SupabaseService.recordSubmission("usr-1", sub, true, 70), true);
  assert.deepEqual(userRow, { total_xp: 70, weekly_xp: 70 });

  alreadyCompleted = true;
  assert.equal(await SupabaseService.recordSubmission("usr-1", { ...sub, id: "sub-2" }, true, 70), true);
  assert.deepEqual(userRow, { total_xp: 70, weekly_xp: 70 });
});

test("UI & Context guards prevent stale guest lessons, fake algo XP, and negative weeklyXp after reset", () => {
  const adminSrc = fs.readFileSync(path.resolve("src/components/AdminDashboard.tsx"), "utf8");
  assert.match(adminSrc, /Điểm tuần XP/);
  assert.match(adminSrc, /Đưa XP về 0/);
  assert.match(adminSrc, /nextTotalXp === 0 && \(rawWeeklyXp === editingUser\.weeklyXp \|\| rawWeeklyXp < 0\)/);

  const ctxSrc = fs.readFileSync(path.resolve("src/context/AppContext.tsx"), "utf8");
  assert.match(ctxSrc, /currentUserRef/);
  assert.match(ctxSrc, /const prev = currentUserRef\.current;/);
  assert.match(ctxSrc, /if \(currentUser\) \{[\s\S]*?return false;\s*\}\s*if \(guestCompletedLessons\.includes/);
  assert.match(ctxSrc, /pyedu_algo_submissions_\$\{uid\}/);
  assert.match(ctxSrc, /const estimatedScore = safeTotalXp > 0 \? Math\.round\(safeTotalXp \* 0\.8\) : 0;/);
  assert.match(ctxSrc, /const estimatedSolved = safeTotalXp > 0 && completedCount > 0/);
  assert.doesNotMatch(ctxSrc, /safeTotalXp \* 0\.8 \|\| 50/);
});
