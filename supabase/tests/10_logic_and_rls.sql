-- Pengujian database Nippongo: RLS, validasi server, XP, hati, streak, SRS, idempotensi, admin.
-- Dijalankan oleh supabase/tests/run.sh pada PostgreSQL biasa (dengan shim auth).
\set ON_ERROR_STOP on
create schema if not exists t;
grant usage on schema t to public;

create or replace function t.assert(cond boolean, msg text) returns void language plpgsql as $$
begin
  if cond is not true then raise exception 'ASSERT GAGAL: %', msg; end if;
end $$;

-- membuat jawaban untuk semua soal dalam satu pelajaran (benar / salah)
create or replace function t.answers_for_lesson(p_lesson uuid, p_correct boolean) returns jsonb
language plpgsql as $$
declare r record; res jsonb := '[]'::jsonb; ans jsonb;
begin
  for r in select * from public.exercises where lesson_id = p_lesson and is_published order by position loop
    if r.input_mode = 'choice' then
      select jsonb_build_object('option_id', o.id) into ans
        from public.exercise_options o where o.exercise_id = r.id and o.is_correct = p_correct order by o.position limit 1;
    elsif r.input_mode = 'typing' then
      ans := jsonb_build_object('text', case when p_correct then r.answer else 'zzzz' end);
    elsif r.input_mode = 'arrange' then
      ans := jsonb_build_object('tokens', case when p_correct then jsonb_build_array(r.answer) else '["x"]'::jsonb end);
    else
      if p_correct then
        select jsonb_build_object('pairs', jsonb_agg(jsonb_build_array(l.id, rt.id))) into ans
          from public.exercise_options l
          join public.exercise_options rt on rt.exercise_id = l.exercise_id and rt.side = 'right' and rt.pair_key = l.pair_key
         where l.exercise_id = r.id and l.side = 'left';
      else
        ans := jsonb_build_object('pairs', '[]'::jsonb);
      end if;
    end if;
    res := res || jsonb_build_object('exercise_id', r.id, 'answer', ans);
  end loop;
  return res;
end $$;

-- ===================================================================== 1
do $$
declare ra record;
begin
  insert into auth.users (id, email, raw_user_meta_data) values
   ('a0000000-0000-4000-8000-000000000001', 'alice@test.dev', '{"username":"Alice_Test","display_name":"Alice","role":"admin","timezone":"Asia/Tokyo"}'),
   ('b0000000-0000-4000-8000-000000000002', 'bob@test.dev',   '{"username":"bob","timezone":"Zona/Palsu"}'),
   ('c0000000-0000-4000-8000-000000000003', 'carol@test.dev', '{}'),
   ('d0000000-0000-4000-8000-000000000004', 'dave@test.dev',  '{"username":"alice_test"}');

  select * into ra from public.profiles where id = 'a0000000-0000-4000-8000-000000000001';
  perform t.assert(ra.username = 'alice_test', 'username dinormalisasi huruf kecil');
  perform t.assert(ra.role = 'user', 'role dari metadata klien WAJIB diabaikan');
  perform t.assert(ra.timezone = 'Asia/Tokyo', 'timezone valid dipakai');
  perform t.assert((select timezone from public.profiles where id = 'b0000000-0000-4000-8000-000000000002') = 'Asia/Jakarta', 'timezone palsu diganti default');
  perform t.assert((select username from public.profiles where id = 'c0000000-0000-4000-8000-000000000003') = 'carol', 'username dari email');
  perform t.assert((select username from public.profiles where id = 'd0000000-0000-4000-8000-000000000004') <> 'alice_test', 'username bentrok diberi sufiks unik');
  perform t.assert((select count(*) from public.user_settings) = 4 and (select count(*) from public.user_streaks) = 4, 'settings & streak dibuat otomatis');
  raise notice 'OK 1: pembuatan profil otomatis';
end $$;

-- ===================================================================== 2: RLS
do $$
declare
  v_a uuid := 'a0000000-0000-4000-8000-000000000001';
  v_b uuid := 'b0000000-0000-4000-8000-000000000002';
  v_denied boolean;
  n int;
begin
  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;

  select count(*) into n from public.profiles;
  perform t.assert(n = 1, 'user hanya melihat profilnya sendiri, dapat: ' || n);

  v_denied := false;
  begin update public.profiles set role = 'admin' where id = v_a; exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'user tidak boleh mengubah role');

  v_denied := false;
  begin update public.profiles set total_xp = 99999 where id = v_a; exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'user tidak boleh mengubah total_xp');

  v_denied := false;
  begin update public.profiles set hearts = 5, hearts_updated_at = now() where id = v_a; exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'user tidak boleh mengubah hati');

  v_denied := false;
  begin insert into public.user_xp (user_id, amount, source, activity_date) values (v_a, 1000, 'lesson', current_date);
  exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'user tidak boleh menulis user_xp');

  v_denied := false;
  begin insert into public.lesson_progress (user_id, lesson_id, status) select v_a, id, 'completed' from public.lessons limit 1;
  exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'user tidak boleh menulis lesson_progress');

  v_denied := false;
  begin insert into public.vocabulary (hiragana, meaning) values ('てすと', 'tes'); exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'non-admin tidak boleh menulis konten');

  v_denied := false;
  begin perform public.check_answer((select id from public.exercises limit 1), '{}'::jsonb); exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'check_answer tidak boleh dipanggil langsung oleh klien');

  v_denied := false;
  begin perform public._srs_apply(v_a, 'vocabulary', gen_random_uuid(), true, now()); exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'fungsi internal tidak boleh dipanggil klien');

  -- boleh: ubah nama tampilan sendiri
  update public.profiles set display_name = 'Alice Baru' where id = v_a;
  perform t.assert((select display_name from public.profiles where id = v_a) = 'Alice Baru', 'user boleh ubah display_name');

  -- tidak boleh: ubah profil orang lain (0 baris terpengaruh)
  update public.profiles set display_name = 'diretas' where id = v_b;
  reset role;
  perform t.assert((select display_name from public.profiles where id = v_b) <> 'diretas', 'user tidak boleh mengubah profil orang lain');

  -- anon tidak punya akses ke tabel
  set local role anon;
  v_denied := false;
  begin perform 1 from public.vocabulary limit 1; exception when insufficient_privilege then v_denied := true; end;
  reset role;
  perform t.assert(v_denied, 'anon tidak boleh membaca tabel');
  raise notice 'OK 2: RLS dan hak akses';
end $$;

-- ===================================================================== 3: normalisasi & check_answer
do $$
declare ex record; ok boolean;
begin
  perform t.assert(public.normalize_answer('Ｋｏｎｎｉｃｈｉｗａ！') = 'konnichiwa', 'NFKC + hapus tanda baca');
  perform t.assert(public.normalize_answer(' こ ん に ち は。') = 'こんにちは', 'spasi dan 。 dibuang');
  perform t.assert(public.normalize_answer('コーヒー') = 'コーヒー', 'ー (tanda panjang) dipertahankan');
  perform t.assert(public.normalize_answer(null) = '', 'null → kosong');

  select * into ex from public.exercises where input_mode = 'typing' and type = 'translate_id_jp' and array_length(accepted_answers, 1) > 1 limit 1;
  perform t.assert(public.check_answer(ex.id, jsonb_build_object('text', '  ' || upper(ex.accepted_answers[2]) || '  ')), 'varian yang diterima dengan huruf besar & spasi');
  perform t.assert(not public.check_answer(ex.id, '{"text":"salah banget"}'), 'jawaban ketik salah ditolak');
  perform t.assert(not public.check_answer(ex.id, '{"text":""}'), 'jawaban kosong ditolak');
  perform t.assert(not public.check_answer(ex.id, '{"option_id":"x"}'), 'format salah ditolak');
  perform t.assert(not public.check_answer(gen_random_uuid(), '{"text":"a"}'), 'soal tidak ada → salah');

  select * into ex from public.exercises where input_mode = 'choice' limit 1;
  perform t.assert(public.check_answer(ex.id, jsonb_build_object('option_id', (select id from public.exercise_options where exercise_id = ex.id and is_correct limit 1))), 'pilihan benar');
  perform t.assert(not public.check_answer(ex.id, jsonb_build_object('option_id', (select id from public.exercise_options where exercise_id = ex.id and not is_correct limit 1))), 'pilihan salah');
  perform t.assert(not public.check_answer(ex.id, '{"option_id":"bukan-uuid"}'), 'option_id bukan uuid → salah (tanpa error)');

  select * into ex from public.exercises where input_mode = 'match' limit 1;
  ok := public.check_answer(ex.id, (t.answers_for_lesson(ex.lesson_id, true) -> (ex.position - 1)) -> 'answer');
  perform t.assert(ok, 'pasangan benar diterima');
  perform t.assert(not public.check_answer(ex.id, '{"pairs":[]}'), 'pasangan kosong ditolak');

  select * into ex from public.exercises where input_mode = 'arrange' limit 1;
  perform t.assert(public.check_answer(ex.id, jsonb_build_object('tokens', jsonb_build_array(ex.answer))), 'susunan benar diterima');
  perform t.assert(not public.check_answer(ex.id, '{"tokens":["x","y"]}'), 'susunan salah ditolak');
  raise notice 'OK 3: normalisasi dan pemeriksaan jawaban';
end $$;

-- ===================================================================== 4: pelajaran, XP, idempotensi
do $$
declare
  v_a uuid := 'a0000000-0000-4000-8000-000000000001';
  v_lesson uuid;
  v_ans jsonb;
  r1 jsonb; r2 jsonb; r3 jsonb;
  v_total int;
begin
  select l.id into v_lesson from public.lessons l join public.units u on u.id = l.unit_id
   where u.kind = 'hiragana' order by u.sort_order, l.sort_order limit 1;
  v_ans := t.answers_for_lesson(v_lesson, true);

  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;
  r1 := public.submit_activity('11111111-1111-4111-8111-111111111111', 'lesson', v_lesson, v_ans);
  reset role;

  perform t.assert((r1 ->> 'ok')::boolean and (r1 ->> 'passed')::boolean, 'pelajaran sempurna lulus: ' || r1::text);
  perform t.assert((r1 ->> 'wrong')::int = 0 and (r1 ->> 'hearts')::int = 5, 'tanpa kesalahan, hati tetap 5');
  perform t.assert((r1 ->> 'xp_earned')::int = (select count(*) * 2 from public.exercises where lesson_id = v_lesson) + 20 + 5,
                   'XP = 2/soal + bonus pelajaran 20 + sempurna 5; dapat ' || (r1 ->> 'xp_earned'));
  perform t.assert((r1 ->> 'first_completion')::boolean, 'penyelesaian pertama');
  perform t.assert((r1 ->> 'streak')::int = 1, 'streak = 1');
  perform t.assert(r1 -> 'achievements' @> '[{"code":"first_lesson"}]'::jsonb, 'achievement first_lesson terbuka: ' || (r1 -> 'achievements')::text);
  perform t.assert(jsonb_array_length(r1 -> 'challenges') >= 2, 'tantangan harian xp & pelajaran terpenuhi');
  select total_xp into v_total from public.profiles where id = v_a;
  perform t.assert(v_total = (r1 ->> 'total_xp')::int and v_total = (select sum(amount) from public.user_xp where user_id = v_a), 'total_xp = jumlah buku besar');

  -- idempoten: aktivitas yang sama tidak menambah XP
  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;
  r2 := public.submit_activity('11111111-1111-4111-8111-111111111111', 'lesson', v_lesson, v_ans);
  reset role;
  perform t.assert((r2 ->> 'duplicate')::boolean, 'pengiriman ulang ditandai duplicate');
  perform t.assert((select total_xp from public.profiles where id = v_a) = v_total, 'XP tidak bertambah pada duplikat');
  perform t.assert((select count(*) from public.exercise_attempts where activity_id = '11111111-1111-4111-8111-111111111111') = (r1 ->> 'total')::int, 'percobaan tidak digandakan');

  -- pengulangan: hanya 25% XP
  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;
  r3 := public.submit_activity('22222222-2222-4222-8222-222222222222', 'lesson', v_lesson, v_ans);
  reset role;
  perform t.assert(not (r3 ->> 'first_completion')::boolean, 'bukan penyelesaian pertama');
  perform t.assert((r3 ->> 'xp_earned')::int = floor(((r1 ->> 'xp_earned')::int) * 0.25), 'pengulangan = 25% XP; dapat ' || (r3 ->> 'xp_earned'));
  perform t.assert((select attempts from public.lesson_progress where user_id = v_a and lesson_id = v_lesson) = 2, 'attempts bertambah');
  raise notice 'OK 4: XP, idempotensi, pengulangan';
end $$;

-- ===================================================================== 5: validasi input berbahaya
do $$
declare
  v_a uuid := 'a0000000-0000-4000-8000-000000000001';
  v_l1 uuid; v_l2 uuid;
  v_foreign jsonb;
  v_denied boolean;
  r jsonb;
begin
  select l.id into v_l1 from public.lessons l join public.units u on u.id = l.unit_id where u.kind = 'hiragana' order by u.sort_order, l.sort_order limit 1;
  select l.id into v_l2 from public.lessons l join public.units u on u.id = l.unit_id where u.kind = 'hiragana' order by u.sort_order, l.sort_order offset 1 limit 1;
  v_foreign := t.answers_for_lesson(v_l2, true);

  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;

  -- soal milik pelajaran lain tidak dihitung pada mode lesson
  v_denied := false;
  begin perform public.submit_activity(gen_random_uuid(), 'lesson', v_l1, v_foreign); exception when sqlstate '22023' then v_denied := true; end;
  perform t.assert(v_denied, 'soal pelajaran lain ditolak (no_valid_answers)');

  -- mode, jumlah jawaban, dan ID dicek
  v_denied := false;
  begin perform public.submit_activity(gen_random_uuid(), 'hack', v_l1, v_foreign); exception when sqlstate '22023' then v_denied := true; end;
  perform t.assert(v_denied, 'mode tidak valid ditolak');
  v_denied := false;
  begin perform public.submit_activity(gen_random_uuid(), 'lesson', v_l1, '[]'::jsonb); exception when sqlstate '22023' then v_denied := true; end;
  perform t.assert(v_denied, 'jawaban kosong ditolak');
  v_denied := false;
  begin perform public.submit_activity(gen_random_uuid(), 'lesson', v_l1, '{"a":1}'::jsonb); exception when sqlstate '22023' then v_denied := true; end;
  perform t.assert(v_denied, 'jawaban bukan array ditolak');
  v_denied := false;
  begin perform public.submit_activity(gen_random_uuid(), 'lesson', gen_random_uuid(), v_foreign); exception when sqlstate 'P0002' then v_denied := true; end;
  perform t.assert(v_denied, 'pelajaran tidak ada ditolak');
  v_denied := false;
  begin perform public.submit_activity(gen_random_uuid(), 'lesson', v_l1, '[{"exercise_id":"bukan-uuid","answer":{}}]'::jsonb); exception when sqlstate '22023' then v_denied := true; end;
  perform t.assert(v_denied, 'exercise_id bukan UUID tidak membuat error server melainkan ditolak');
  reset role;

  -- pelajaran dari kursus yang belum terbit tidak dapat dikerjakan
  insert into public.units (id, course_id, title, kind, is_published)
    values ('e0000000-0000-4000-8000-0000000000e1', (select id from public.courses where slug = 'n3'), 'Unit draf', 'mixed', true);
  insert into public.lessons (id, unit_id, title, is_published) values ('e0000000-0000-4000-8000-0000000000e2', 'e0000000-0000-4000-8000-0000000000e1', 'Draf', true);
  insert into public.exercises (id, lesson_id, type, prompt) values ('e0000000-0000-4000-8000-0000000000e3', 'e0000000-0000-4000-8000-0000000000e2', 'multiple_choice', 'draf?');
  set local role authenticated;
  v_denied := false;
  begin perform public.submit_activity(gen_random_uuid(), 'lesson', 'e0000000-0000-4000-8000-0000000000e2',
        '[{"exercise_id":"e0000000-0000-4000-8000-0000000000e3","answer":{}}]'::jsonb); exception when sqlstate 'P0002' then v_denied := true; end;
  perform t.assert(v_denied, 'pelajaran di kursus belum terbit ditolak');
  perform t.assert((select count(*) from public.courses where slug = 'n3') = 0, 'RLS menyembunyikan kursus draf dari user');
  reset role;
  delete from public.units where id = 'e0000000-0000-4000-8000-0000000000e1';
  raise notice 'OK 5: validasi input';
end $$;

-- ===================================================================== 6: hati
do $$
declare
  v_b uuid := 'b0000000-0000-4000-8000-000000000002';
  v_l1 uuid; v_l2 uuid;
  r jsonb; s jsonb;
begin
  select l.id into v_l1 from public.lessons l join public.units u on u.id = l.unit_id where u.kind = 'hiragana' order by u.sort_order, l.sort_order limit 1;
  select l.id into v_l2 from public.lessons l join public.units u on u.id = l.unit_id where u.kind = 'hiragana' order by u.sort_order, l.sort_order offset 1 limit 1;

  perform set_config('request.jwt.claim.sub', v_b::text, true);
  set local role authenticated;
  r := public.submit_activity(gen_random_uuid(), 'lesson', v_l1, (select t.answers_for_lesson(v_l1, false)));
  reset role;
  perform t.assert((r ->> 'failed')::boolean and not (r ->> 'passed')::boolean, 'semua salah → gagal');
  perform t.assert((r ->> 'hearts')::int = 0 and (r ->> 'hearts_lost')::int = 5, 'lima hati habis tepat pada kesalahan ke-5: ' || r::text);
  perform t.assert((r ->> 'total')::int = 5, 'pemrosesan berhenti saat hati habis (total=5)');
  perform t.assert((r ->> 'xp_earned')::int = 0, 'gagal → 0 XP');
  perform t.assert((select status from public.lesson_progress where user_id = v_b and lesson_id = v_l1) = 'in_progress', 'progres tetap in_progress');
  perform t.assert((select profiles.hearts from public.profiles where id = v_b) = 0, 'hati tersimpan 0');

  -- tanpa hati tidak bisa mengerjakan pelajaran (ditolak & dicatat)
  perform set_config('request.jwt.claim.sub', v_b::text, true);
  set local role authenticated;
  r := public.submit_activity('33333333-3333-4333-8333-333333333333', 'lesson', v_l2, (select t.answers_for_lesson(v_l2, true)));
  reset role;
  perform t.assert((r ->> 'rejected')::boolean and r ->> 'reason' = 'no_hearts', 'tanpa hati ditolak');
  perform t.assert((select status from public.offline_sync_logs where client_activity_id = '33333333-3333-4333-8333-333333333333') = 'rejected', 'penolakan dicatat di log');

  -- pemulihan hati: 70 menit → +2
  update public.profiles set hearts_updated_at = now() - interval '70 minutes' where id = v_b;
  perform set_config('request.jwt.claim.sub', v_b::text, true);
  set local role authenticated;
  s := public.get_my_stats();
  reset role;
  perform t.assert((s ->> 'hearts')::int = 2, 'pulih 2 hati setelah 70 menit; dapat ' || (s ->> 'hearts'));

  update public.profiles set hearts_updated_at = now() - interval '10 hours' where id = v_b;
  perform set_config('request.jwt.claim.sub', v_b::text, true);
  set local role authenticated;
  s := public.get_my_stats();
  reset role;
  perform t.assert((s ->> 'hearts')::int = 5, 'hati tidak melebihi 5');

  -- mode latihan: tidak mengurangi hati, XP kecil
  perform set_config('request.jwt.claim.sub', v_b::text, true);
  set local role authenticated;
  r := public.submit_activity(gen_random_uuid(), 'practice', null, (select t.answers_for_lesson(v_l1, false)));
  reset role;
  perform t.assert((r ->> 'hearts_lost')::int = 0 and (r ->> 'hearts')::int = 5 and (r ->> 'xp_earned')::int = 0, 'latihan salah: hati aman, 0 XP');
  raise notice 'OK 6: hati';
end $$;

-- ===================================================================== 7: latihan (cap XP & pemulihan hati)
do $$
declare
  v_c uuid := 'c0000000-0000-4000-8000-000000000003';
  v_lesson uuid; v_ans jsonb; r jsonb; v_total int := 0; i int;
begin
  select l.id into v_lesson from public.lessons l join public.units u on u.id = l.unit_id
   where u.kind = 'vocabulary' order by u.sort_order, l.sort_order limit 1;
  v_ans := t.answers_for_lesson(v_lesson, true);
  update public.profiles set hearts = 2, hearts_updated_at = now() where id = v_c;

  perform set_config('request.jwt.claim.sub', v_c::text, true);
  set local role authenticated;
  r := public.submit_activity(gen_random_uuid(), 'practice', null, v_ans);
  reset role;
  perform t.assert((r ->> 'heart_refilled')::boolean and (r ->> 'hearts')::int = 3, 'latihan ≥80% memulihkan 1 hati');
  perform t.assert((r ->> 'xp_earned')::int = (r ->> 'correct')::int, 'latihan: 1 XP/benar');

  for i in 1..4 loop
    perform set_config('request.jwt.claim.sub', v_c::text, true);
    set local role authenticated;
    r := public.submit_activity(gen_random_uuid(), 'practice', null, v_ans);
    reset role;
  end loop;
  perform t.assert((select coalesce(sum(amount), 0) from public.user_xp where user_id = v_c and source = 'practice') = 30, 'XP latihan dibatasi 30 per hari');
  perform t.assert((select hearts from public.profiles where id = v_c) = 5, 'hati pulih sampai 5');
  raise notice 'OK 7: mode latihan';
end $$;

-- ===================================================================== 8: SRS & ulasan
do $$
declare
  v_a uuid := 'a0000000-0000-4000-8000-000000000001';
  v_lesson uuid; v_ans jsonb; r jsonb; sr record; v_items jsonb; v_due int;
begin
  select l.id into v_lesson from public.lessons l join public.units u on u.id = l.unit_id
   where u.kind = 'vocabulary' order by u.sort_order, l.sort_order limit 1;
  v_ans := t.answers_for_lesson(v_lesson, true);

  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;
  r := public.submit_activity(gen_random_uuid(), 'lesson', v_lesson, v_ans);
  reset role;
  perform t.assert((r ->> 'passed')::boolean, 'pelajaran kosakata lulus');
  perform t.assert((select count(*) from public.spaced_repetition where user_id = v_a and item_type = 'vocabulary') >= 8, 'kosakata masuk antrean SRS');
  for sr in select * from public.spaced_repetition where user_id = v_a loop
    perform t.assert(sr.repetitions = 1 and sr.interval_days = 1, 'jawab benar pertama: repetisi 1, interval 1 hari (beberapa soal pada kata sama tidak melipatgandakan interval)');
    perform t.assert(sr.next_review_at > now() and sr.next_review_at < now() + interval '25 hours', 'jatuh tempo ~besok');
  end loop;
  perform t.assert((r ->> 'achievements')::jsonb is not null, 'hasil memuat achievements');

  -- jawaban salah → lapse: repetisi 0, ease turun
  update public.profiles set hearts = 5 where id = v_a;
  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;
  r := public.submit_activity(gen_random_uuid(), 'practice', null, t.answers_for_lesson(v_lesson, false));
  reset role;
  perform t.assert((select count(*) from public.spaced_repetition where user_id = v_a and incorrect_count >= 1 and repetitions = 0 and ease_factor < 2.5) >= 1, 'jawab salah → lapse & ease turun');

  -- ulasan: set semua jatuh tempo
  update public.spaced_repetition set next_review_at = now() - interval '1 hour' where user_id = v_a;
  select count(*) into v_due from public.spaced_repetition where user_id = v_a;
  select jsonb_agg(jsonb_build_object('item_type', item_type, 'item_id', item_id, 'chosen_id', item_id)) into v_items
    from public.spaced_repetition where user_id = v_a;
  v_items := v_items || '[{"item_type":"vocabulary","item_id":"bukan-uuid","chosen_id":"x"},{"item_type":"hack","item_id":"x"}]'::jsonb;

  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;
  r := public.submit_review('44444444-4444-4444-8444-444444444444', v_items);
  reset role;
  perform t.assert((r ->> 'ok')::boolean and (r ->> 'total')::int = v_due and (r ->> 'correct')::int = v_due, 'semua kartu jatuh tempo diulas benar: ' || r::text);
  perform t.assert((r ->> 'xp_earned')::int = least(v_due * 2, 60), 'XP ulasan 2/kartu maks 60');
  perform t.assert((select count(*) from public.spaced_repetition where user_id = v_a and next_review_at <= now()) = 0, 'tidak ada lagi yang jatuh tempo');

  -- mengirim ulang kartu yang tidak jatuh tempo → ditolak
  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;
  r := public.submit_review('55555555-5555-4555-8555-555555555555', v_items);
  reset role;
  perform t.assert((r ->> 'rejected')::boolean and r ->> 'reason' = 'no_due_items', 'kartu belum jatuh tempo tidak memberi XP');

  -- jawaban ulasan salah: pilih item lain
  update public.spaced_repetition set next_review_at = now() - interval '1 hour' where user_id = v_a;
  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;
  r := public.submit_review(gen_random_uuid(), (select jsonb_agg(jsonb_build_object('item_type', item_type, 'item_id', item_id, 'chosen_id', gen_random_uuid())) from public.spaced_repetition where user_id = v_a));
  reset role;
  perform t.assert((r ->> 'correct')::int = 0 and (r ->> 'xp_earned')::int = 0, 'ulasan salah: 0 benar, 0 XP');
  perform t.assert((select bool_and(repetitions = 0 and interval_days = 1) from public.spaced_repetition where user_id = v_a), 'ulasan salah mereset repetisi');
  raise notice 'OK 8: SRS & ulasan';
end $$;

-- ===================================================================== 9: streak lintas hari
do $$
declare
  v_d uuid := 'd0000000-0000-4000-8000-000000000004';
  v_lesson uuid; v_ans jsonb; r1 jsonb; r2 jsonb; s jsonb;
begin
  select l.id into v_lesson from public.lessons l join public.units u on u.id = l.unit_id where u.kind = 'hiragana' order by u.sort_order, l.sort_order limit 1;
  v_ans := t.answers_for_lesson(v_lesson, true);
  perform set_config('request.jwt.claim.sub', v_d::text, true);
  set local role authenticated;
  r1 := public.submit_activity(gen_random_uuid(), 'practice', null, v_ans, now() - interval '1 day');
  r2 := public.submit_activity(gen_random_uuid(), 'practice', null, v_ans);
  s := public.get_my_stats();
  reset role;
  perform t.assert((r1 ->> 'streak')::int = 1, 'hari pertama: streak 1');
  perform t.assert((r2 ->> 'streak')::int = 2, 'hari berikutnya: streak 2; dapat ' || (r2 ->> 'streak'));
  perform t.assert((s ->> 'streak')::int = 2 and (s ->> 'longest_streak')::int = 2, 'get_my_stats konsisten');

  -- streak putus bila lewat satu hari penuh
  update public.user_streaks set last_activity_date = current_date - 5, current_streak = 9 where user_id = v_d;
  perform set_config('request.jwt.claim.sub', v_d::text, true);
  set local role authenticated;
  s := public.get_my_stats();
  reset role;
  perform t.assert((s ->> 'streak')::int = 0 and (s ->> 'longest_streak')::int >= 2, 'streak efektif 0 jika tidak aktif ≥2 hari');

  -- waktu aktivitas dari klien dibatasi (tidak bisa dimundurkan >3 hari / dimajukan ke masa depan)
  perform set_config('request.jwt.claim.sub', v_d::text, true);
  set local role authenticated;
  r1 := public.submit_activity('99999999-9999-4999-8999-999999999999', 'practice', null, v_ans, now() + interval '30 days');
  reset role;
  perform t.assert((select max(created_at) from public.exercise_attempts where activity_id = '99999999-9999-4999-8999-999999999999') <= now() + interval '1 second', 'timestamp masa depan dipotong ke sekarang');
  raise notice 'OK 9: streak';
end $$;

-- ===================================================================== 10: leaderboard & isolasi
do $$
declare
  v_a uuid := 'a0000000-0000-4000-8000-000000000001';
  v_b uuid := 'b0000000-0000-4000-8000-000000000002';
  n int; me int; r record;
begin
  perform set_config('request.jwt.claim.sub', v_b::text, true);
  set local role authenticated;
  select count(*) into n from public.lesson_progress where user_id = v_a;
  perform t.assert(n = 0, 'B tidak dapat melihat progres A');
  select count(*) into n from public.spaced_repetition where user_id = v_a;
  perform t.assert(n = 0, 'B tidak dapat melihat SRS A');
  select count(*) into n from public.offline_sync_logs where user_id = v_a;
  perform t.assert(n = 0, 'B tidak dapat melihat log sinkron A');

  select count(*), count(*) filter (where is_me) into n, me from public.get_leaderboard('weekly', 10);
  perform t.assert(n >= 1 and me = 1, 'leaderboard mingguan memuat pengguna sendiri');
  select * into r from public.get_leaderboard('total', 10) order by rank limit 1;
  perform t.assert(r.username = 'alice_test', 'peringkat 1 total XP adalah alice_test (' || r.username || ')');
  perform t.assert((select count(*) from public.get_leaderboard('monthly', 10)) >= 1, 'leaderboard bulanan');

  declare v_denied boolean := false; begin
    begin perform * from public.get_leaderboard('tahunan', 10); exception when sqlstate '22023' then v_denied := true; end;
    perform t.assert(v_denied, 'periode tidak valid ditolak');
  end;
  reset role;

  -- opt-out dari leaderboard
  update public.user_settings set show_on_leaderboard = false where user_id = v_a;
  perform set_config('request.jwt.claim.sub', v_b::text, true);
  set local role authenticated;
  perform t.assert((select count(*) from public.get_leaderboard('total', 50) where username = 'alice_test') = 0, 'pengguna opt-out tidak tampil');
  reset role;
  update public.user_settings set show_on_leaderboard = true where user_id = v_a;
  raise notice 'OK 10: leaderboard & isolasi data';
end $$;

-- ===================================================================== 11: admin
do $$
declare
  v_a uuid := 'a0000000-0000-4000-8000-000000000001';
  v_b uuid := 'b0000000-0000-4000-8000-000000000002';
  v_denied boolean; j jsonb; n int;
begin
  -- non-admin ditolak
  perform set_config('request.jwt.claim.sub', v_b::text, true);
  set local role authenticated;
  v_denied := false; begin perform public.admin_stats(); exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'admin_stats ditolak untuk non-admin');
  v_denied := false; begin perform public.admin_list_users('', 10, 0); exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'admin_list_users ditolak untuk non-admin');
  v_denied := false; begin perform public.admin_set_role(v_b, 'admin'); exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'user tidak dapat mengangkat dirinya jadi admin');
  reset role;

  -- admin pertama dibuat lewat SQL Editor (tanpa service key di browser)
  update public.profiles set role = 'admin' where id = v_a;

  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;
  j := public.admin_stats();
  perform t.assert((j ->> 'total_users')::int = 4 and (j ->> 'lessons_completed')::int >= 1, 'admin_stats berisi data: ' || left(j::text, 120));
  j := public.admin_list_users('alice', 10, 0);
  perform t.assert((j ->> 'total')::int = 2 and j -> 'rows' -> 0 ? 'email', 'admin_list_users mencari + memuat email');
  j := public.admin_lesson_stats();
  perform t.assert(jsonb_array_length(j) = 194, 'admin_lesson_stats memuat semua pelajaran');
  select count(*) into n from public.profiles;
  perform t.assert(n = 4, 'admin melihat semua profil');

  -- CRUD konten oleh admin
  insert into public.vocabulary (hiragana, kanji, meaning, category) values ('てすと', 'テスト', 'tes (dari admin)', 'school');
  update public.vocabulary set meaning = 'tes (diubah)' where hiragana = 'てすと';
  perform t.assert((select meaning from public.vocabulary where hiragana = 'てすと') = 'tes (diubah)', 'admin dapat membuat & mengubah kosakata');
  delete from public.vocabulary where hiragana = 'てすと';
  perform t.assert((select count(*) from public.courses) = 5, 'admin melihat kursus draf');

  v_denied := false; begin perform public.admin_set_role(v_a, 'user'); exception when insufficient_privilege then v_denied := true; end;
  perform t.assert(v_denied, 'admin tidak dapat menurunkan dirinya sendiri');
  perform public.admin_set_role(v_b, 'admin');
  reset role;
  perform t.assert((select role from public.profiles where id = v_b) = 'admin', 'admin dapat mengangkat admin lain');
  perform set_config('request.jwt.claim.sub', v_a::text, true);
  set local role authenticated;
  perform public.admin_set_role(v_b, 'user');
  reset role;
  perform t.assert((select role from public.profiles where id = v_b) = 'user', 'admin dapat menurunkan admin lain');
  raise notice 'OK 11: fitur admin';
end $$;

-- ===================================================================== 12: achievement lain
do $$
declare
  v_c uuid := 'c0000000-0000-4000-8000-000000000003';
  v_lesson uuid; r jsonb; n int;
begin
  -- selesaikan seluruh pelajaran hiragana → "Master Hiragana"
  for v_lesson in select l.id from public.lessons l join public.units u on u.id = l.unit_id
                   where u.kind = 'hiragana' order by u.sort_order, l.sort_order loop
    perform set_config('request.jwt.claim.sub', v_c::text, true);
    set local role authenticated;
    r := public.submit_activity(gen_random_uuid(), 'lesson', v_lesson, (select t.answers_for_lesson(v_lesson, true)));
    reset role;
  end loop;
  perform t.assert(exists (select 1 from public.user_achievements ua join public.achievements a on a.id = ua.achievement_id
                            where ua.user_id = v_c and a.code = 'hiragana_master'), 'Master Hiragana terbuka setelah semua pelajaran hiragana selesai');
  perform t.assert(not exists (select 1 from public.user_achievements ua join public.achievements a on a.id = ua.achievement_id
                            where ua.user_id = v_c and a.code = 'katakana_master'), 'Master Katakana belum terbuka');
  perform t.assert(exists (select 1 from public.user_achievements ua join public.achievements a on a.id = ua.achievement_id
                            where ua.user_id = v_c and a.code = 'ten_lessons'), 'achievement 10 pelajaran');
  perform t.assert((select total_xp from public.profiles where id = v_c) = (select sum(amount) from public.user_xp where user_id = v_c), 'total_xp konsisten dengan buku besar');
  select count(*) into n from public.user_xp where user_id = v_c and source = 'achievement';
  perform t.assert(n >= 2, 'hadiah XP achievement tercatat');
  raise notice 'OK 12: achievement';
end $$;

-- ===================================================================== 13: kursus N4 dapat diselesaikan penuh
do $$
declare
  v_c uuid := 'c0000000-0000-4000-8000-000000000003';
  v_lesson uuid; r jsonb; n int; v_total int; v_xp_before int;
begin
  select count(*) into v_total from public.lessons l join public.units u on u.id = l.unit_id join public.courses c on c.id = u.course_id where c.slug = 'n4';
  perform t.assert(v_total = 88, 'kursus N4 punya 88 pelajaran');
  perform t.assert(not exists (select 1 from public.user_achievements ua join public.achievements a on a.id = ua.achievement_id where ua.user_id = v_c and a.code = 'n4_basic'), 'N4 Dasar belum terbuka sebelum kursus selesai');
  select total_xp into v_xp_before from public.profiles where id = v_c;
  for v_lesson in select l.id from public.lessons l join public.units u on u.id = l.unit_id join public.courses c on c.id = u.course_id
                   where c.slug = 'n4' order by u.sort_order, l.sort_order loop
    perform set_config('request.jwt.claim.sub', v_c::text, true);
    set local role authenticated;
    r := public.submit_activity(gen_random_uuid(), 'lesson', v_lesson, (select t.answers_for_lesson(v_lesson, true)));
    reset role;
    perform t.assert((r ->> 'wrong')::int = 0 and (r ->> 'total')::int = jsonb_array_length(t.answers_for_lesson(v_lesson, true)), 'semua soal N4 menerima jawaban benar: ' || v_lesson::text || ' ' || r::text);
  end loop;
  select count(*) into n from public.lesson_progress lp join public.lessons l on l.id = lp.lesson_id join public.units u on u.id = l.unit_id join public.courses c on c.id = u.course_id
   where lp.user_id = v_c and c.slug = 'n4' and lp.status = 'completed';
  perform t.assert(n = 88, 'semua 88 pelajaran N4 selesai');
  perform t.assert(exists (select 1 from public.user_achievements ua join public.achievements a on a.id = ua.achievement_id where ua.user_id = v_c and a.code = 'n4_basic'), 'N4 Dasar terbuka setelah kursus N4 selesai');
  perform t.assert((select total_xp from public.profiles where id = v_c) > v_xp_before, 'XP bertambah');
  perform t.assert((select total_xp from public.profiles where id = v_c) = (select sum(amount) from public.user_xp where user_id = v_c), 'total_xp tetap konsisten dengan buku besar');
  raise notice 'OK 13: kursus N4';
end $$;

drop schema t cascade;
\echo 'SEMUA TES 10_logic_and_rls LULUS'
