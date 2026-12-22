-- ============================================================================
-- Nippongo — schema.sql (GABUNGAN otomatis dari supabase/migrations/*.sql)
-- Jalankan SEKALI pada project Supabase yang masih kosong (SQL Editor → New query).
-- Dihasilkan oleh: npm run db:schema
-- ============================================================================

-- >>>>>>>>>> 20261201000001_schema.sql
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


-- >>>>>>>>>> 20261201000002_functions.sql
-- ============================================================================
-- Nippongo — Migrasi 2: fungsi, trigger, dan logika gamifikasi di sisi server
--
-- Prinsip keamanan:
--   * Klien TIDAK pernah menulis langsung ke tabel progres/XP/streak/hati.
--   * Semua perhitungan dilakukan di fungsi SECURITY DEFINER berikut.
--   * Jawaban diperiksa ulang di server; skor dari klien tidak dipercaya.
--
-- Aturan XP (konstanta di bawah, ubah di sini bila perlu):
--   Pelajaran : 2 XP / jawaban benar + bonus pelajaran (lessons.xp_reward) + 5 XP jika sempurna
--               Pengulangan pelajaran yang sudah selesai hanya memberi 25% XP.
--   Latihan   : 1 XP / jawaban benar, maks 30 XP per hari.
--   Ulasan    : 2 XP / kartu benar, maks 60 XP per hari.
--   Hati      : maks 5; pulih 1 hati / 30 menit; latihan >=80% benar (min. 8 soal)
--               memulihkan 1 hati (maks 5 kali per hari).
-- ============================================================================

-- ------------------------------------------------------------- utilitas ----
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

-- Normalisasi jawaban ketikan (NFKC, huruf kecil, buang spasi & tanda baca umum).
-- HARUS identik dengan normalizeAnswer() di src/lib/exercise/check.ts.
create or replace function public.normalize_answer(t text) returns text
language sql immutable set search_path = public as $$
  select lower(regexp_replace(normalize(coalesce(t, ''), NFKC), '[\s。、.,!?''’-]', '', 'g'));
$$;

-- Periksa jawaban pengguna terhadap kunci di database.
create or replace function public.check_answer(p_exercise_id uuid, p_answer jsonb) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare
  ex public.exercises%rowtype;
  v_norm text;
  v_n integer;
begin
  select * into ex from public.exercises where id = p_exercise_id;
  if not found or p_answer is null or jsonb_typeof(p_answer) <> 'object' then
    return false;
  end if;

  if ex.input_mode = 'choice' then
    return exists (
      select 1 from public.exercise_options o
      where o.exercise_id = ex.id and o.is_correct and o.id::text = (p_answer ->> 'option_id')
    );

  elsif ex.input_mode = 'typing' then
    v_norm := public.normalize_answer(p_answer ->> 'text');
    if v_norm = '' then return false; end if;
    return v_norm = public.normalize_answer(ex.answer)
      or exists (select 1 from unnest(ex.accepted_answers) a where public.normalize_answer(a) = v_norm);

  elsif ex.input_mode = 'arrange' then
    if jsonb_typeof(p_answer -> 'tokens') <> 'array' then return false; end if;
    v_norm := public.normalize_answer(
      (select string_agg(t.token, '' order by t.ord)
         from jsonb_array_elements_text(p_answer -> 'tokens') with ordinality as t(token, ord)));
    if v_norm = '' then return false; end if;
    return v_norm = public.normalize_answer(ex.answer)
      or exists (select 1 from unnest(ex.accepted_answers) a where public.normalize_answer(a) = v_norm);

  elsif ex.input_mode = 'match' then
    if jsonb_typeof(p_answer -> 'pairs') <> 'array' then return false; end if;
    select count(*) into v_n from public.exercise_options where exercise_id = ex.id and side = 'left';
    if v_n = 0 or jsonb_array_length(p_answer -> 'pairs') <> v_n then return false; end if;
    return coalesce((
      select count(distinct l.id) = v_n and count(distinct r.id) = v_n and bool_and(l.pair_key = r.pair_key)
      from jsonb_array_elements(p_answer -> 'pairs') as pr(p)
      join public.exercise_options l
        on l.id::text = (pr.p ->> 0) and l.exercise_id = ex.id and l.side = 'left'
      join public.exercise_options r
        on r.id::text = (pr.p ->> 1) and r.exercise_id = ex.id and r.side = 'right'
    ), false);
  end if;
  return false;
end;
$$;

-- --------------------------------------------------------------- hati ------
-- Pulihkan hati berdasarkan waktu (1 hati / 30 menit) dan kembalikan jumlah hati terbaru.
create or replace function public._refresh_hearts(p_user uuid) returns integer
language plpgsql security definer set search_path = public as $$
declare
  v_h integer;
  v_t timestamptz;
  v_gain integer;
begin
  select hearts, hearts_updated_at into v_h, v_t from public.profiles where id = p_user for update;
  if not found then return 0; end if;
  if v_h >= 5 then return 5; end if;
  v_gain := floor(extract(epoch from (now() - v_t)) / 1800)::integer;
  if v_gain > 0 then
    v_h := least(5, v_h + v_gain);
    update public.profiles
       set hearts = v_h,
           hearts_updated_at = case when v_h >= 5 then now() else v_t + (v_gain * interval '30 minutes') end
     where id = p_user;
  end if;
  return v_h;
end;
$$;

-- ------------------------------------------------- pengulangan berjarak ----
-- SM-2 sederhana. Kualitas: benar = 4, salah = 1.
--  * Jawaban salah  : repetisi di-reset, ulang besok, ease turun.
--  * Jawaban benar  : jadwal maju HANYA jika kartu sudah jatuh tempo (atau baru), agar beberapa
--                     latihan untuk kata yang sama dalam satu pelajaran tidak melipatgandakan interval.
create or replace function public._srs_apply(
  p_user uuid, p_type text, p_item uuid, p_correct boolean, p_now timestamptz
) returns void
language plpgsql security definer set search_path = public as $$
declare
  r public.spaced_repetition%rowtype;
  q integer := case when p_correct then 4 else 1 end;
  v_ease numeric;
  v_int integer;
  v_rep integer;
begin
  select * into r from public.spaced_repetition
   where user_id = p_user and item_type = p_type and item_id = p_item for update;
  if not found then
    insert into public.spaced_repetition (user_id, item_type, item_id, next_review_at)
    values (p_user, p_type, p_item, p_now)
    returning * into r;
  end if;

  if p_correct and r.review_count > 0 and r.next_review_at > p_now then
    update public.spaced_repetition
       set review_count = review_count + 1, correct_count = correct_count + 1, last_reviewed_at = p_now
     where id = r.id;
    return;
  end if;

  v_ease := r.ease_factor;
  v_int := r.interval_days;
  v_rep := r.repetitions;
  if p_correct then
    if v_rep = 0 then v_int := 1;
    elsif v_rep = 1 then v_int := 6;
    else v_int := greatest(1, round(v_int * v_ease)::integer);
    end if;
    v_rep := v_rep + 1;
  else
    v_rep := 0;
    v_int := 1;
  end if;
  v_ease := greatest(1.30, v_ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));

  update public.spaced_repetition set
    ease_factor = v_ease,
    interval_days = v_int,
    repetitions = v_rep,
    review_count = review_count + 1,
    correct_count = correct_count + (case when p_correct then 1 else 0 end),
    incorrect_count = incorrect_count + (case when p_correct then 0 else 1 end),
    last_reviewed_at = p_now,
    next_review_at = p_now + (v_int * interval '1 day'),
    mastery = case when v_int >= 21 then 'mastered' when v_int >= 6 then 'reviewing' else 'learning' end
  where id = r.id;
end;
$$;

-- ----------------------------------------------------------------- streak --
create or replace function public._touch_streak(p_user uuid, p_date date) returns integer
language plpgsql security definer set search_path = public as $$
declare
  s public.user_streaks%rowtype;
  v_cur integer;
begin
  select * into s from public.user_streaks where user_id = p_user for update;
  if not found then
    insert into public.user_streaks (user_id, current_streak, longest_streak, last_activity_date)
    values (p_user, 1, 1, p_date);
    return 1;
  end if;
  if s.last_activity_date is null or p_date > s.last_activity_date then
    if s.last_activity_date is not null and p_date = s.last_activity_date + 1 then
      v_cur := s.current_streak + 1;
    else
      v_cur := 1;
    end if;
    update public.user_streaks
       set current_streak = v_cur,
           longest_streak = greatest(longest_streak, v_cur),
           last_activity_date = p_date,
           updated_at = now()
     where user_id = p_user;
    return v_cur;
  end if;
  return s.current_streak;
end;
$$;

-- ------------------------------------------------- tantangan & achievement -
create or replace function public._award_challenges(p_user uuid, p_date date) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  c record;
  v_xp integer;
  v_lessons integer;
  v_reviews integer;
  v_prog integer;
  v_n integer;
  v_out jsonb := '[]'::jsonb;
begin
  select coalesce(sum(amount) filter (where source in ('lesson', 'practice', 'review')), 0),
         coalesce(count(*) filter (where source = 'lesson'), 0),
         coalesce(sum((meta ->> 'items')::integer) filter (where source = 'review'), 0)
    into v_xp, v_lessons, v_reviews
    from public.user_xp where user_id = p_user and activity_date = p_date;

  for c in select * from public.daily_challenges where is_active loop
    v_prog := case c.target_type when 'xp' then v_xp when 'lessons' then v_lessons else v_reviews end;
    if v_prog >= c.target_value then
      insert into public.user_xp (user_id, amount, source, ref_id, activity_date, meta)
      values (p_user, c.xp_reward, 'daily_challenge', c.id, p_date, jsonb_build_object('code', c.code))
      on conflict (user_id, ref_id, activity_date) where source = 'daily_challenge' do nothing;
      get diagnostics v_n = row_count;
      if v_n > 0 then
        v_out := v_out || jsonb_build_object('code', c.code, 'title', c.title, 'xp', c.xp_reward);
      end if;
    end if;
  end loop;
  return v_out;
end;
$$;

create or replace function public._award_achievements(p_user uuid, p_date date) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  a record;
  v_ok boolean;
  v_val bigint;
  v_new jsonb := '[]'::jsonb;
  v_pass integer;
  v_found boolean;
begin
  for v_pass in 1..3 loop
    v_found := false;
    for a in
      select * from public.achievements ac
       where ac.is_active
         and not exists (select 1 from public.user_achievements ua
                          where ua.user_id = p_user and ua.achievement_id = ac.id)
    loop
      v_ok := false;
      if a.condition_type = 'lessons_completed' then
        select count(*) into v_val from public.lesson_progress where user_id = p_user and status = 'completed';
        v_ok := v_val >= a.threshold;
      elsif a.condition_type = 'total_xp' then
        select coalesce(sum(amount), 0) into v_val from public.user_xp where user_id = p_user;
        v_ok := v_val >= a.threshold;
      elsif a.condition_type = 'streak' then
        select coalesce(max(longest_streak), 0) into v_val from public.user_streaks where user_id = p_user;
        v_ok := v_val >= a.threshold;
      elsif a.condition_type = 'vocab_learned' then
        select count(*) into v_val from public.spaced_repetition
         where user_id = p_user and item_type = 'vocabulary' and correct_count >= 1;
        v_ok := v_val >= a.threshold;
      elsif a.condition_type = 'kanji_learned' then
        select count(*) into v_val from public.spaced_repetition
         where user_id = p_user and item_type = 'kanji' and correct_count >= 1;
        v_ok := v_val >= a.threshold;
      elsif a.condition_type = 'unit_kind_completed' then
        v_ok := exists (select 1 from public.lessons l join public.units u on u.id = l.unit_id
                         where u.kind = a.condition_ref and u.is_published and l.is_published)
          and not exists (select 1 from public.lessons l join public.units u on u.id = l.unit_id
                           where u.kind = a.condition_ref and u.is_published and l.is_published
                             and not exists (select 1 from public.lesson_progress lp
                                              where lp.user_id = p_user and lp.lesson_id = l.id and lp.status = 'completed'));
      elsif a.condition_type = 'course_completed' then
        v_ok := exists (select 1 from public.lessons l join public.units u on u.id = l.unit_id
                          join public.courses c on c.id = u.course_id
                         where c.slug = a.condition_ref and c.is_published and u.is_published and l.is_published)
          and not exists (select 1 from public.lessons l join public.units u on u.id = l.unit_id
                           join public.courses c on c.id = u.course_id
                           where c.slug = a.condition_ref and c.is_published and u.is_published and l.is_published
                             and not exists (select 1 from public.lesson_progress lp
                                              where lp.user_id = p_user and lp.lesson_id = l.id and lp.status = 'completed'));
      end if;

      if v_ok then
        insert into public.user_achievements (user_id, achievement_id) values (p_user, a.id)
        on conflict do nothing;
        if a.xp_reward > 0 then
          insert into public.user_xp (user_id, amount, source, ref_id, activity_date, meta)
          values (p_user, a.xp_reward, 'achievement', a.id, p_date, jsonb_build_object('code', a.code));
        end if;
        v_new := v_new || jsonb_build_object('code', a.code, 'title', a.title, 'icon', a.icon, 'xp', a.xp_reward);
        v_found := true;
      end if;
    end loop;
    exit when not v_found;
  end loop;
  return v_new;
end;
$$;

-- ------------------------------------------------------- pengguna baru -----
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_base text;
  v_username text;
  v_display text;
  v_tz text;
  v_try integer := 0;
begin
  v_display := left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
                             split_part(coalesce(new.email, 'pengguna'), '@', 1)), 50);
  v_base := lower(regexp_replace(
    coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(coalesce(new.email, ''), '@', 1)),
    '[^a-zA-Z0-9_]', '', 'g'));
  if char_length(v_base) < 3 then
    v_base := 'user' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;
  v_base := left(v_base, 20);
  v_username := v_base;
  while exists (select 1 from public.profiles where username = v_username) loop
    v_try := v_try + 1;
    if v_try > 20 then
      v_username := 'user' || substr(md5(new.id::text), 1, 12);
      exit;
    end if;
    v_username := left(v_base, 15) || (floor(random() * 90000) + 10000)::integer::text;
  end loop;

  v_tz := coalesce(nullif(new.raw_user_meta_data ->> 'timezone', ''), 'Asia/Jakarta');
  if not exists (select 1 from pg_timezone_names where name = v_tz) then
    v_tz := 'Asia/Jakarta';
  end if;

  -- role SELALU 'user' (metadata dari klien diabaikan)
  insert into public.profiles (id, username, display_name, timezone, role)
  values (new.id, v_username, v_display, v_tz, 'user');
  insert into public.user_settings (user_id) values (new.id);
  insert into public.user_streaks (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================================
-- RPC: mengirim hasil pelajaran / latihan
-- =========================================================================
create or replace function public.submit_activity(
  p_activity_id uuid,
  p_mode text,
  p_lesson_id uuid,
  p_answers jsonb,
  p_occurred_at timestamptz default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_prof public.profiles%rowtype;
  v_now timestamptz := now();
  v_occurred timestamptz;
  v_date date;
  v_existing jsonb;
  v_hearts integer;
  v_hearts_start integer;
  v_lost integer := 0;
  v_ans record;
  v_ex public.exercises%rowtype;
  v_exid uuid;
  v_correct boolean;
  v_seen uuid[] := '{}';
  v_total integer := 0;
  v_right integer := 0;
  v_wrong integer := 0;
  v_failed boolean := false;
  v_results jsonb := '[]'::jsonb;
  v_lesson public.lessons%rowtype;
  v_lesson_total integer := 0;
  v_complete boolean := false;
  v_first boolean := false;
  v_score integer := 0;
  v_xp integer := 0;
  v_xp_lesson integer := 0;
  v_xp_practice_today integer := 0;
  v_refill boolean := false;
  v_refills_today integer := 0;
  v_streak integer;
  v_post_ch jsonb := '[]'::jsonb;
  v_post_ac jsonb := '[]'::jsonb;
  v_ledger_before bigint;
  v_ledger_after bigint;
  v_result jsonb;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_mode is null or p_mode not in ('lesson', 'practice') then
    raise exception 'invalid_mode' using errcode = '22023';
  end if;
  if p_activity_id is null then
    raise exception 'invalid_activity_id' using errcode = '22023';
  end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'array'
     or jsonb_array_length(p_answers) = 0 or jsonb_array_length(p_answers) > 60 then
    raise exception 'invalid_answers' using errcode = '22023';
  end if;

  -- kunci baris profil: menserialkan semua aktivitas satu pengguna
  select * into v_prof from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;

  -- idempotensi: aktivitas yang sama tidak boleh diproses dua kali
  select result into v_existing from public.offline_sync_logs
   where user_id = v_uid and client_activity_id = p_activity_id;
  if found then
    return v_existing || jsonb_build_object('duplicate', true);
  end if;

  v_occurred := least(v_now, greatest(coalesce(p_occurred_at, v_now), v_now - interval '3 days'));
  v_date := (v_occurred at time zone v_prof.timezone)::date;
  v_hearts := public._refresh_hearts(v_uid);
  v_hearts_start := v_hearts;
  select coalesce(sum(amount), 0) into v_ledger_before from public.user_xp where user_id = v_uid;

  if p_mode = 'lesson' then
    select l.* into v_lesson from public.lessons l
      join public.units u on u.id = l.unit_id
      join public.courses c on c.id = u.course_id
     where l.id = p_lesson_id and l.is_published and u.is_published and c.is_published;
    if not found then
      raise exception 'lesson_not_found' using errcode = 'P0002';
    end if;
    if v_hearts <= 0 then
      v_result := jsonb_build_object('ok', false, 'rejected', true, 'reason', 'no_hearts',
                                     'mode', p_mode, 'hearts', 0);
      insert into public.offline_sync_logs (user_id, client_activity_id, activity_type, status, result)
      values (v_uid, p_activity_id, 'lesson', 'rejected', v_result);
      return v_result;
    end if;
  end if;

  -- evaluasi jawaban berurutan (hanya jawaban percobaan pertama per soal yang dihitung)
  for v_ans in
    select (e.value ->> 'exercise_id') as ex_id, (e.value -> 'answer') as answer
      from jsonb_array_elements(p_answers) with ordinality as e(value, ord)
     order by e.ord
  loop
    exit when v_failed;
    begin
      v_exid := v_ans.ex_id::uuid;
    exception when others then
      continue;
    end;
    continue when v_exid = any (v_seen);

    select e.* into v_ex from public.exercises e
      join public.lessons l on l.id = e.lesson_id
      join public.units u on u.id = l.unit_id
      join public.courses c on c.id = u.course_id
     where e.id = v_exid and e.is_published and l.is_published and u.is_published and c.is_published;
    if not found then continue; end if;
    if p_mode = 'lesson' and v_ex.lesson_id <> p_lesson_id then continue; end if;

    v_correct := public.check_answer(v_exid, v_ans.answer);
    v_seen := v_seen || v_exid;
    v_total := v_total + 1;
    v_results := v_results || jsonb_build_object('exercise_id', v_exid, 'correct', v_correct);

    if v_correct then
      v_right := v_right + 1;
    else
      v_wrong := v_wrong + 1;
      if p_mode = 'lesson' then
        v_hearts := greatest(0, v_hearts - 1);
        v_lost := v_lost + 1;
        if v_hearts = 0 then v_failed := true; end if;
      end if;
    end if;

    insert into public.exercise_attempts (user_id, exercise_id, lesson_id, activity_id, mode, is_correct, answer, created_at)
    values (v_uid, v_exid, v_ex.lesson_id, p_activity_id, p_mode, v_correct, v_ans.answer, v_occurred)
    on conflict (user_id, activity_id, exercise_id) do nothing;

    if v_ex.vocabulary_id is not null then
      perform public._srs_apply(v_uid, 'vocabulary', v_ex.vocabulary_id, v_correct, v_now);
    end if;
    if v_ex.kanji_id is not null then
      perform public._srs_apply(v_uid, 'kanji', v_ex.kanji_id, v_correct, v_now);
    end if;
  end loop;

  if v_total = 0 then
    raise exception 'no_valid_answers' using errcode = '22023';
  end if;
  v_score := round(100.0 * v_right / v_total)::integer;

  if p_mode = 'lesson' then
    select count(*) into v_lesson_total from public.exercises where lesson_id = p_lesson_id and is_published;
    v_complete := (not v_failed) and v_total >= v_lesson_total;
    select not exists (select 1 from public.lesson_progress
                        where user_id = v_uid and lesson_id = p_lesson_id and status = 'completed')
      into v_first;

    if v_complete then
      v_xp_lesson := v_right * 2 + v_lesson.xp_reward + (case when v_wrong = 0 then 5 else 0 end);
      v_xp := case when v_first then v_xp_lesson else floor(v_xp_lesson * 0.25)::integer end;
    end if;

    insert into public.lesson_progress (user_id, lesson_id, status, best_score, attempts, xp_earned, completed_at)
    values (v_uid, p_lesson_id, case when v_complete then 'completed' else 'in_progress' end,
            case when v_complete then v_score else 0 end, 1, v_xp,
            case when v_complete then v_occurred end)
    on conflict (user_id, lesson_id) do update set
      attempts = public.lesson_progress.attempts + 1,
      best_score = case when v_complete then greatest(public.lesson_progress.best_score, excluded.best_score)
                        else public.lesson_progress.best_score end,
      status = case when public.lesson_progress.status = 'completed' or excluded.status = 'completed'
                    then 'completed' else 'in_progress' end,
      completed_at = coalesce(public.lesson_progress.completed_at, excluded.completed_at),
      xp_earned = public.lesson_progress.xp_earned + excluded.xp_earned,
      updated_at = now();

    if v_xp > 0 then
      insert into public.user_xp (user_id, amount, source, ref_id, activity_date, meta, created_at)
      values (v_uid, v_xp, 'lesson', p_lesson_id, v_date,
              jsonb_build_object('correct', v_right, 'total', v_total, 'first', v_first), v_occurred);
    end if;
  else
    -- mode latihan: tanpa pengurangan hati, XP kecil dengan batas harian
    select coalesce(sum(amount), 0) into v_xp_practice_today
      from public.user_xp where user_id = v_uid and source = 'practice' and activity_date = v_date;
    v_xp := least(v_right, greatest(0, 30 - v_xp_practice_today));
    if v_xp > 0 then
      insert into public.user_xp (user_id, amount, source, activity_date, meta, created_at)
      values (v_uid, v_xp, 'practice', v_date, jsonb_build_object('correct', v_right, 'total', v_total), v_occurred);
    end if;
    if v_total >= 8 and v_right * 100 >= v_total * 80 and v_hearts < 5 then
      select count(*) into v_refills_today from public.user_xp
       where user_id = v_uid and source = 'heart_refill' and activity_date = v_date;
      if v_refills_today < 5 then
        v_refill := true;
        v_hearts := v_hearts + 1;
        insert into public.user_xp (user_id, amount, source, activity_date, meta, created_at)
        values (v_uid, 0, 'heart_refill', v_date, '{}'::jsonb, v_occurred);
      end if;
    end if;
  end if;

  -- streak, tantangan harian, achievement
  if v_xp > 0 or v_complete then
    v_streak := public._touch_streak(v_uid, v_date);
    v_post_ch := public._award_challenges(v_uid, v_date);
    v_post_ac := public._award_achievements(v_uid, v_date);
  else
    select current_streak into v_streak from public.user_streaks where user_id = v_uid;
  end if;

  select coalesce(sum(amount), 0) into v_ledger_after from public.user_xp where user_id = v_uid;
  update public.profiles set
    total_xp = v_ledger_after,
    hearts = v_hearts,
    hearts_updated_at = case when v_hearts_start >= 5 and v_hearts < 5 then now() else hearts_updated_at end
  where id = v_uid;

  v_result := jsonb_build_object(
    'ok', true,
    'mode', p_mode,
    'lesson_id', p_lesson_id,
    'total', v_total,
    'correct', v_right,
    'wrong', v_wrong,
    'score', v_score,
    'passed', v_complete,
    'failed', v_failed,
    'first_completion', v_first and v_complete,
    'xp_earned', v_xp,
    'xp_bonus', v_ledger_after - v_ledger_before - v_xp,
    'total_xp', v_ledger_after,
    'hearts', v_hearts,
    'hearts_lost', v_lost,
    'heart_refilled', v_refill,
    'streak', coalesce(v_streak, 0),
    'achievements', v_post_ac,
    'challenges', v_post_ch,
    'results', v_results
  );
  insert into public.offline_sync_logs (user_id, client_activity_id, activity_type, status, result)
  values (v_uid, p_activity_id, p_mode, 'processed', v_result);
  return v_result;
end;
$$;

-- =========================================================================
-- RPC: ulasan kartu SRS
-- items: [{ "item_type": "vocabulary"|"kanji", "item_id": uuid, "chosen_id": uuid }]
-- Jawaban benar jika chosen_id = item_id. Hanya kartu yang sudah jatuh tempo dihitung.
-- =========================================================================
create or replace function public.submit_review(
  p_activity_id uuid,
  p_items jsonb,
  p_occurred_at timestamptz default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_prof public.profiles%rowtype;
  v_now timestamptz := now();
  v_occurred timestamptz;
  v_date date;
  v_existing jsonb;
  v_it record;
  v_type text;
  v_item uuid;
  v_correct boolean;
  v_seen text[] := '{}';
  v_valid integer := 0;
  v_right integer := 0;
  v_results jsonb := '[]'::jsonb;
  v_xp integer := 0;
  v_xp_today integer;
  v_streak integer;
  v_post_ch jsonb := '[]'::jsonb;
  v_post_ac jsonb := '[]'::jsonb;
  v_before bigint;
  v_after bigint;
  v_result jsonb;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_activity_id is null or p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 60 then
    raise exception 'invalid_items' using errcode = '22023';
  end if;

  select * into v_prof from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;

  select result into v_existing from public.offline_sync_logs
   where user_id = v_uid and client_activity_id = p_activity_id;
  if found then
    return v_existing || jsonb_build_object('duplicate', true);
  end if;

  v_occurred := least(v_now, greatest(coalesce(p_occurred_at, v_now), v_now - interval '3 days'));
  v_date := (v_occurred at time zone v_prof.timezone)::date;
  select coalesce(sum(amount), 0) into v_before from public.user_xp where user_id = v_uid;

  for v_it in
    select (e.value ->> 'item_type') as item_type, (e.value ->> 'item_id') as item_id, (e.value ->> 'chosen_id') as chosen_id
      from jsonb_array_elements(p_items) with ordinality as e(value, ord)
     order by e.ord
  loop
    v_type := v_it.item_type;
    continue when v_type is null or v_type not in ('vocabulary', 'kanji');
    begin
      v_item := v_it.item_id::uuid;
    exception when others then
      continue;
    end;
    continue when (v_type || ':' || v_item::text) = any (v_seen);
    -- hanya kartu milik pengguna yang sudah jatuh tempo
    perform 1 from public.spaced_repetition
     where user_id = v_uid and item_type = v_type and item_id = v_item and next_review_at <= v_now
     for update;
    continue when not found;

    v_seen := v_seen || (v_type || ':' || v_item::text);
    v_correct := (v_it.chosen_id is not null and v_it.chosen_id = v_item::text);
    perform public._srs_apply(v_uid, v_type, v_item, v_correct, v_now);
    v_valid := v_valid + 1;
    if v_correct then v_right := v_right + 1; end if;
    v_results := v_results || jsonb_build_object('item_type', v_type, 'item_id', v_item, 'correct', v_correct);
  end loop;

  if v_valid = 0 then
    v_result := jsonb_build_object('ok', false, 'rejected', true, 'reason', 'no_due_items', 'mode', 'review');
    insert into public.offline_sync_logs (user_id, client_activity_id, activity_type, status, result)
    values (v_uid, p_activity_id, 'review', 'rejected', v_result);
    return v_result;
  end if;

  select coalesce(sum(amount), 0) into v_xp_today
    from public.user_xp where user_id = v_uid and source = 'review' and activity_date = v_date;
  v_xp := least(v_right * 2, greatest(0, 60 - v_xp_today));
  insert into public.user_xp (user_id, amount, source, activity_date, meta, created_at)
  values (v_uid, v_xp, 'review', v_date, jsonb_build_object('items', v_valid, 'correct', v_right), v_occurred);

  v_streak := public._touch_streak(v_uid, v_date);
  v_post_ch := public._award_challenges(v_uid, v_date);
  v_post_ac := public._award_achievements(v_uid, v_date);

  select coalesce(sum(amount), 0) into v_after from public.user_xp where user_id = v_uid;
  update public.profiles set total_xp = v_after where id = v_uid;

  v_result := jsonb_build_object(
    'ok', true, 'mode', 'review', 'total', v_valid, 'correct', v_right,
    'score', round(100.0 * v_right / v_valid)::integer,
    'xp_earned', v_xp, 'xp_bonus', v_after - v_before - v_xp, 'total_xp', v_after,
    'streak', v_streak, 'achievements', v_post_ac, 'challenges', v_post_ch, 'results', v_results);
  insert into public.offline_sync_logs (user_id, client_activity_id, activity_type, status, result)
  values (v_uid, p_activity_id, 'review', 'processed', v_result);
  return v_result;
end;
$$;

-- Daftarkan kosakata/kanji ke antrean ulasan secara manual (jatuh tempo sekarang).
create or replace function public.enroll_srs(p_item_type text, p_item_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_item_type = 'vocabulary' then
    if not exists (select 1 from public.vocabulary where id = p_item_id) then
      raise exception 'item_not_found' using errcode = 'P0002';
    end if;
  elsif p_item_type = 'kanji' then
    if not exists (select 1 from public.kanji where id = p_item_id) then
      raise exception 'item_not_found' using errcode = 'P0002';
    end if;
  else
    raise exception 'invalid_item_type' using errcode = '22023';
  end if;
  insert into public.spaced_repetition (user_id, item_type, item_id)
  values (v_uid, p_item_type, p_item_id)
  on conflict (user_id, item_type, item_id) do nothing;
end;
$$;

-- =========================================================================
-- RPC: statistik pengguna untuk dashboard
-- =========================================================================
create or replace function public.get_my_stats() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  p public.profiles%rowtype;
  s public.user_streaks%rowtype;
  st public.user_settings%rowtype;
  v_today date;
  v_xp_today integer;
  v_challenges jsonb;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  perform public._refresh_hearts(v_uid);
  select * into p from public.profiles where id = v_uid;
  if not found then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;
  select * into s from public.user_streaks where user_id = v_uid;
  select * into st from public.user_settings where user_id = v_uid;
  v_today := (now() at time zone p.timezone)::date;

  select coalesce(sum(amount) filter (where source in ('lesson', 'practice', 'review')), 0)
    into v_xp_today from public.user_xp where user_id = v_uid and activity_date = v_today;

  select coalesce(jsonb_agg(jsonb_build_object(
      'code', c.code, 'title', c.title, 'description', c.description,
      'target_type', c.target_type, 'target_value', c.target_value, 'xp_reward', c.xp_reward,
      'progress', least(c.target_value, case c.target_type
          when 'xp' then (select coalesce(sum(amount) filter (where source in ('lesson', 'practice', 'review')), 0)
                            from public.user_xp where user_id = v_uid and activity_date = v_today)
          when 'lessons' then (select count(*) from public.user_xp where user_id = v_uid and activity_date = v_today and source = 'lesson')
          else (select coalesce(sum((meta ->> 'items')::integer), 0) from public.user_xp
                 where user_id = v_uid and activity_date = v_today and source = 'review') end),
      'completed', exists (select 1 from public.user_xp x
                            where x.user_id = v_uid and x.activity_date = v_today
                              and x.source = 'daily_challenge' and x.ref_id = c.id)
    ) order by c.target_value), '[]'::jsonb)
    into v_challenges from public.daily_challenges c where c.is_active;

  return jsonb_build_object(
    'id', p.id,
    'username', p.username,
    'display_name', p.display_name,
    'avatar', p.avatar,
    'role', p.role,
    'timezone', p.timezone,
    'hearts', p.hearts,
    'hearts_updated_at', p.hearts_updated_at,
    'total_xp', p.total_xp,
    'xp_today', v_xp_today,
    'xp_week', (select coalesce(sum(amount) filter (where source in ('lesson', 'practice', 'review')), 0)
                  from public.user_xp where user_id = v_uid and activity_date >= v_today - 6),
    'streak', case when s.last_activity_date is not null and s.last_activity_date >= v_today - 1
                   then s.current_streak else 0 end,
    'longest_streak', coalesce(s.longest_streak, 0),
    'streak_active_today', coalesce(s.last_activity_date = v_today, false),
    'lessons_completed', (select count(*) from public.lesson_progress where user_id = v_uid and status = 'completed'),
    'vocab_learned', (select count(*) from public.spaced_repetition where user_id = v_uid and item_type = 'vocabulary' and correct_count >= 1),
    'kanji_learned', (select count(*) from public.spaced_repetition where user_id = v_uid and item_type = 'kanji' and correct_count >= 1),
    'due_reviews', (select count(*) from public.spaced_repetition where user_id = v_uid and next_review_at <= now()),
    'daily_goal_xp', coalesce(st.daily_goal_xp, 30),
    'today', v_today,
    'activity_dates', (select coalesce(jsonb_agg(d order by d), '[]'::jsonb) from (
        select distinct activity_date as d from public.user_xp
         where user_id = v_uid and activity_date >= v_today - 120
           and source in ('lesson', 'practice', 'review')) x),
    'challenges', v_challenges
  );
end;
$$;

-- =========================================================================
-- RPC: papan peringkat (minggu & bulan mengikuti zona waktu Asia/Jakarta)
-- =========================================================================
create or replace function public.get_leaderboard(p_period text default 'weekly', p_limit integer default 50)
returns table (rank bigint, username text, display_name text, avatar text, xp bigint, is_me boolean)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_lim integer := least(greatest(coalesce(p_limit, 50), 1), 100);
  v_from timestamptz;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_period not in ('weekly', 'monthly', 'total') then
    raise exception 'invalid_period' using errcode = '22023';
  end if;
  if p_period = 'weekly' then
    v_from := date_trunc('week', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta';
  elsif p_period = 'monthly' then
    v_from := date_trunc('month', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta';
  end if;

  return query
  with sums as (
    select p.id, p.username, p.display_name, p.avatar,
           case when p_period = 'total' then p.total_xp::bigint else coalesce(x.xp, 0)::bigint end as xp
      from public.profiles p
      join public.user_settings s on s.user_id = p.id
      left join (select user_id, sum(amount) as xp from public.user_xp
                  where v_from is not null and created_at >= v_from group by user_id) x on x.user_id = p.id
     where s.show_on_leaderboard or p.id = auth.uid()
  ), ranked as (
    select sm.id, sm.username, sm.display_name, sm.avatar, sm.xp,
           rank() over (order by sm.xp desc) as rnk
      from sums sm where sm.xp > 0 or sm.id = auth.uid()
  )
  select r.rnk, r.username, r.display_name, r.avatar, r.xp, (r.id = auth.uid())
    from ranked r
   where r.rnk <= v_lim or r.id = auth.uid()
   order by r.rnk, r.username;
end;
$$;

-- =========================================================================
-- RPC khusus admin (semuanya memverifikasi role di server)
-- =========================================================================
create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'total_users', (select count(*) from public.profiles),
    'new_users_7d', (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'active_users_7d', (select count(distinct user_id) from public.user_xp
                         where created_at > now() - interval '7 days' and source in ('lesson', 'practice', 'review')),
    'active_users_30d', (select count(distinct user_id) from public.user_xp
                          where created_at > now() - interval '30 days' and source in ('lesson', 'practice', 'review')),
    'lessons_completed', (select count(*) from public.lesson_progress where status = 'completed'),
    'total_xp', (select coalesce(sum(amount), 0) from public.user_xp),
    'attempts_total', (select count(*) from public.exercise_attempts),
    'accuracy', (select coalesce(round(100.0 * count(*) filter (where is_correct) / nullif(count(*), 0), 1), 0)
                   from public.exercise_attempts),
    'signups_by_day', (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'count', c) order by d), '[]'::jsonb)
                         from (select created_at::date as d, count(*) as c from public.profiles
                                where created_at > now() - interval '14 days' group by 1) s),
    'active_by_day', (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'count', c) order by d), '[]'::jsonb)
                        from (select activity_date as d, count(distinct user_id) as c from public.user_xp
                               where activity_date > current_date - 14
                                 and source in ('lesson', 'practice', 'review') group by 1) s),
    'hardest_exercises', (select coalesce(jsonb_agg(jsonb_build_object(
                              'id', id, 'prompt', prompt, 'attempts', attempts, 'accuracy', acc) order by acc, attempts desc), '[]'::jsonb)
                            from (select e.id, left(e.prompt, 90) as prompt, count(*) as attempts,
                                         round(100.0 * count(*) filter (where a.is_correct) / count(*), 1) as acc
                                    from public.exercise_attempts a join public.exercises e on e.id = a.exercise_id
                                   group by e.id, e.prompt having count(*) >= 5
                                   order by acc, attempts desc limit 10) h)
  );
end;
$$;

create or replace function public.admin_lesson_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'lesson_id', t.id, 'title', t.title, 'unit_title', t.unit_title,
      'learners', t.learners, 'completions', t.completions,
      'avg_score', t.avg_score, 'attempts', t.attempts) order by t.course_sort, t.unit_sort, t.lesson_sort)
    from (
      select l.id, l.title, u.title as unit_title, c.sort_order as course_sort, u.sort_order as unit_sort,
             l.sort_order as lesson_sort,
             count(distinct lp.user_id) as learners,
             count(*) filter (where lp.status = 'completed') as completions,
             coalesce(round(avg(lp.best_score) filter (where lp.status = 'completed'), 1), 0) as avg_score,
             coalesce(sum(lp.attempts), 0) as attempts
        from public.lessons l
        join public.units u on u.id = l.unit_id
        join public.courses c on c.id = u.course_id
        left join public.lesson_progress lp on lp.lesson_id = l.id
       group by l.id, l.title, u.title, c.sort_order, u.sort_order, l.sort_order
    ) t), '[]'::jsonb);
end;
$$;

create or replace function public.admin_list_users(
  p_search text default '', p_limit integer default 20, p_offset integer default 0
) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_lim integer := least(greatest(coalesce(p_limit, 20), 1), 100);
  v_off integer := greatest(coalesce(p_offset, 0), 0);
  v_s text := lower(coalesce(trim(p_search), ''));
  v_total integer;
  v_rows jsonb;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select count(*) into v_total
    from public.profiles p join auth.users u on u.id = p.id
   where v_s = '' or position(v_s in lower(p.username)) > 0
      or position(v_s in lower(p.display_name)) > 0 or position(v_s in lower(coalesce(u.email, ''))) > 0;

  select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]'::jsonb) into v_rows from (
    select p.id, u.email, p.username, p.display_name, p.role, p.total_xp, p.created_at,
           (select max(x.activity_date) from public.user_xp x
             where x.user_id = p.id and x.source in ('lesson', 'practice', 'review')) as last_active,
           (select count(*) from public.lesson_progress lp where lp.user_id = p.id and lp.status = 'completed') as lessons_completed
      from public.profiles p join auth.users u on u.id = p.id
     where v_s = '' or position(v_s in lower(p.username)) > 0
        or position(v_s in lower(p.display_name)) > 0 or position(v_s in lower(coalesce(u.email, ''))) > 0
     order by p.created_at desc
     limit v_lim offset v_off) r;

  return jsonb_build_object('total', v_total, 'rows', v_rows);
end;
$$;

create or replace function public.admin_set_role(p_user uuid, p_role text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_role not in ('user', 'admin') then
    raise exception 'invalid_role' using errcode = '22023';
  end if;
  if p_user = auth.uid() and p_role <> 'admin' then
    raise exception 'cannot_demote_self' using errcode = '42501';
  end if;
  update public.profiles set role = p_role where id = p_user;
  if not found then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
end;
$$;

-- =========================================================================
-- Hak eksekusi: cabut dari semua, lalu beri hanya fungsi publik ke authenticated.
-- (fungsi berawalan "_" hanya dipakai internal oleh fungsi SECURITY DEFINER)
-- =========================================================================
revoke execute on all functions in schema public from public, anon, authenticated;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.submit_activity(uuid, text, uuid, jsonb, timestamptz) to authenticated;
grant execute on function public.submit_review(uuid, jsonb, timestamptz) to authenticated;
grant execute on function public.enroll_srs(text, uuid) to authenticated;
grant execute on function public.get_my_stats() to authenticated;
grant execute on function public.get_leaderboard(text, integer) to authenticated;
grant execute on function public.admin_stats() to authenticated;
grant execute on function public.admin_lesson_stats() to authenticated;
grant execute on function public.admin_list_users(text, integer, integer) to authenticated;
grant execute on function public.admin_set_role(uuid, text) to authenticated;


-- >>>>>>>>>> 20261201000003_rls.sql
-- ============================================================================
-- Nippongo — Migrasi 3: Row Level Security dan hak akses
--
-- Model akses:
--   * anon           : tidak punya akses ke tabel mana pun.
--   * authenticated  : membaca konten; membaca data miliknya sendiri; mengubah
--                      profil/pengaturannya sendiri (kolom terbatas).
--   * admin          : (profiles.role = 'admin') mengelola konten (CRUD) dan
--                      membaca data pengguna. Dicek lewat public.is_admin() di server.
--   * Progres, XP, streak, hati, SRS, achievement HANYA berubah lewat fungsi
--     SECURITY DEFINER (submit_activity, submit_review, ...).
-- ============================================================================

-- Mulai dari nol: cabut semua hak lalu beri hanya yang diperlukan.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to authenticated;

-- Tabel konten: admin dapat menulis (dibatasi RLS), semua pengguna masuk dapat membaca.
grant insert, update, delete on
  public.courses, public.units, public.lessons, public.exercises, public.exercise_options,
  public.vocabulary, public.grammar, public.kanji, public.achievements, public.daily_challenges
  to authenticated;

-- Pengguna hanya boleh mengubah kolom profil yang aman (BUKAN role, xp, hati, dst.).
grant update (username, display_name, avatar, timezone) on public.profiles to authenticated;
grant insert, update on public.user_settings to authenticated;

-- ------------------------------------------------------------------ aktifkan
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.courses enable row level security;
alter table public.units enable row level security;
alter table public.lessons enable row level security;
alter table public.vocabulary enable row level security;
alter table public.grammar enable row level security;
alter table public.kanji enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_options enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.exercise_attempts enable row level security;
alter table public.user_xp enable row level security;
alter table public.user_streaks enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.spaced_repetition enable row level security;
alter table public.daily_challenges enable row level security;
alter table public.offline_sync_logs enable row level security;

-- ------------------------------------------------------------------- profil
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy user_settings_select on public.user_settings for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy user_settings_insert on public.user_settings for insert to authenticated
  with check (user_id = auth.uid());
create policy user_settings_update on public.user_settings for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ------------------------------------------------------------------- konten
-- Konten terbit dapat dibaca semua pengguna; draf hanya terlihat oleh admin.
create policy courses_select on public.courses for select to authenticated
  using (is_published or public.is_admin());
create policy courses_admin on public.courses for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy units_select on public.units for select to authenticated
  using (is_published or public.is_admin());
create policy units_admin on public.units for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy lessons_select on public.lessons for select to authenticated
  using (is_published or public.is_admin());
create policy lessons_admin on public.lessons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy exercises_select on public.exercises for select to authenticated
  using (is_published or public.is_admin());
create policy exercises_admin on public.exercises for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy exercise_options_select on public.exercise_options for select to authenticated using (true);
create policy exercise_options_admin on public.exercise_options for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy vocabulary_select on public.vocabulary for select to authenticated using (true);
create policy vocabulary_admin on public.vocabulary for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy grammar_select on public.grammar for select to authenticated using (true);
create policy grammar_admin on public.grammar for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy kanji_select on public.kanji for select to authenticated using (true);
create policy kanji_admin on public.kanji for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy achievements_select on public.achievements for select to authenticated
  using (is_active or public.is_admin());
create policy achievements_admin on public.achievements for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy daily_challenges_select on public.daily_challenges for select to authenticated
  using (is_active or public.is_admin());
create policy daily_challenges_admin on public.daily_challenges for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -------------------------------------------- data pengguna (hanya baca) ---
create policy lesson_progress_select on public.lesson_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy exercise_attempts_select on public.exercise_attempts for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy user_xp_select on public.user_xp for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy user_streaks_select on public.user_streaks for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy user_achievements_select on public.user_achievements for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy spaced_repetition_select on public.spaced_repetition for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy offline_sync_logs_select on public.offline_sync_logs for select to authenticated
  using (user_id = auth.uid() or public.is_admin());


-- >>>>>>>>>> 20261201000004_disable_hearts.sql
-- Menonaktifkan mekanisme nyawa (hati): jawaban salah tidak mengurangi hati, pelajaran tidak pernah
-- ditolak/gagal karena hati habis, dan semua pelajaran dapat diakses. Kolom profiles.hearts dipertahankan
-- (selalu 5) agar kompatibel dengan klien lama.
create or replace function public.submit_activity(
  p_activity_id uuid,
  p_mode text,
  p_lesson_id uuid,
  p_answers jsonb,
  p_occurred_at timestamptz default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_prof public.profiles%rowtype;
  v_now timestamptz := now();
  v_occurred timestamptz;
  v_date date;
  v_existing jsonb;
  v_hearts integer;
  v_hearts_start integer;
  v_lost integer := 0;
  v_ans record;
  v_ex public.exercises%rowtype;
  v_exid uuid;
  v_correct boolean;
  v_seen uuid[] := '{}';
  v_total integer := 0;
  v_right integer := 0;
  v_wrong integer := 0;
  v_failed boolean := false;
  v_results jsonb := '[]'::jsonb;
  v_lesson public.lessons%rowtype;
  v_lesson_total integer := 0;
  v_complete boolean := false;
  v_first boolean := false;
  v_score integer := 0;
  v_xp integer := 0;
  v_xp_lesson integer := 0;
  v_xp_practice_today integer := 0;
  v_refill boolean := false;
  v_refills_today integer := 0;
  v_streak integer;
  v_post_ch jsonb := '[]'::jsonb;
  v_post_ac jsonb := '[]'::jsonb;
  v_ledger_before bigint;
  v_ledger_after bigint;
  v_result jsonb;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_mode is null or p_mode not in ('lesson', 'practice') then
    raise exception 'invalid_mode' using errcode = '22023';
  end if;
  if p_activity_id is null then
    raise exception 'invalid_activity_id' using errcode = '22023';
  end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'array'
     or jsonb_array_length(p_answers) = 0 or jsonb_array_length(p_answers) > 60 then
    raise exception 'invalid_answers' using errcode = '22023';
  end if;

  -- kunci baris profil: menserialkan semua aktivitas satu pengguna
  select * into v_prof from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;

  -- idempotensi: aktivitas yang sama tidak boleh diproses dua kali
  select result into v_existing from public.offline_sync_logs
   where user_id = v_uid and client_activity_id = p_activity_id;
  if found then
    return v_existing || jsonb_build_object('duplicate', true);
  end if;

  v_occurred := least(v_now, greatest(coalesce(p_occurred_at, v_now), v_now - interval '3 days'));
  v_date := (v_occurred at time zone v_prof.timezone)::date;
  v_hearts := 5; -- nyawa dinonaktifkan: selalu penuh
  v_hearts_start := v_hearts;
  select coalesce(sum(amount), 0) into v_ledger_before from public.user_xp where user_id = v_uid;

  if p_mode = 'lesson' then
    select l.* into v_lesson from public.lessons l
      join public.units u on u.id = l.unit_id
      join public.courses c on c.id = u.course_id
     where l.id = p_lesson_id and l.is_published and u.is_published and c.is_published;
    if not found then
      raise exception 'lesson_not_found' using errcode = 'P0002';
    end if;
  end if;

  -- evaluasi jawaban berurutan (hanya jawaban percobaan pertama per soal yang dihitung)
  for v_ans in
    select (e.value ->> 'exercise_id') as ex_id, (e.value -> 'answer') as answer
      from jsonb_array_elements(p_answers) with ordinality as e(value, ord)
     order by e.ord
  loop
    exit when v_failed;
    begin
      v_exid := v_ans.ex_id::uuid;
    exception when others then
      continue;
    end;
    continue when v_exid = any (v_seen);

    select e.* into v_ex from public.exercises e
      join public.lessons l on l.id = e.lesson_id
      join public.units u on u.id = l.unit_id
      join public.courses c on c.id = u.course_id
     where e.id = v_exid and e.is_published and l.is_published and u.is_published and c.is_published;
    if not found then continue; end if;
    if p_mode = 'lesson' and v_ex.lesson_id <> p_lesson_id then continue; end if;

    v_correct := public.check_answer(v_exid, v_ans.answer);
    v_seen := v_seen || v_exid;
    v_total := v_total + 1;
    v_results := v_results || jsonb_build_object('exercise_id', v_exid, 'correct', v_correct);

    if v_correct then
      v_right := v_right + 1;
    else
      v_wrong := v_wrong + 1;
      -- tanpa mekanisme nyawa: jawaban salah tidak mengurangi apa pun
    end if;

    insert into public.exercise_attempts (user_id, exercise_id, lesson_id, activity_id, mode, is_correct, answer, created_at)
    values (v_uid, v_exid, v_ex.lesson_id, p_activity_id, p_mode, v_correct, v_ans.answer, v_occurred)
    on conflict (user_id, activity_id, exercise_id) do nothing;

    if v_ex.vocabulary_id is not null then
      perform public._srs_apply(v_uid, 'vocabulary', v_ex.vocabulary_id, v_correct, v_now);
    end if;
    if v_ex.kanji_id is not null then
      perform public._srs_apply(v_uid, 'kanji', v_ex.kanji_id, v_correct, v_now);
    end if;
  end loop;

  if v_total = 0 then
    raise exception 'no_valid_answers' using errcode = '22023';
  end if;
  v_score := round(100.0 * v_right / v_total)::integer;

  if p_mode = 'lesson' then
    select count(*) into v_lesson_total from public.exercises where lesson_id = p_lesson_id and is_published;
    v_complete := (not v_failed) and v_total >= v_lesson_total;
    select not exists (select 1 from public.lesson_progress
                        where user_id = v_uid and lesson_id = p_lesson_id and status = 'completed')
      into v_first;

    if v_complete then
      v_xp_lesson := v_right * 2 + v_lesson.xp_reward + (case when v_wrong = 0 then 5 else 0 end);
      v_xp := case when v_first then v_xp_lesson else floor(v_xp_lesson * 0.25)::integer end;
    end if;

    insert into public.lesson_progress (user_id, lesson_id, status, best_score, attempts, xp_earned, completed_at)
    values (v_uid, p_lesson_id, case when v_complete then 'completed' else 'in_progress' end,
            case when v_complete then v_score else 0 end, 1, v_xp,
            case when v_complete then v_occurred end)
    on conflict (user_id, lesson_id) do update set
      attempts = public.lesson_progress.attempts + 1,
      best_score = case when v_complete then greatest(public.lesson_progress.best_score, excluded.best_score)
                        else public.lesson_progress.best_score end,
      status = case when public.lesson_progress.status = 'completed' or excluded.status = 'completed'
                    then 'completed' else 'in_progress' end,
      completed_at = coalesce(public.lesson_progress.completed_at, excluded.completed_at),
      xp_earned = public.lesson_progress.xp_earned + excluded.xp_earned,
      updated_at = now();

    if v_xp > 0 then
      insert into public.user_xp (user_id, amount, source, ref_id, activity_date, meta, created_at)
      values (v_uid, v_xp, 'lesson', p_lesson_id, v_date,
              jsonb_build_object('correct', v_right, 'total', v_total, 'first', v_first), v_occurred);
    end if;
  else
    -- mode latihan: tanpa pengurangan hati, XP kecil dengan batas harian
    select coalesce(sum(amount), 0) into v_xp_practice_today
      from public.user_xp where user_id = v_uid and source = 'practice' and activity_date = v_date;
    v_xp := least(v_right, greatest(0, 30 - v_xp_practice_today));
    if v_xp > 0 then
      insert into public.user_xp (user_id, amount, source, activity_date, meta, created_at)
      values (v_uid, v_xp, 'practice', v_date, jsonb_build_object('correct', v_right, 'total', v_total), v_occurred);
    end if;
    if false then
      select count(*) into v_refills_today from public.user_xp
       where user_id = v_uid and source = 'heart_refill' and activity_date = v_date;
      if v_refills_today < 5 then
        v_refill := true;
        v_hearts := v_hearts + 1;
        insert into public.user_xp (user_id, amount, source, activity_date, meta, created_at)
        values (v_uid, 0, 'heart_refill', v_date, '{}'::jsonb, v_occurred);
      end if;
    end if;
  end if;

  -- streak, tantangan harian, achievement
  if v_xp > 0 or v_complete then
    v_streak := public._touch_streak(v_uid, v_date);
    v_post_ch := public._award_challenges(v_uid, v_date);
    v_post_ac := public._award_achievements(v_uid, v_date);
  else
    select current_streak into v_streak from public.user_streaks where user_id = v_uid;
  end if;

  select coalesce(sum(amount), 0) into v_ledger_after from public.user_xp where user_id = v_uid;
  update public.profiles set
    total_xp = v_ledger_after,
    hearts = v_hearts,
    hearts_updated_at = case when v_hearts_start >= 5 and v_hearts < 5 then now() else hearts_updated_at end
  where id = v_uid;

  v_result := jsonb_build_object(
    'ok', true,
    'mode', p_mode,
    'lesson_id', p_lesson_id,
    'total', v_total,
    'correct', v_right,
    'wrong', v_wrong,
    'score', v_score,
    'passed', v_complete,
    'failed', v_failed,
    'first_completion', v_first and v_complete,
    'xp_earned', v_xp,
    'xp_bonus', v_ledger_after - v_ledger_before - v_xp,
    'total_xp', v_ledger_after,
    'hearts', v_hearts,
    'hearts_lost', v_lost,
    'heart_refilled', v_refill,
    'streak', coalesce(v_streak, 0),
    'achievements', v_post_ac,
    'challenges', v_post_ch,
    'results', v_results
  );
  insert into public.offline_sync_logs (user_id, client_activity_id, activity_type, status, result)
  values (v_uid, p_activity_id, p_mode, 'processed', v_result);
  return v_result;
end;
$$;

update public.profiles set hearts = 5, hearts_updated_at = now() where hearts <> 5;
