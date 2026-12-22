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
