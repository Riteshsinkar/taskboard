-- Taskboard schema. Paste this whole file into Supabase -> SQL Editor -> Run.

create table public.boards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  created_at timestamptz not null default now()
);

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  board_id uuid not null references public.boards (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  position double precision not null
);

create table public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  list_id uuid not null references public.lists (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  description text not null default '',
  labels text[] not null default '{}',
  due_date date,
  position double precision not null
);

create index lists_board_id_idx on public.lists (board_id);
create index cards_list_id_idx on public.cards (list_id);

-- Row Level Security: the database itself enforces "you only see your own data".
alter table public.boards enable row level security;
alter table public.lists enable row level security;
alter table public.cards enable row level security;

create policy "Users manage their own boards" on public.boards
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- A list may only be created inside a board you own.
create policy "Users manage their own lists" on public.lists
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.boards b
      where b.id = lists.board_id and b.user_id = (select auth.uid())
    )
  );

-- A card may only be created in (or moved to) a list you own.
create policy "Users manage their own cards" on public.cards
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.lists l
      where l.id = cards.list_id and l.user_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on public.boards, public.lists, public.cards to authenticated;
