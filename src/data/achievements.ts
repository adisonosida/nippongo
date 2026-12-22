export type AchievementCondition =
  | "lessons_completed"
  | "total_xp"
  | "streak"
  | "unit_kind_completed"
  | "vocab_learned"
  | "kanji_learned"
  | "course_completed";

export interface AchievementDef {
  code: string;
  title: string;
  description: string;
  icon: string;
  xp_reward: number;
  condition_type: AchievementCondition;
  threshold: number;
  condition_ref: string | null;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { code: "first_lesson", title: "Pelajaran Pertama", description: "Selesaikan pelajaran pertamamu.", icon: "Sprout", xp_reward: 10, condition_type: "lessons_completed", threshold: 1, condition_ref: null },
  { code: "ten_lessons", title: "Rajin Belajar", description: "Selesaikan 10 pelajaran.", icon: "BookOpenCheck", xp_reward: 30, condition_type: "lessons_completed", threshold: 10, condition_ref: null },
  { code: "xp_100", title: "100 XP Pertama", description: "Kumpulkan total 100 XP.", icon: "Zap", xp_reward: 10, condition_type: "total_xp", threshold: 100, condition_ref: null },
  { code: "xp_1000", title: "1.000 XP", description: "Kumpulkan total 1.000 XP.", icon: "Trophy", xp_reward: 50, condition_type: "total_xp", threshold: 1000, condition_ref: null },
  { code: "streak_3", title: "Tiga Hari Beruntun", description: "Belajar 3 hari berturut-turut.", icon: "Flame", xp_reward: 15, condition_type: "streak", threshold: 3, condition_ref: null },
  { code: "streak_7", title: "7 Hari Beruntun", description: "Belajar 7 hari berturut-turut.", icon: "Flame", xp_reward: 40, condition_type: "streak", threshold: 7, condition_ref: null },
  { code: "streak_30", title: "30 Hari Beruntun", description: "Belajar 30 hari berturut-turut.", icon: "Flame", xp_reward: 150, condition_type: "streak", threshold: 30, condition_ref: null },
  { code: "hiragana_master", title: "Master Hiragana", description: "Selesaikan semua pelajaran Hiragana.", icon: "Languages", xp_reward: 100, condition_type: "unit_kind_completed", threshold: 1, condition_ref: "hiragana" },
  { code: "katakana_master", title: "Master Katakana", description: "Selesaikan semua pelajaran Katakana.", icon: "Languages", xp_reward: 100, condition_type: "unit_kind_completed", threshold: 1, condition_ref: "katakana" },
  { code: "vocab_50", title: "50 Kosakata", description: "Pelajari 50 kosakata.", icon: "MessageSquareText", xp_reward: 30, condition_type: "vocab_learned", threshold: 50, condition_ref: null },
  { code: "vocab_100", title: "100 Kosakata", description: "Pelajari 100 kosakata.", icon: "MessageSquareText", xp_reward: 60, condition_type: "vocab_learned", threshold: 100, condition_ref: null },
  { code: "first_kanji", title: "Kanji Pertama", description: "Pelajari kanji pertamamu.", icon: "PenTool", xp_reward: 15, condition_type: "kanji_learned", threshold: 1, condition_ref: null },
  { code: "kanji_50", title: "50 Kanji", description: "Pelajari 50 kanji.", icon: "PenTool", xp_reward: 80, condition_type: "kanji_learned", threshold: 50, condition_ref: null },
  { code: "n5_beginner", title: "N5 Pemula", description: "Selesaikan seluruh kursus JLPT N5.", icon: "GraduationCap", xp_reward: 300, condition_type: "course_completed", threshold: 1, condition_ref: "n5" },
  { code: "n4_basic", title: "N4 Dasar", description: "Selesaikan seluruh kursus JLPT N4.", icon: "GraduationCap", xp_reward: 400, condition_type: "course_completed", threshold: 1, condition_ref: "n4" },
];

export interface DailyChallengeDef {
  code: string;
  title: string;
  description: string;
  target_type: "xp" | "lessons" | "reviews";
  target_value: number;
  xp_reward: number;
}

export const DAILY_CHALLENGES: DailyChallengeDef[] = [
  { code: "xp_30", title: "Raih 30 XP", description: "Kumpulkan 30 XP hari ini.", target_type: "xp", target_value: 30, xp_reward: 10 },
  { code: "lesson_1", title: "Satu Pelajaran", description: "Selesaikan 1 pelajaran hari ini.", target_type: "lessons", target_value: 1, xp_reward: 10 },
  { code: "review_10", title: "Ulas 10 Kartu", description: "Ulas 10 kosakata atau kanji hari ini.", target_type: "reviews", target_value: 10, xp_reward: 15 },
];
