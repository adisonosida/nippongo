"use client";
import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ErrorState, PageSkeleton } from "@/components/ui/misc";
import { ExercisePlayer } from "@/components/exercise/exercise-player";
import { NoHearts } from "@/components/shared/hearts-panel";
import { useQuery } from "@/hooks/use-query";
import { getLessonBundle, getPath } from "@/services/content";
import { useHearts, useLessonProgress, useStats } from "@/hooks/use-profile-data";
import { useSettings } from "@/hooks/use-settings";
import { orderLessons } from "@/lib/path";

function LessonInner() {
  const id = useSearchParams().get("id") ?? "";
  const bundle = useQuery(() => getLessonBundle(id), [id]);
  const path = useQuery(getPath, []);
  const { stats, loading: statsLoading } = useStats();
  const hearts = useHearts(stats);
  const { progress, loading: progLoading } = useLessonProgress();
  const { settings, loading: setLoading } = useSettings();

  if (!id) return <ErrorState message="Pelajaran tidak ditentukan." />;
  if (bundle.loading || statsLoading || progLoading || setLoading) return <PageSkeleton />;
  if (bundle.error || !bundle.data) return <ErrorState message={bundle.error ?? "Pelajaran tidak ditemukan."} onRetry={bundle.refetch} />;

  const { lesson, exercises } = bundle.data;
  if (!exercises.length) return <ErrorState message="Pelajaran ini belum memiliki soal." />;
  if (hearts.hearts <= 0) return <NoHearts nextHeartInMs={hearts.nextHeartInMs} />;

  let nextHref: string | null = null;
  if (path.data) {
    const ordered = orderLessons(path.data.courses, path.data.units, path.data.lessons);
    const i = ordered.findIndex((l) => l.id === id);
    if (i >= 0 && ordered[i + 1]) nextHref = `/lesson?id=${ordered[i + 1].id}`;
  }

  return (
    <ExercisePlayer
      key={id}
      mode="lesson"
      lessonId={id}
      title={lesson.title}
      cards={lesson.content}
      exercises={exercises}
      xpReward={lesson.xp_reward}
      initialHearts={hearts.hearts}
      showRomaji={settings.show_romaji}
      soundEnabled={settings.sound_enabled}
      ttsEnabled={settings.tts_enabled}
      alreadyCompleted={progress[id]?.status === "completed"}
      backHref="/path"
      nextHref={nextHref}
    />
  );
}

export default function LessonPage() {
  return <React.Suspense fallback={<PageSkeleton />}><LessonInner /></React.Suspense>;
}
