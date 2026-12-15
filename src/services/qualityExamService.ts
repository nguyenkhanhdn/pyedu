import { getSupabase } from "../lib/supabase";
import type { QualityExam, QualityExamSubmission } from "../types";

const EXAMS_KEY = "quality_exams:v1";
const SUBS_KEY = "quality_exam_submissions:v1";
const SUB_ROW_PREFIX = "quality_exam_sub:";
const LOCAL_EXAMS_KEY = "pyedu_quality_exams_v1";
const LOCAL_SUBS_KEY = "pyedu_quality_exam_submissions_v1";

function readLocal<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocal<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {}
}

async function readSupabaseList<T>(key: string): Promise<T[] | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("app_settings")
      .select("value")
      .eq("key", key)
      .maybeSingle();
    if (error || !data?.value) return null;
    const parsed = JSON.parse(String(data.value));
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function readSupabaseSubmissionRows(): Promise<QualityExamSubmission[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("app_settings")
      .select("key,value")
      .like("key", `${SUB_ROW_PREFIX}%`);
    if (error || !Array.isArray(data)) return [];
    const items: QualityExamSubmission[] = [];
    for (const row of data) {
      if (!row?.value) continue;
      try {
        const parsed = JSON.parse(String(row.value));
        if (parsed && typeof parsed.id === "string" && typeof parsed.examId === "string" && typeof parsed.userId === "string") {
          items.push(parsed as QualityExamSubmission);
        }
      } catch {}
    }
    return items;
  } catch {
    return [];
  }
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

function mergeById<T extends { id: string }>(...lists: T[][]): T[] {
  const map = new Map<string, T>();
  for (const list of lists) {
    for (const item of list) {
      if (item && typeof item.id === "string") {
        map.set(item.id, item);
      }
    }
  }
  return Array.from(map.values());
}

export const QualityExamService = {
  async loadExams(): Promise<QualityExam[]> {
    const local = readLocal<QualityExam>(LOCAL_EXAMS_KEY);
    const remote = await readSupabaseList<QualityExam>(EXAMS_KEY);
    const merged = remote ? mergeById(local, remote) : local;
    merged.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    writeLocal(LOCAL_EXAMS_KEY, merged);
    return merged;
  },

  async saveExams(exams: QualityExam[]): Promise<void> {
    writeLocal(LOCAL_EXAMS_KEY, exams);
    await writeSupabaseValue(EXAMS_KEY, exams);
  },

  async createExam(exam: QualityExam): Promise<QualityExam[]> {
    const current = await this.loadExams();
    const next = [exam, ...current.filter((e) => e.id !== exam.id)];
    await this.saveExams(next);
    return next;
  },

  async updateExamStatus(examId: string, status: "open" | "closed"): Promise<QualityExam[]> {
    const current = await this.loadExams();
    const next = current.map((e) => (e.id === examId ? { ...e, status } : e));
    await this.saveExams(next);
    return next;
  },

  async updateExamProblems(
    examId: string,
    problemIds: string[],
    selectionMode: "random" | "manual" = "manual"
  ): Promise<QualityExam[]> {
    const current = await this.loadExams();
    const next = current.map((e) =>
      e.id === examId ? { ...e, problemIds, selectionMode } : e
    );
    await this.saveExams(next);
    return next;
  },

  async deleteExam(examId: string): Promise<QualityExam[]> {
    const current = await this.loadExams();
    const next = current.filter((e) => e.id !== examId);
    await this.saveExams(next);
    return next;
  },

  async loadSubmissions(): Promise<QualityExamSubmission[]> {
    const local = readLocal<QualityExamSubmission>(LOCAL_SUBS_KEY);
    const [legacyRemote, individualRows] = await Promise.all([
      readSupabaseList<QualityExamSubmission>(SUBS_KEY),
      readSupabaseSubmissionRows(),
    ]);
    const merged = mergeById(local, legacyRemote || [], individualRows);
    merged.sort((a, b) => (b.submittedAt || "").localeCompare(a.submittedAt || ""));
    writeLocal(LOCAL_SUBS_KEY, merged);
    return merged;
  },

  async submitExam(
    sub: QualityExamSubmission
  ): Promise<{ submissions: QualityExamSubmission[]; synced: boolean }> {
    // Save immediately to localStorage backup
    const localBefore = readLocal<QualityExamSubmission>(LOCAL_SUBS_KEY);
    writeLocal(LOCAL_SUBS_KEY, [sub, ...localBefore.filter((s) => s.id !== sub.id)]);

    // Write each submission under its own unique row key so concurrent students never overwrite each other
    const synced = await writeSupabaseValue(`${SUB_ROW_PREFIX}${sub.id}`, sub);

    // Refresh merged list from both legacy array and per-submission rows
    const submissions = await this.loadSubmissions();
    return { submissions, synced };
  },
};
