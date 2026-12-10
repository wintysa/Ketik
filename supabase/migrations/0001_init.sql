-- Skema yang SUDAH diterapkan ke proyek Supabase "ketik" (lrdnrgkecdzdocsliwlh).
-- Disimpan sebagai catatan / untuk membuat ulang di proyek lain.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null default '',
  bio text not null default '' check (char_length(bio) <= 280),
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default '' check (char_length(title) <= 160),
  subtitle text not null default '' check (char_length(subtitle) <= 240),
  slug text,
  content text not null default '',
  settings jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','published','unlisted')),
  tags text[] not null default '{}' check (coalesce(array_length(tags,1),0) <= 5),
  word_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  unique (author_id, slug),
  check (status = 'draft' or slug is not null)
);
create index posts_feed_idx on public.posts (status, published_at desc);
create index posts_author_idx on public.posts (author_id, updated_at desc);
create index posts_tags_idx on public.posts using gin (tags);

create table public.claps (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  count integer not null default 0 check (count between 0 and 50),
  primary key (post_id, user_id)
);
create index claps_user_idx on public.claps (user_id);
create table public.bookmarks (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index bookmarks_user_idx on public.bookmarks (user_id);

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;
create trigger posts_touch before update on public.posts
for each row execute function public.touch_updated_at();

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare base text; candidate text; n int := 0;
begin
  base := lower(regexp_replace(split_part(coalesce(new.email,'penulis'),'@',1), '[^a-zA-Z0-9_]', '', 'g'));
  if char_length(base) < 3 then base := 'penulis'; end if;
  base := left(base, 18);
  candidate := base;
  while exists (select 1 from public.profiles where username = candidate) loop
    n := n + 1;
    candidate := base || n::text;
  end loop;
  insert into public.profiles (id, username, display_name, avatar_url)
  values (new.id, candidate,
          coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', candidate),
          new.raw_user_meta_data->>'avatar_url');
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.claps enable row level security;
alter table public.bookmarks enable row level security;

create policy "profil bisa dibaca semua" on public.profiles for select using (true);
create policy "ubah profil sendiri" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "baca tulisan terbit atau milik sendiri" on public.posts for select
  using (status in ('published','unlisted') or (select auth.uid()) = author_id);
create policy "tulis milik sendiri" on public.posts for insert to authenticated
  with check ((select auth.uid()) = author_id);
create policy "ubah milik sendiri" on public.posts for update to authenticated
  using ((select auth.uid()) = author_id) with check ((select auth.uid()) = author_id);
create policy "hapus milik sendiri" on public.posts for delete to authenticated
  using ((select auth.uid()) = author_id);

create policy "tepuk bisa dibaca semua" on public.claps for select using (true);
create policy "tepuk milik sendiri" on public.claps for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "ubah tepuk sendiri" on public.claps for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "bookmark sendiri dibaca" on public.bookmarks for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "bookmark sendiri ditambah" on public.bookmarks for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "bookmark sendiri dihapus" on public.bookmarks for delete to authenticated
  using ((select auth.uid()) = user_id);
