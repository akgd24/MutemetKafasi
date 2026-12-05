-- MutemetKafası Forum — Supabase veritabanı kurulumu
-- Supabase panelinde: SQL Editor → New query → bu dosyanın tamamını yapıştır → Run.
-- Tekrar çalıştırmak güvenlidir (var olan tablolar silinmez, fonksiyon ve kurallar yenilenir).

-- ───────────────────────── Tablolar ─────────────────────────

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  rumuz text not null unique
    check (char_length(rumuz) between 3 and 24 and rumuz ~ '^[A-Za-z0-9ÇĞİÖŞÜçğıöşü_.-]+$'),
  is_admin boolean not null default false,
  banned boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.topics (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kategori text not null,
  baslik text not null check (char_length(baslik) between 10 and 150),
  icerik text not null check (char_length(icerik) between 20 and 5000),
  created_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now(),
  reply_count integer not null default 0,
  cozuldu boolean not null default false,
  best_reply_id bigint,
  hidden boolean not null default false
);
create index if not exists topics_activity_idx on public.topics (last_activity_at desc);
create index if not exists topics_kategori_idx on public.topics (kategori, last_activity_at desc);

create table if not exists public.replies (
  id bigint generated always as identity primary key,
  topic_id bigint not null references public.topics (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  icerik text not null check (char_length(icerik) between 2 and 5000),
  created_at timestamptz not null default now(),
  hidden boolean not null default false
);
create index if not exists replies_topic_idx on public.replies (topic_id, created_at);

create table if not exists public.reports (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  topic_id bigint references public.topics (id) on delete cascade,
  reply_id bigint references public.replies (id) on delete cascade,
  sebep text not null check (char_length(sebep) between 3 and 500),
  created_at timestamptz not null default now(),
  cozuldu boolean not null default false,
  check (topic_id is not null or reply_id is not null)
);

-- ───────────────────────── Yardımcı fonksiyonlar ─────────────────────────

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.can_post() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and not banned);
$$;

-- Yeni üye: kayıt sırasında verilen rumuzla profil oluştur
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, rumuz) values (new.id, new.raw_user_meta_data ->> 'rumuz');
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Rumuz boşta mı? (kayıt formunda kullanılır)
create or replace function public.rumuz_bos(r text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.profiles where lower(rumuz) = lower(r));
$$;

-- Konu eklenirken kullanıcının değiştirmemesi gereken alanları sabitle + sınır koy
create or replace function public.topics_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.created_at := now(); new.last_activity_at := now();
  new.reply_count := 0; new.cozuldu := false; new.best_reply_id := null; new.hidden := false;
  if (select count(*) from public.topics where user_id = new.user_id and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Bir saatte en fazla 5 konu açabilirsiniz.';
  end if;
  return new;
end $$;
drop trigger if exists topics_bi on public.topics;
create trigger topics_bi before insert on public.topics for each row execute function public.topics_before_insert();

create or replace function public.replies_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid(); new.created_at := now(); new.hidden := false;
  if (select count(*) from public.replies where user_id = new.user_id and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Bir saatte en fazla 30 cevap yazabilirsiniz.';
  end if;
  if not exists (select 1 from public.topics where id = new.topic_id and not hidden) then
    raise exception 'Konu bulunamadı.';
  end if;
  return new;
end $$;
drop trigger if exists replies_bi on public.replies;
create trigger replies_bi before insert on public.replies for each row execute function public.replies_before_insert();

-- Cevap sayısı ve son hareket zamanı
create or replace function public.replies_after_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare t bigint := coalesce(new.topic_id, old.topic_id);
begin
  update public.topics set
    reply_count = (select count(*) from public.replies where topic_id = t and not hidden),
    last_activity_at = greatest(created_at, coalesce((select max(created_at) from public.replies where topic_id = t and not hidden), created_at))
  where id = t;
  return null;
end $$;
drop trigger if exists replies_ai on public.replies;
create trigger replies_ai after insert or update of hidden or delete on public.replies
  for each row execute function public.replies_after_change();

create or replace function public.reports_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid(); new.created_at := now(); new.cozuldu := false;
  if (select count(*) from public.reports where user_id = new.user_id and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Çok fazla bildirim gönderdiniz, biraz sonra tekrar deneyin.';
  end if;
  return new;
end $$;
drop trigger if exists reports_bi on public.reports;
create trigger reports_bi before insert on public.reports for each row execute function public.reports_before_insert();

-- Soru sahibi: bir cevabı "çözüm" olarak işaretle (reply null → işareti kaldır)
create or replace function public.cozum_isaretle(t bigint, r bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.topics where id = t and (user_id = auth.uid() or public.is_admin())) then
    raise exception 'Bu işlem için yetkiniz yok.';
  end if;
  if r is not null and not exists (select 1 from public.replies where id = r and topic_id = t and not hidden) then
    raise exception 'Cevap bulunamadı.';
  end if;
  update public.topics set best_reply_id = r, cozuldu = (r is not null) where id = t;
end $$;

-- Yönetici: konu/cevap gizle-göster, üye engelle, bildirimi kapat
create or replace function public.yonet_gizle(tur text, kayit bigint, gizli boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Yetkiniz yok.'; end if;
  if tur = 'konu' then update public.topics set hidden = gizli where id = kayit;
  elsif tur = 'cevap' then update public.replies set hidden = gizli where id = kayit;
  else raise exception 'Geçersiz tür.'; end if;
end $$;

create or replace function public.yonet_engelle(uye uuid, engelli boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Yetkiniz yok.'; end if;
  update public.profiles set banned = engelli where id = uye and not is_admin;
end $$;

create or replace function public.yonet_bildirim_kapat(b bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Yetkiniz yok.'; end if;
  update public.reports set cozuldu = true where id = b;
end $$;

-- ───────────────────────── Erişim kuralları (RLS) ─────────────────────────

alter table public.profiles enable row level security;
alter table public.topics enable row level security;
alter table public.replies enable row level security;
alter table public.reports enable row level security;

drop policy if exists "profiller herkese açık" on public.profiles;
create policy "profiller herkese açık" on public.profiles for select using (true);

drop policy if exists "konular okunur" on public.topics;
create policy "konular okunur" on public.topics for select using (not hidden or public.is_admin());
drop policy if exists "üye konu açar" on public.topics;
create policy "üye konu açar" on public.topics for insert to authenticated with check (public.can_post());
drop policy if exists "yönetici konu siler" on public.topics;
create policy "yönetici konu siler" on public.topics for delete to authenticated using (public.is_admin());

drop policy if exists "cevaplar okunur" on public.replies;
create policy "cevaplar okunur" on public.replies for select using (not hidden or public.is_admin());
drop policy if exists "üye cevap yazar" on public.replies;
create policy "üye cevap yazar" on public.replies for insert to authenticated with check (public.can_post());
drop policy if exists "yönetici cevap siler" on public.replies;
create policy "yönetici cevap siler" on public.replies for delete to authenticated using (public.is_admin());

drop policy if exists "üye bildirir" on public.reports;
create policy "üye bildirir" on public.reports for insert to authenticated with check (public.can_post());
drop policy if exists "yönetici bildirimleri görür" on public.reports;
create policy "yönetici bildirimleri görür" on public.reports for select to authenticated using (public.is_admin());

-- Doğrudan güncelleme kapalı: değişiklikler yalnızca yukarıdaki fonksiyonlarla yapılır.
revoke update on public.profiles, public.topics, public.replies, public.reports from anon, authenticated;
revoke execute on function public.yonet_gizle(text, bigint, boolean), public.yonet_engelle(uuid, boolean),
  public.yonet_bildirim_kapat(bigint), public.cozum_isaretle(bigint, bigint) from anon;

-- ───────────────────────── Kendinizi yönetici yapın ─────────────────────────
-- Siteye kendi rumuzunuzla üye olduktan sonra şunu bir kez çalıştırın (RUMUZUNUZ yerine kendi rumuzunuz):
--   update public.profiles set is_admin = true where rumuz = 'RUMUZUNUZ';
