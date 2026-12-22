-- ============================================================================
-- Nippongo — Migrasi 1: skema tabel
-- Dapat dijalankan pada project Supabase yang masih kosong.
-- ============================================================================

-- Fungsi pembantu: perbarui kolom updated_at
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- profil ---
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null default '' check (char_length(display_name) <= 50),
  avatar text not null default 'sakura' check (char_length(avatar) <= 30),
  role text not null default 'user' check (role in ('user', 'admin')),
  timezone text not null default 'Asia/Jakarta',
  total_xp integer not null default 0 check (total_xp >= 0),
  hearts integer not null default 5 check (hearts between 0 and 5),
  hearts_updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

create table public.user_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  daily_goal_xp integer not null default 30 check (daily_goal_xp between 10 and 500),
  sound_enabled boolean not null default true,
  show_romaji boolean not null default true,
  tts_enabled boolean not null default true,
  show_on_leaderboard boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_user_settings_updated before update on public.user_settings
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------- kurikulum ---
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '',
  jlpt_level text not null check (jlpt_level in ('N5', 'N4', 'N3', 'N2', 'N1')),
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_courses_updated before update on public.courses
  for each row execute function public.set_updated_at();

create table public.units (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '',
  kind text not null default 'mixed'
    check (kind in ('hiragana', 'katakana', 'vocabulary', 'grammar', 'kanji', 'reading', 'mixed')),
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_units_course on public.units (course_id, sort_order);
create trigger trg_units_updated before update on public.units
  for each row execute function public.set_updated_at();

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '',
  -- kartu materi yang ditampilkan sebelum latihan (array JSON, lihat src/types/content.ts)
  content jsonb not null default '[]'::jsonb check (jsonb_typeof(content) = 'array'),
  xp_reward integer not null default 20 check (xp_reward between 0 and 200),
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_lessons_unit on public.lessons (unit_id, sort_order);
create trigger trg_lessons_updated before update on public.lessons
  for each row execute function public.set_updated_at();

-- -------------------------------------------------- materi referensi -------
create table public.vocabulary (
  id uuid primary key default gen_random_uuid(),
  kanji text,
  hiragana text not null check (char_length(hiragana) between 1 and 60),
  romaji text not null default '',
  meaning text not null check (char_length(meaning) between 1 and 200),
  example_jp text not null default '',
  example_id text not null default '',
  category text not null default 'daily',
  jlpt_level text not null default 'N5' check (jlpt_level in ('N5', 'N4', 'N3', 'N2', 'N1')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index uq_vocabulary_word on public.vocabulary (hiragana, coalesce(kanji, ''));
create index idx_vocabulary_category on public.vocabulary (category);
create index idx_vocabulary_level on public.vocabulary (jlpt_level);
create trigger trg_vocabulary_updated before update on public.vocabulary
  for each row execute function public.set_updated_at();

create table public.grammar (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  title text not null check (char_length(title) between 1 and 160),
  pattern text not null default '',
  explanation text not null default '',
  notes text not null default '',
  -- [{ "jp": "...", "id": "...", "tokens": ["..."] }]
  examples jsonb not null default '[]'::jsonb check (jsonb_typeof(examples) = 'array'),
  jlpt_level text not null default 'N5' check (jlpt_level in ('N5', 'N4', 'N3', 'N2', 'N1')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_grammar_level on public.grammar (jlpt_level, sort_order);
create trigger trg_grammar_updated before update on public.grammar
  for each row execute function public.set_updated_at();

create table public.kanji (
  id uuid primary key default gen_random_uuid(),
  character text not null unique check (char_length(character) = 1),
  onyomi text not null default '',
  kunyomi text not null default '',
  meaning text not null check (char_length(meaning) between 1 and 200),
  stroke_count integer not null default 1 check (stroke_count between 1 and 40),
  example_word text not null default '',
  example_reading text not null default '',
  example_meaning text not null default '',
  example_sentence text not null default '',
  example_sentence_id text not null default '',
  jlpt_level text not null default 'N5' check (jlpt_level in ('N5', 'N4', 'N3', 'N2', 'N1')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_kanji_level on public.kanji (jlpt_level);
create trigger trg_kanji_updated before update on public.kanji
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- latihan --
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  type text not null check (type in (
    'multiple_choice', 'translate_jp_id', 'translate_id_jp', 'fill_blank', 'arrange_words',
    'match_pairs', 'hiragana_recognition', 'katakana_recognition', 'kanji_recognition',
    'grammar_correction', 'reading_comprehension', 'listening_comprehension')),
  -- cara pengguna menjawab: pilihan, ketik, susun kata, atau pasangkan
  input_mode text not null default 'choice' check (input_mode in ('choice', 'typing', 'arrange', 'match')),
  prompt text not null check (char_length(prompt) between 1 and 1000),
  prompt_extra text,
  audio_text text,
  -- jawaban kanonik (untuk typing/arrange) dan variasi yang diterima
  answer text,
  accepted_answers text[] not null default '{}',
  explanation text not null default '',
  difficulty smallint not null default 1 check (difficulty between 1 and 3),
  position integer not null default 0,
  vocabulary_id uuid references public.vocabulary (id) on delete set null,
  kanji_id uuid references public.kanji (id) on delete set null,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_exercises_lesson on public.exercises (lesson_id, position);
create index idx_exercises_vocab on public.exercises (vocabulary_id) where vocabulary_id is not null;
create index idx_exercises_kanji on public.exercises (kanji_id) where kanji_id is not null;
create trigger trg_exercises_updated before update on public.exercises
  for each row execute function public.set_updated_at();

create table public.exercise_options (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 300),
  is_correct boolean not null default false,
  position integer not null default 0,
  -- khusus input_mode = 'match'
  side text check (side in ('left', 'right')),
  pair_key text
);
create index idx_exercise_options_exercise on public.exercise_options (exercise_id, position);

-- ------------------------------------------------------- progres pengguna --
create table public.lesson_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  best_score integer not null default 0 check (best_score between 0 and 100),
  attempts integer not null default 0,
  xp_earned integer not null default 0,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index idx_lesson_progress_user_status on public.lesson_progress (user_id, status);
create index idx_lesson_progress_lesson on public.lesson_progress (lesson_id);

create table public.exercise_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  lesson_id uuid references public.lessons (id) on delete set null,
  activity_id uuid not null,
  mode text not null check (mode in ('lesson', 'practice')),
  is_correct boolean not null,
  answer jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, activity_id, exercise_id)
);
create index idx_attempts_user_created on public.exercise_attempts (user_id, created_at desc);
create index idx_attempts_exercise on public.exercise_attempts (exercise_id);
create index idx_attempts_lesson on public.exercise_attempts (lesson_id);

-- buku besar XP: satu-satunya sumber kebenaran untuk total & papan peringkat
create table public.user_xp (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount integer not null check (amount >= 0),
  source text not null check (source in ('lesson', 'practice', 'review', 'daily_challenge', 'achievement', 'heart_refill')),
  ref_id uuid,
  activity_date date not null,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index idx_user_xp_user_created on public.user_xp (user_id, created_at desc);
create index idx_user_xp_created on public.user_xp (created_at);
create index idx_user_xp_user_date on public.user_xp (user_id, activity_date);
-- satu hadiah tantangan harian per tantangan per hari
create unique index uq_user_xp_daily_challenge on public.user_xp (user_id, ref_id, activity_date)
  where source = 'daily_challenge';

create table public.user_streaks (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  last_activity_date date,
  updated_at timestamptz not null default now()
);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z0-9_]{2,40}$'),
  title text not null,
  description text not null default '',
  icon text not null default 'Trophy',
  xp_reward integer not null default 0 check (xp_reward between 0 and 1000),
  condition_type text not null check (condition_type in (
    'lessons_completed', 'total_xp', 'streak', 'unit_kind_completed',
    'vocab_learned', 'kanji_learned', 'course_completed')),
  threshold integer not null default 1 check (threshold >= 0),
  condition_ref text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_achievements_updated before update on public.achievements
  for each row execute function public.set_updated_at();

create table public.user_achievements (
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);
create index idx_user_achievements_user on public.user_achievements (user_id);

-- pengulangan berjarak (SM-2 sederhana)
create table public.spaced_repetition (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_type text not null check (item_type in ('vocabulary', 'kanji')),
  item_id uuid not null,
  ease_factor numeric(4, 2) not null default 2.50 check (ease_factor >= 1.30),
  interval_days integer not null default 0,
  repetitions integer not null default 0,
  review_count integer not null default 0,
  correct_count integer not null default 0,
  incorrect_count integer not null default 0,
  last_reviewed_at timestamptz,
  next_review_at timestamptz not null default now(),
  mastery text not null default 'new' check (mastery in ('new', 'learning', 'reviewing', 'mastered')),
  unique (user_id, item_type, item_id)
);
create index idx_srs_user_due on public.spaced_repetition (user_id, next_review_at);

create table public.daily_challenges (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text not null default '',
  target_type text not null check (target_type in ('xp', 'lessons', 'reviews')),
  target_value integer not null check (target_value > 0),
  xp_reward integer not null default 0 check (xp_reward between 0 and 500),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- log sinkronisasi: menjamin satu aktivitas (UUID dari klien) hanya diproses sekali
create table public.offline_sync_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  client_activity_id uuid not null,
  activity_type text not null check (activity_type in ('lesson', 'practice', 'review')),
  status text not null check (status in ('processed', 'rejected')),
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, client_activity_id)
);
create index idx_sync_logs_user_created on public.offline_sync_logs (user_id, created_at desc);
