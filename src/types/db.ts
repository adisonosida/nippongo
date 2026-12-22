import type { ExerciseType, InputMode, LessonCard, UnitKind } from "./content";

export type Role = "user" | "admin";

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  jlpt_level: "N5" | "N4" | "N3" | "N2" | "N1";
  sort_order: number;
  is_published: boolean;
}

export interface Unit {
  id: string;
  course_id: string;
  title: string;
  description: string;
  kind: UnitKind;
  sort_order: number;
  is_published: boolean;
}

export interface Lesson {
  id: string;
  unit_id: string;
  title: string;
  description: string;
  content?: LessonCard[];
  xp_reward: number;
  sort_order: number;
  is_published: boolean;
}

export interface Exercise {
  id: string;
  lesson_id: string;
  type: ExerciseType;
  input_mode: InputMode;
  prompt: string;
  prompt_extra: string | null;
  audio_text: string | null;
  answer: string | null;
  accepted_answers: string[];
  explanation: string;
  difficulty: 1 | 2 | 3;
  position: number;
  vocabulary_id: string | null;
  kanji_id: string | null;
  is_published: boolean;
}

export interface ExerciseOption {
  id: string;
  exercise_id: string;
  label: string;
  is_correct: boolean;
  position: number;
  side: "left" | "right" | null;
  pair_key: string | null;
}

export interface ExerciseWithOptions extends Exercise {
  options: ExerciseOption[];
}

export interface Vocabulary {
  id: string;
  kanji: string | null;
  hiragana: string;
  romaji: string;
  meaning: string;
  example_jp: string;
  example_id: string;
  category: string;
  jlpt_level: string;
}

export interface GrammarExampleRow {
  jp: string;
  id: string;
  tokens?: string[];
}

export interface Grammar {
  id: string;
  slug: string;
  title: string;
  pattern: string;
  explanation: string;
  notes: string;
  examples: GrammarExampleRow[];
  jlpt_level: string;
  sort_order: number;
}

export interface Kanji {
  id: string;
  character: string;
  onyomi: string;
  kunyomi: string;
  meaning: string;
  stroke_count: number;
  example_word: string;
  example_reading: string;
  example_meaning: string;
  example_sentence: string;
  example_sentence_id: string;
  jlpt_level: string;
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  xp_reward: number;
  condition_type: string;
  threshold: number;
  condition_ref: string | null;
  is_active: boolean;
}

export interface LessonProgress {
  lesson_id: string;
  status: "in_progress" | "completed";
  best_score: number;
  attempts: number;
  xp_earned: number;
  completed_at: string | null;
}

export interface SrsRow {
  id: string;
  item_type: "vocabulary" | "kanji";
  item_id: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  review_count: number;
  correct_count: number;
  incorrect_count: number;
  last_reviewed_at: string | null;
  next_review_at: string;
  mastery: "new" | "learning" | "reviewing" | "mastered";
}

export interface DailyChallengeStat {
  code: string;
  title: string;
  description: string;
  target_type: "xp" | "lessons" | "reviews";
  target_value: number;
  xp_reward: number;
  progress: number;
  completed: boolean;
}

/** Hasil RPC get_my_stats */
export interface MyStats {
  id: string;
  username: string;
  display_name: string;
  avatar: string;
  role: Role;
  timezone: string;
  hearts: number;
  hearts_updated_at: string;
  total_xp: number;
  xp_today: number;
  xp_week: number;
  streak: number;
  longest_streak: number;
  streak_active_today: boolean;
  lessons_completed: number;
  vocab_learned: number;
  kanji_learned: number;
  due_reviews: number;
  daily_goal_xp: number;
  today: string;
  activity_dates: string[];
  challenges: DailyChallengeStat[];
}

export interface UserSettings {
  user_id: string;
  daily_goal_xp: number;
  sound_enabled: boolean;
  show_romaji: boolean;
  tts_enabled: boolean;
  show_on_leaderboard: boolean;
}

/** Hasil RPC submit_activity / submit_review */
export interface ActivityResult {
  ok: boolean;
  rejected?: boolean;
  reason?: string;
  duplicate?: boolean;
  mode?: "lesson" | "practice" | "review";
  lesson_id?: string | null;
  total?: number;
  correct?: number;
  wrong?: number;
  score?: number;
  passed?: boolean;
  failed?: boolean;
  first_completion?: boolean;
  xp_earned?: number;
  xp_bonus?: number;
  total_xp?: number;
  hearts?: number;
  hearts_lost?: number;
  heart_refilled?: boolean;
  streak?: number;
  achievements?: { code: string; title: string; icon: string; xp: number }[];
  challenges?: { code: string; title: string; xp: number }[];
  results?: { exercise_id?: string; item_id?: string; correct: boolean }[];
}

export interface LeaderboardRow {
  rank: number;
  username: string;
  display_name: string;
  avatar: string;
  xp: number;
  is_me: boolean;
}
