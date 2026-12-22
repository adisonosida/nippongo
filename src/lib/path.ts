import type { Course, Lesson, LessonProgress, Unit } from "@/types/db";

export interface OrderedLesson extends Lesson {
  unit: Unit;
  course: Course;
  index: number;
}

/** Urutkan semua pelajaran: kursus → unit → pelajaran. */
export function orderLessons(courses: Course[], units: Unit[], lessons: Lesson[]): OrderedLesson[] {
  const out: OrderedLesson[] = [];
  const cs = [...courses].sort((a, b) => a.sort_order - b.sort_order);
  for (const c of cs) {
    const us = units.filter((u) => u.course_id === c.id).sort((a, b) => a.sort_order - b.sort_order);
    for (const u of us) {
      const ls = lessons.filter((l) => l.unit_id === u.id).sort((a, b) => a.sort_order - b.sort_order);
      for (const l of ls) out.push({ ...l, unit: u, course: c, index: out.length });
    }
  }
  return out;
}

export type LessonState = "completed" | "current" | "open" | "locked";

/**
 * Kunci pelajaran hanyalah panduan UX (bukan keamanan): pelajaran terbuka jika pelajaran sebelumnya
 * selesai, atau jika pelajaran setelahnya sudah pernah diselesaikan (tidak dikunci ulang).
 */
export function lessonStates(ordered: OrderedLesson[], progress: Record<string, LessonProgress>): Record<string, LessonState> {
  const done = (id: string) => progress[id]?.status === "completed";
  const states: Record<string, LessonState> = {};
  // Setiap kursus (N5, N4, …) punya urutan sendiri: pelajar yang sudah menguasai N5 boleh langsung memulai N4.
  const byCourse = new Map<string, OrderedLesson[]>();
  for (const l of ordered) byCourse.set(l.course.id, [...(byCourse.get(l.course.id) ?? []), l]);
  for (const list of byCourse.values()) {
    const lastDone = list.reduce((m, l, i) => (done(l.id) ? i : m), -1);
    list.forEach((l, i) => {
      if (done(l.id)) states[l.id] = "completed";
      else if (i <= lastDone + 1) states[l.id] = i === lastDone + 1 ? "current" : "open";
      else states[l.id] = "locked";
    });
  }
  return states;
}

export function nextLesson(ordered: OrderedLesson[], progress: Record<string, LessonProgress>): OrderedLesson | null {
  return ordered.find((l) => progress[l.id]?.status !== "completed") ?? null;
}

export const UNIT_KIND_LABEL: Record<string, string> = {
  hiragana: "Hiragana", katakana: "Katakana", vocabulary: "Kosakata", grammar: "Tata Bahasa", kanji: "Kanji", reading: "Membaca", mixed: "Campuran",
};
