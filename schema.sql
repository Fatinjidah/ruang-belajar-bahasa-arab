-- Ruang Belajar Arab v4. Jalankan sekali pada project Supabase baru melalui SQL Editor.
begin;
create schema if not exists rba_private;
revoke all on schema rba_private from public, anon, authenticated;
create table public.groups(id smallint primary key check(id between 1 and 7),name text not null);
insert into public.groups select i,'Kelompok '||i from generate_series(1,7) i;
create table public.profiles(id uuid primary key references auth.users(id) on delete cascade, name text not null default 'Penjelajah', xp bigint not null default 0 check(xp>=0),level bigint generated always as (xp/100+1) stored,streak integer not null default 0 check(streak>=0),progress jsonb not null default '{}',updated_at timestamptz not null default now());
create table public.group_members(user_id uuid primary key references public.profiles(id) on delete cascade,group_id smallint not null references public.groups(id),role text not null default 'participant' check(role in ('participant','mentor')));
create index group_members_group_idx on public.group_members(group_id);
create table public.materials(id uuid primary key default gen_random_uuid(),title text not null,content text not null,group_id smallint references public.groups(id));
create table public.sessions(id uuid primary key default gen_random_uuid(),group_id smallint references public.groups(id),title text not null,starts_at timestamptz not null,ends_at timestamptz not null check(ends_at>starts_at),location text not null default '',material_id uuid references public.materials(id));
create table public.attendance(user_id uuid references public.profiles(id) on delete cascade,session_id uuid references public.sessions(id) on delete cascade,attended_at timestamptz not null default now(),xp_awarded int not null default 20,primary key(user_id,session_id));
create table public.game_scores(user_id uuid references public.profiles(id) on delete cascade,group_id smallint not null references public.groups(id),week date not null,game text not null default 'duel' check(game='duel'),score int not null check(score between 0 and 100),difficulty text not null check(difficulty in ('mudah','sedang','sulit')),created_at timestamptz not null default now(),primary key(user_id,week,game));
create index scores_week_idx on public.game_scores(week,group_id);
create table public.collected_words(user_id uuid references public.profiles(id) on delete cascade,word_id text not null,mastery int not null check(mastery between 1 and 2),primary key(user_id,word_id));
create table public.badges(user_id uuid references public.profiles(id) on delete cascade,badge_id text not null,earned_at timestamptz not null default now(),primary key(user_id,badge_id));
create table public.daily_missions(user_id uuid references public.profiles(id) on delete cascade,day date not null,kind text not null,count int not null check(count>=0),claimed boolean not null default false,opened boolean not null default false,primary key(user_id,day,kind));
create table public.recordings(id uuid primary key,user_id uuid not null references public.profiles(id) on delete cascade,group_id smallint not null references public.groups(id),scenario_id text not null check(scenario_id ~ '^(kampus|keluarga|pasar|perjalanan)-(mudah|sedang|sulit)$'),seconds int not null check(seconds between 1 and 60),path text unique not null,comment text check(char_length(comment)<=1000),created_at timestamptz not null default now(),check(path ~ ('^'||user_id::text||'/'||id::text||'\.(webm|ogg|m4a)$')));
create index recordings_group_idx on public.recordings(group_id,created_at desc);
create table rba_private.word_bank(id text primary key,arabic text not null,meaning text not null,difficulty text not null);
create table rba_private.duels(id uuid primary key default gen_random_uuid(),user_id uuid not null references public.profiles(id) on delete cascade,group_id smallint not null references public.groups(id),week date not null,difficulty text not null,questions jsonb not null,idx int not null default 0,hearts int not null default 5,points int not null default 0,done boolean not null default false,expires_at timestamptz not null default now()+interval '15 minutes',last_correct boolean,last_meaning text,unique(user_id,week));
create function public.asc_my_group() returns smallint language sql stable security definer set search_path='' as $$select group_id from public.group_members where user_id=auth.uid()$$;
create function public.asc_is_mentor(p_group smallint) returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.group_members where user_id=auth.uid() and group_id=p_group and role='mentor')$$;
create function rba_private.week_now() returns date language sql stable set search_path='' as $$select date_trunc('week',now() at time zone 'Asia/Jakarta')::date$$;
create function rba_private.new_user() returns trigger language plpgsql security definer set search_path='' as $$begin insert into public.profiles(id) values(new.id) on conflict do nothing;return new;end$$;
create trigger rba_new_user after insert on auth.users for each row execute function rba_private.new_user();
insert into public.profiles(id) select id from auth.users on conflict do nothing;
-- Seluruh tabel aplikasi mengaktifkan RLS. Tidak ada akses anon pada tabel ini.
alter table public.profiles enable row level security; revoke all on public.profiles from anon, authenticated; grant select on public.profiles to authenticated;
alter table public.groups enable row level security; revoke all on public.groups from anon, authenticated; grant select on public.groups to authenticated;
alter table public.group_members enable row level security; revoke all on public.group_members from anon, authenticated; grant select on public.group_members to authenticated;
alter table public.sessions enable row level security; revoke all on public.sessions from anon, authenticated; grant select on public.sessions to authenticated;
alter table public.materials enable row level security; revoke all on public.materials from anon, authenticated; grant select on public.materials to authenticated;
alter table public.attendance enable row level security; revoke all on public.attendance from anon, authenticated; grant select on public.attendance to authenticated;
alter table public.game_scores enable row level security; revoke all on public.game_scores from anon, authenticated; grant select on public.game_scores to authenticated;
alter table public.collected_words enable row level security; revoke all on public.collected_words from anon, authenticated; grant select on public.collected_words to authenticated;
alter table public.badges enable row level security; revoke all on public.badges from anon, authenticated; grant select on public.badges to authenticated;
alter table public.daily_missions enable row level security; revoke all on public.daily_missions from anon, authenticated; grant select on public.daily_missions to authenticated;
alter table public.recordings enable row level security; revoke all on public.recordings from anon, authenticated; grant select on public.recordings to authenticated;
alter table rba_private.word_bank enable row level security;
alter table rba_private.duels enable row level security;
create policy groups_read on public.groups for select to authenticated using(true);
create policy profiles_read on public.profiles for select to authenticated using(id=auth.uid());
create policy members_read on public.group_members for select to authenticated using(user_id=auth.uid() or group_id=public.asc_my_group());
create policy materials_read on public.materials for select to authenticated using(group_id is null or group_id=public.asc_my_group());
create policy sessions_read on public.sessions for select to authenticated using(group_id is null or group_id=public.asc_my_group());
create policy attendance_read on public.attendance for select to authenticated using(user_id=auth.uid() or exists(select 1 from public.group_members m where m.user_id=attendance.user_id and public.asc_is_mentor(m.group_id)));
create policy scores_read on public.game_scores for select to authenticated using(user_id=auth.uid() or group_id=public.asc_my_group());
create policy words_read on public.collected_words for select to authenticated using(user_id=auth.uid());
create policy badges_read on public.badges for select to authenticated using(user_id=auth.uid());
create policy missions_read on public.daily_missions for select to authenticated using(user_id=auth.uid());
create policy recordings_read on public.recordings for select to authenticated using(user_id=auth.uid() or public.asc_is_mentor(group_id));
grant insert(id,user_id,group_id,scenario_id,seconds,path),delete on public.recordings to authenticated;
create policy recordings_insert on public.recordings for insert to authenticated with check(user_id=auth.uid() and group_id=public.asc_my_group() and comment is null);
create policy recordings_delete on public.recordings for delete to authenticated using(user_id=auth.uid());
-- Private bucket: mentor hanya dapat mendengar rekaman yang terdaftar pada kelompoknya.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('recordings','recordings',false,12582912,array['audio/webm','audio/ogg','audio/mp4','audio/m4a','audio/x-m4a','video/mp4','video/webm']) on conflict(id) do nothing;
create policy rba_storage_insert on storage.objects for insert to authenticated with check(bucket_id='recordings' and (storage.foldername(name))[1]=auth.uid()::text and public.asc_my_group() is not null and name ~ ('^'||auth.uid()::text||'/[0-9a-f-]{36}\.(webm|ogg|m4a)$'));
create policy rba_storage_read on storage.objects for select to authenticated using(bucket_id='recordings' and ((storage.foldername(name))[1]=auth.uid()::text or exists(select 1 from public.recordings r where r.path=name and public.asc_is_mentor(r.group_id))));
create policy rba_storage_delete on storage.objects for delete to authenticated using(bucket_id='recordings' and (storage.foldername(name))[1]=auth.uid()::text);
create function public.asc_join_group(p_group int) returns void language plpgsql security definer set search_path='' as $$begin if auth.uid() is null or p_group not between 1 and 7 then raise exception 'Kelompok tidak valid';end if;insert into public.group_members(user_id,group_id) values(auth.uid(),p_group) on conflict(user_id) do nothing;if public.asc_my_group() is distinct from p_group then raise exception 'Perubahan kelompok harus melalui pengelola';end if;end$$;
-- XP latihan biasa bersifat kosmetik (client-side). Kompetisi tidak mempercayai XP ini.
create function public.asc_save_progress(p_progress jsonb) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); x bigint; s int; k text; v jsonb; d text; b jsonb;
begin
 if u is null or jsonb_typeof(p_progress)<>'object' or octet_length(p_progress::text)>40000 then raise exception 'Progres tidak valid';end if;
 x:=greatest(0,least(9007199254740000,coalesce((p_progress->>'xp')::bigint,0)));s:=greatest(0,least(100000,coalesce((p_progress#>>'{daily,streak}')::int,0)));
 update public.profiles set progress=p_progress,name=coalesce(nullif(left(trim(p_progress->>'name'),32),''),'Penjelajah'),xp=x,streak=s,updated_at=now() where id=u;
 for k,v in select key,value from jsonb_each(coalesce(p_progress#>'{daily,mastery}','{}')) loop
  if exists(select 1 from rba_private.word_bank where id=k) and v::text in ('1','2') then insert into public.collected_words values(u,k,v::text::int) on conflict(user_id,word_id) do update set mastery=greatest(collected_words.mastery,excluded.mastery);end if;
 end loop;
 for b in select value from jsonb_array_elements(coalesce(p_progress->'badges','[]')) loop
  k:=b#>>'{}';if k in ('streak5','recording','perfect','collector','xp1000','allregions') then insert into public.badges(user_id,badge_id) values(u,k) on conflict do nothing;end if;
 end loop;
 d:=p_progress#>>'{daily,date}';if d ~ '^\d{4}-\d{2}-\d{2}$' then
 for v in select value from jsonb_array_elements(coalesce(p_progress#>'{daily,missions}','[]')) loop
  k:=v->>'kind';if k in ('answers','correct','games','perfect','sentence','memory','flash','speaking') then insert into public.daily_missions values(u,d::date,k,greatest(0,least(10,(v->>'count')::int)),coalesce((v->>'claimed')::boolean,false),coalesce((v->>'opened')::boolean,false)) on conflict(user_id,day,kind) do update set count=greatest(daily_missions.count,excluded.count),claimed=daily_missions.claimed or excluded.claimed,opened=daily_missions.opened or excluded.opened;end if;
 end loop;end if;
end$$;
create function public.asc_sessions() returns jsonb language sql stable security definer set search_path='' as $$select coalesce(jsonb_agg(to_jsonb(q) order by starts_at),'[]') from (select s.id,s.title,s.group_id,s.starts_at,s.ends_at,s.location,coalesce(m.content,'') material,exists(select 1 from public.attendance a where a.user_id=auth.uid() and a.session_id=s.id) attended from public.sessions s left join public.materials m on m.id=s.material_id and (m.group_id is null or m.group_id=public.asc_my_group()) where auth.uid() is not null and (s.group_id is null or s.group_id=public.asc_my_group()) and s.ends_at>now()-interval '30 days') q$$;
create function public.asc_attendance_total() returns bigint language sql stable security definer set search_path='' as $$select coalesce(sum(xp_awarded),0) from public.attendance where user_id=auth.uid()$$;
create function public.asc_attend(p_session uuid) returns boolean language plpgsql security definer set search_path='' as $$declare n int;begin if auth.uid() is null or public.asc_my_group() is null or not exists(select 1 from public.sessions s where s.id=p_session and (s.group_id is null or s.group_id=public.asc_my_group()) and now() between s.starts_at and s.ends_at) then raise exception 'Sesi belum dibuka, telah berakhir, atau bukan kelompokmu';end if;insert into public.attendance(user_id,session_id) values(auth.uid(),p_session) on conflict do nothing;get diagnostics n=row_count;return n=1;end$$;
create function public.asc_comment_recording(p_id uuid,p_comment text) returns void language plpgsql security definer set search_path='' as $$begin if char_length(coalesce(p_comment,''))>1000 then raise exception 'Komentar terlalu panjang';end if;update public.recordings set comment=nullif(trim(p_comment),'') where id=p_id and public.asc_is_mentor(group_id);if not found then raise exception 'Akses ditolak';end if;end$$;
create function public.asc_leaderboard() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('week',rba_private.week_now(),'groups',(select jsonb_agg(to_jsonb(g) order by points desc,id) from (select a.id,a.name,coalesce((select sum(s.score) from public.game_scores s where s.group_id=a.id and s.week=rba_private.week_now()),0) points,(select count(*) from public.group_members m where m.group_id=a.id) members from public.groups a) g),'individuals',coalesce((select jsonb_agg(to_jsonb(r) order by points desc,id) from (select p.id,p.name,s.group_id,s.score points from public.game_scores s join public.profiles p on p.id=s.user_id where s.week=rba_private.week_now() order by s.score desc,p.id limit 150) r),'[]')) where auth.uid() is not null$$;
create function public.asc_previous_winner() returns boolean language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from public.game_scores me join (select week,group_id,sum(score) points from public.game_scores where week<rba_private.week_now() group by week,group_id) totals on totals.week=me.week and totals.group_id=me.group_id where me.user_id=auth.uid() and totals.points>0 and not exists(select 1 from public.game_scores s where s.week=me.week group by s.group_id having sum(s.score)>totals.points)) then
 insert into public.badges(user_id,badge_id) values(auth.uid(),'group_champion') on conflict do nothing;
 end if;
 return exists(select 1 from public.badges where user_id=auth.uid() and badge_id='group_champion');
end$$;
create function public.asc_group_directory() returns jsonb language sql stable security definer set search_path='' as $$select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.name)),'[]') from public.profiles p join public.group_members m on m.user_id=p.id where public.asc_is_mentor(m.group_id)$$;
create function rba_private.duel_json(d rba_private.duels) returns jsonb language sql stable set search_path='' as $$select jsonb_build_object('id',d.id,'week',d.week,'difficulty',d.difficulty,'index',d.idx,'hearts',d.hearts,'points',d.points,'done',d.done,'questions',(select jsonb_agg(q - 'answer' order by ord) from jsonb_array_elements(d.questions) with ordinality as a(q,ord)),'lastCorrect',d.last_correct,'lastMeaning',d.last_meaning,'ranked',true)$$;
create function rba_private.finalize(d rba_private.duels) returns void language sql set search_path='' as $$insert into public.game_scores(user_id,group_id,week,score,difficulty) values(d.user_id,d.group_id,d.week,d.points,d.difficulty) on conflict do nothing$$;
create function public.asc_duel_start(p_difficulty text) returns jsonb language plpgsql security definer set search_path='' as $$declare d rba_private.duels;qs jsonb;g smallint:=public.asc_my_group();begin
 if auth.uid() is null or g is null or p_difficulty not in ('mudah','sedang','sulit') then raise exception 'Pilih kelompok dan tingkat yang valid';end if;
 select * into d from rba_private.duels where user_id=auth.uid() and week=rba_private.week_now() for update;
 if not found then
 select jsonb_agg(jsonb_build_object('wordId',w.id,'arabic',w.arabic,'answer',w.meaning,'choices',(select jsonb_agg(c order by random()) from (select w.meaning c union all select meaning from (select meaning from rba_private.word_bank where meaning<>w.meaning order by random() limit 3) x) y))) into qs from (select * from rba_private.word_bank where difficulty=p_difficulty order by random() limit 10) w;
 insert into rba_private.duels(user_id,group_id,week,difficulty,questions) values(auth.uid(),g,rba_private.week_now(),p_difficulty,qs) on conflict(user_id,week) do nothing;
 select * into d from rba_private.duels where user_id=auth.uid() and week=rba_private.week_now() for update;
 end if;
 if not d.done and now()>d.expires_at then update rba_private.duels set done=true where id=d.id returning * into d;perform rba_private.finalize(d);end if;
 return rba_private.duel_json(d);end$$;
create function public.asc_duel_answer(p_id uuid,p_index int,p_choice text) returns jsonb language plpgsql security definer set search_path='' as $$declare d rba_private.duels;answer text;right_answer boolean;begin
 select * into d from rba_private.duels where id=p_id and user_id=auth.uid() for update;if not found then raise exception 'Duel tidak ditemukan';end if;
 if d.done or d.idx<>p_index then return rba_private.duel_json(d);end if;
 if now()>d.expires_at or d.week<>rba_private.week_now() then update rba_private.duels set done=true where id=d.id returning * into d;perform rba_private.finalize(d);return rba_private.duel_json(d);end if;
 if p_choice is null or not ((d.questions->d.idx->'choices') ? p_choice) then raise exception 'Pilihan tidak valid';end if;answer:=d.questions->d.idx->>'answer';right_answer:=p_choice=answer;
 update rba_private.duels set idx=idx+1,hearts=hearts-case when right_answer then 0 else 1 end,points=points+case when right_answer then 10 else 0 end,last_correct=right_answer,last_meaning=answer,done=(idx+1>=10 or (not right_answer and hearts<=1)) where id=d.id returning * into d;
 if d.done then perform rba_private.finalize(d);end if;return rba_private.duel_json(d);end$$;
-- Fungsi private tidak diekspos. Fungsi publik hanya untuk pengguna terautentikasi.
insert into rba_private.word_bank(id,arabic,meaning,difficulty) values
('kampus-1','كِتَابٌ','Buku','mudah'),
('kampus-2','قَلَمٌ','Pena','mudah'),
('kampus-3','فَصْلٌ','Ruang kelas','mudah'),
('kampus-4','طَالِبٌ','Mahasiswa laki-laki','mudah'),
('kampus-5','مُعَلِّمٌ','Guru laki-laki','mudah'),
('kampus-6','كُرْسِيٌّ','Kursi','mudah'),
('kampus-7','مَكْتَبَةٌ','Perpustakaan','sedang'),
('kampus-8','سَبُّورَةٌ','Papan tulis','sedang'),
('kampus-9','حَقِيبَةٌ','Tas','sedang'),
('kampus-10','جَامِعَةٌ','Universitas','sedang'),
('kampus-11','مُحَاضَرَةٌ','Perkuliahan','sedang'),
('kampus-12','وَاجِبٌ','Tugas','sedang'),
('kampus-13','اِمْتِحَانٌ','Ujian','sulit'),
('kampus-14','مُعْجَمٌ','Kamus','sulit'),
('kampus-15','بَحْثٌ','Penelitian','sulit'),
('kampus-16','تَخَصُّصٌ','Bidang studi','sulit'),
('keluarga-1','أَبٌ','Ayah','mudah'),
('keluarga-2','أُمٌّ','Ibu','mudah'),
('keluarga-3','أَخٌ','Saudara laki-laki','mudah'),
('keluarga-4','أُخْتٌ','Saudara perempuan','mudah'),
('keluarga-5','بَيْتٌ','Rumah','mudah'),
('keluarga-6','بَابٌ','Pintu','mudah'),
('keluarga-7','جَدٌّ','Kakek','sedang'),
('keluarga-8','جَدَّةٌ','Nenek','sedang'),
('keluarga-9','مَطْبَخٌ','Dapur','sedang'),
('keluarga-10','غُرْفَةٌ','Kamar','sedang'),
('keluarga-11','نَافِذَةٌ','Jendela','sedang'),
('keluarga-12','حَدِيقَةٌ','Kebun','sedang'),
('keluarga-13','عَمٌّ','Paman dari pihak ayah','sulit'),
('keluarga-14','خَالٌ','Paman dari pihak ibu','sulit'),
('keluarga-15','قَرِيبٌ','Kerabat','sulit'),
('keluarga-16','مَسْؤُولِيَّةٌ','Tanggung jawab','sulit'),
('pasar-1','سُوقٌ','Pasar','mudah'),
('pasar-2','خُبْزٌ','Roti','mudah'),
('pasar-3','مَاءٌ','Air','mudah'),
('pasar-4','تُفَّاحَةٌ','Apel','mudah'),
('pasar-5','مَوْزٌ','Pisang','mudah'),
('pasar-6','أَرُزٌّ','Beras','mudah'),
('pasar-7','ثَمَنٌ','Harga','sedang'),
('pasar-8','بَائِعٌ','Penjual laki-laki','sedang'),
('pasar-9','زَبُونٌ','Pelanggan','sedang'),
('pasar-10','خُضْرَوَاتٌ','Sayuran','sedang'),
('pasar-11','فَوَاكِهُ','Buah-buahan','sedang'),
('pasar-12','مِيزَانٌ','Timbangan','sedang'),
('pasar-13','فَاتُورَةٌ','Tagihan','sulit'),
('pasar-14','تَخْفِيضٌ','Potongan harga','sulit'),
('pasar-15','بِضَاعَةٌ','Barang dagangan','sulit'),
('pasar-16','مُسَاوَمَةٌ','Tawar-menawar','sulit'),
('perjalanan-1','سَيَّارَةٌ','Mobil','mudah'),
('perjalanan-2','حَافِلَةٌ','Bus','mudah'),
('perjalanan-3','قِطَارٌ','Kereta','mudah'),
('perjalanan-4','طَائِرَةٌ','Pesawat','mudah'),
('perjalanan-5','طَرِيقٌ','Jalan','mudah'),
('perjalanan-6','خَرِيطَةٌ','Peta','mudah'),
('perjalanan-7','مَحَطَّةٌ','Stasiun','sedang'),
('perjalanan-8','مَطَارٌ','Bandara','sedang'),
('perjalanan-9','تَذْكِرَةٌ','Tiket','sedang'),
('perjalanan-10','فُنْدُقٌ','Hotel','sedang'),
('perjalanan-11','يَمِينٌ','Kanan','sedang'),
('perjalanan-12','يَسَارٌ','Kiri','sedang'),
('perjalanan-13','وِجْهَةٌ','Tujuan perjalanan','sulit'),
('perjalanan-14','جَوَازُ السَّفَرِ','Paspor','sulit'),
('perjalanan-15','مَغَادَرَةٌ','Keberangkatan','sulit'),
('perjalanan-16','اِسْتِكْشَافٌ','Penjelajahan','sulit');
revoke all on function public.asc_my_group() from public, anon, authenticated; grant execute on function public.asc_my_group() to authenticated;
revoke all on function public.asc_is_mentor(smallint) from public, anon, authenticated; grant execute on function public.asc_is_mentor(smallint) to authenticated;
revoke all on function public.asc_join_group(int) from public, anon, authenticated; grant execute on function public.asc_join_group(int) to authenticated;
revoke all on function public.asc_save_progress(jsonb) from public, anon, authenticated; grant execute on function public.asc_save_progress(jsonb) to authenticated;
revoke all on function public.asc_sessions() from public, anon, authenticated; grant execute on function public.asc_sessions() to authenticated;
revoke all on function public.asc_attend(uuid) from public, anon, authenticated; grant execute on function public.asc_attend(uuid) to authenticated;
revoke all on function public.asc_comment_recording(uuid,text) from public, anon, authenticated; grant execute on function public.asc_comment_recording(uuid,text) to authenticated;
revoke all on function public.asc_leaderboard() from public, anon, authenticated; grant execute on function public.asc_leaderboard() to authenticated;
revoke all on function public.asc_previous_winner() from public, anon, authenticated; grant execute on function public.asc_previous_winner() to authenticated;
revoke all on function public.asc_duel_start(text) from public, anon, authenticated; grant execute on function public.asc_duel_start(text) to authenticated;
revoke all on function public.asc_duel_answer(uuid,int,text) from public, anon, authenticated; grant execute on function public.asc_duel_answer(uuid,int,text) to authenticated;
revoke all on function public.asc_attendance_total() from public, anon, authenticated; grant execute on function public.asc_attendance_total() to authenticated;
revoke all on function public.asc_group_directory() from public, anon, authenticated; grant execute on function public.asc_group_directory() to authenticated;
revoke all on all functions in schema rba_private from public, anon, authenticated;
commit;
