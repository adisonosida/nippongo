/**
 * Pengiriman hasil belajar ke server.
 * Online → RPC (server memeriksa jawaban & menghitung XP). Offline/jaringan gagal → antrean lokal ber-UUID.
 */
import { getSupabase } from "@/lib/supabase/client";
import { enqueueActivity } from "@/lib/offline/sync";
import { newUuid } from "@/lib/utils/date";
import type { ActivityResult } from "@/types/db";

export interface SubmitOutcome {
  activityId: string;
  queued: boolean;
  result?: ActivityResult;
}

const isNetwork = (e: unknown) => {
  const msg = String((e as { message?: string })?.message ?? e).toLowerCase();
  return !navigator.onLine || msg.includes("failed to fetch") || msg.includes("networkerror") || msg.includes("load failed") || msg.includes("network request failed") || msg.includes("abort");
};

export async function submitLessonOrPractice(args: {
  uid: string;
  mode: "lesson" | "practice";
  lessonId: string | null;
  answers: { exercise_id: string; answer: unknown }[];
  label: string;
  estimateXp: number;
  passed?: boolean;
}): Promise<SubmitOutcome> {
  const activityId = newUuid();
  const payload = {
    p_activity_id: activityId,
    p_mode: args.mode,
    p_lesson_id: args.lessonId,
    p_answers: args.answers,
    p_occurred_at: new Date().toISOString(),
  };
  const queue = async (): Promise<SubmitOutcome> => {
    await enqueueActivity(args.uid, args.mode, activityId, payload, {
      label: args.label, estimateXp: args.estimateXp, lessonId: args.lessonId ?? undefined, passed: args.passed,
    });
    return { activityId, queued: true };
  };
  if (!navigator.onLine) return queue();
  try {
    const { data, error } = await getSupabase().rpc("submit_activity", payload);
    if (error) throw error;
    return { activityId, queued: false, result: data as ActivityResult };
  } catch (e) {
    if (isNetwork(e)) return queue();
    throw e;
  }
}

export async function submitReview(args: {
  uid: string;
  items: { item_type: "vocabulary" | "kanji"; item_id: string; chosen_id: string }[];
  estimateXp: number;
}): Promise<SubmitOutcome> {
  const activityId = newUuid();
  const payload = { p_activity_id: activityId, p_items: args.items, p_occurred_at: new Date().toISOString() };
  const queue = async (): Promise<SubmitOutcome> => {
    await enqueueActivity(args.uid, "review", activityId, payload, { label: `Ulasan ${args.items.length} kartu`, estimateXp: args.estimateXp });
    return { activityId, queued: true };
  };
  if (!navigator.onLine) return queue();
  try {
    const { data, error } = await getSupabase().rpc("submit_review", payload);
    if (error) throw error;
    return { activityId, queued: false, result: data as ActivityResult };
  } catch (e) {
    if (isNetwork(e)) return queue();
    throw e;
  }
}
