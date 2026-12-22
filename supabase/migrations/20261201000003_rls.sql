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
