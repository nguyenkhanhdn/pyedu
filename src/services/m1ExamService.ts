import { getSupabase } from "../lib/supabase";
import type { M1ExamSubmission } from "../data/m1Exams";

const SUB_ROW_PREFIX = "m1_exam_sub:";
const STATUS_KEY = "m1_exam_statuses:v1";
const LOCAL_SUBS_KEY = "pyedu_m1_exam_submissions_v1";
const LOCAL_STATUS_KEY = "pyedu_m1_exam_statuses_v1";

function readLocalSubs(): M1ExamSubmission[] {
  try {
    const raw = localStorage.getItem(LOCAL_SUBS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSubs(items: M1ExamSubmission[]): void {
  try {
    localStorage.setItem(LOCAL_SUBS_KEY, JSON.stringify(items));
  } catch {}
}

function readLocalStatuses(): Record<string, "open" | "closed"> {
  try {
    const raw = localStorage.getItem(LOCAL_STATUS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalStatuses(statuses: Record<string, "open" | "closed">): void {
  try {
    localStorage.setItem(LOCAL_STATUS_KEY, JSON.stringify(statuses));
  } catch {}
}

async function writeSupabaseValue(key: string, value: unknown): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  try {
    const { error } = await supabase.from("app_settings").upsert(
      { key, value: JSON.stringify(value), updated_at: new Date().toISOString() },
      { onConflict: "key" }
    );
    return !error;
  } catch {
    return false;
  }
}

function mergeById(lists: M1ExamSubmission[][]): M1ExamSubmission[] {
  const map = new Map<string, M1ExamSubmission>();
  for (const list of lists) {
    for (const item of list) {
      if (item && typeof item.id === "string") map.set(item.id, item);
    }
  }
  return Array.from(map.values()).sort((a, b) => (b.submittedAt || "").localeCompare(a.submittedAt || ""));
}

export const M1ExamService = {
  async loadStatuses(): Promise<Record<string, "open" | "closed">> {
    const local = readLocalStatuses();
    const supabase = getSupabase();
    if (!supabase) return local;
    try {
      const { data, error } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", STATUS_KEY)
        .maybeSingle();
      if (error || !data?.value) return local;
      const remote = JSON.parse(String(data.value));
      if (remote && typeof remote === "object") {
        const merged = { ...local, ...remote };
        writeLocalStatuses(merged);
        return merged;
      }
    } catch {}
    return local;
  },

  async setExamStatus(examId: string, status: "open" | "closed"): Promise<Record<string, "open" | "closed">> {
    const current = await this.loadStatuses();
    const next = { ...current, [examId]: status };
    writeLocalStatuses(next);
    await writeSupabaseValue(STATUS_KEY, next);
    return next;
  },

  async loadSubmissions(): Promise<M1ExamSubmission[]> {
    const local = readLocalSubs();
    const supabase = getSupabase();
    if (!supabase) return local;
    try {
      const { data, error } = await supabase
        .from("app_settings")
        .select("key,value")
        .like("key", `${SUB_ROW_PREFIX}%`);
      if (error || !Array.isArray(data)) return local;
      const remote: M1ExamSubmission[] = [];
      for (const row of data) {
        if (!row?.value) continue;
        try {
          const parsed = JSON.parse(String(row.value));
          if (parsed && typeof parsed.id === "string" && typeof parsed.examId === "string" && typeof parsed.userId === "string") {
            remote.push(parsed as M1ExamSubmission);
          }
        } catch {}
      }
      const merged = mergeById([local, remote]);
      writeLocalSubs(merged);
      return merged;
    } catch {
      return local;
    }
  },

  async submitExam(sub: M1ExamSubmission): Promise<{ submissions: M1ExamSubmission[]; synced: boolean }> {
    const localBefore = readLocalSubs();
    writeLocalSubs([sub, ...localBefore.filter((s) => s.id !== sub.id)]);
    const synced = await writeSupabaseValue(`${SUB_ROW_PREFIX}${sub.id}`, sub);
    const submissions = await this.loadSubmissions();
    return { submissions, synced };
  },
};
