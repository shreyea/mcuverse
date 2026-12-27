-- Assemble: seats (public names), posts, ballots and reports.
-- Run once on a new Supabase project: Dashboard > SQL Editor > paste > Run.
-- Visitors use the publishable key, so everything they may do is decided here.

create schema if not exists private;
revoke all on schema private from public;

create table public.seats (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 2 and 28),
  hero text not null check (hero ~ '^[a-z-]{2,40}$'),
  created_at timestamptz not null default now()
);

create table public.posts (
  id bigint generated always as identity primary key,
  author uuid not null default auth.uid() references public.seats (id) on delete cascade,
  room text not null check (room ~ '^[a-z0-9-]{2,40}$'),
  parent bigint references public.posts (id) on delete cascade,
  kind text not null check (kind in ('talk', 'theory', 'vote', 'rewatch')),
  body text not null check (body = btrim(body) and char_length(body) between 2 and 1200),
  options text[],
  spoils text check (spoils ~ '^[a-z0-9-]{2,40}$'),
  starts_at timestamptz,
  created_at timestamptz not null default now(),
  -- Kept by triggers. Visitors can read the first two and write none of them.
  tally integer[] not null default '{}',
  replies integer not null default 0,
  reports integer not null default 0,
  hidden boolean not null default false,
  check ((kind = 'vote') = (options is not null)),
  check ((kind = 'rewatch') = (starts_at is not null)),
  check (parent is null or kind = 'talk')
);
create index posts_room on public.posts (room, id desc) where parent is null;
create index posts_parent on public.posts (parent, id) where parent is not null;
create index posts_author on public.posts (author, created_at desc);

create table public.ballots (
  post bigint not null references public.posts (id) on delete cascade,
  voter uuid not null default auth.uid() references public.seats (id) on delete cascade,
  choice smallint not null,
  primary key (post, voter)
);
create index ballots_voter on public.ballots (voter);

create table public.reports (
  post bigint not null references public.posts (id) on delete cascade,
  reporter uuid not null default auth.uid() references public.seats (id) on delete cascade,
  reason text not null check (reason in ('spoiler', 'abuse', 'spam')),
  created_at timestamptz not null default now(),
  primary key (post, reporter)
);
create index reports_reporter on public.reports (reporter);

-- To ban someone: insert into private.banned (id) values ('their seat id');
create table private.banned (id uuid primary key references auth.users (id) on delete cascade, created_at timestamptz not null default now());
alter table private.banned enable row level security;

-- Triggers. They live in a private schema, so nobody can call them directly.
create function private.check_seat() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from private.banned b where b.id = new.id) then raise exception 'banned'; end if;
  return new;
end $$;

create function private.check_post() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  above public.posts;
begin
  if exists (select 1 from private.banned b where b.id = new.author) then raise exception 'banned'; end if;
  -- One at a time per person, so the speed limit can't be raced.
  perform pg_advisory_xact_lock(hashtextextended(new.author::text, 0));
  if (select count(*) from public.posts p where p.author = new.author and p.created_at > now() - interval '1 minute') >= 5
    or (select count(*) from public.posts p where p.author = new.author and p.created_at > now() - interval '1 day') >= 150
  then raise exception 'too_fast'; end if;
  if new.parent is not null then
    select * into above from public.posts p where p.id = new.parent;
    if above.id is null or above.parent is not null or above.hidden or above.room <> new.room then raise exception 'no_such_ticket'; end if;
    update public.posts set replies = replies + 1 where id = new.parent;
  end if;
  if new.kind = 'vote' and (
    array_ndims(new.options) is distinct from 1 or cardinality(new.options) not between 2 and 4
    or exists (select 1 from unnest(new.options) o where o is null or char_length(btrim(o)) not between 1 and 60)
  ) then raise exception 'bad_options'; end if;
  if new.kind = 'rewatch' and new.starts_at not between now() and now() + interval '1 year' then raise exception 'bad_time'; end if;
  new.tally := array_fill(0, array[case new.kind when 'vote' then cardinality(new.options) when 'talk' then 1 else 2 end]);
  return new;
end $$;

create function private.drop_reply() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.parent is not null then update public.posts set replies = greatest(0, replies - 1) where id = old.parent; end if;
  return null;
end $$;

create function private.count_ballot() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if exists (select 1 from private.banned b where b.id = new.voter) then raise exception 'banned'; end if;
    update public.posts set tally[new.choice + 1] = tally[new.choice + 1] + 1
      where id = new.post and not hidden and new.choice between 0 and cardinality(tally) - 1;
    if not found then raise exception 'no_such_ticket'; end if;
  else
    update public.posts set tally[old.choice + 1] = greatest(0, tally[old.choice + 1] - 1) where id = old.post;
  end if;
  return null;
end $$;

-- Three different people reporting a post hides it until the site owner looks.
create function private.count_report() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from private.banned b where b.id = new.reporter) then raise exception 'banned'; end if;
  update public.posts set reports = reports + 1, hidden = hidden or reports + 1 >= 3 where id = new.post;
  return null;
end $$;

create trigger check_seat before insert on public.seats for each row execute function private.check_seat();
create trigger check_post before insert on public.posts for each row execute function private.check_post();
create trigger drop_reply after delete on public.posts for each row execute function private.drop_reply();
create trigger count_ballot after insert or delete on public.ballots for each row execute function private.count_ballot();
create trigger count_report after insert on public.reports for each row execute function private.count_report();
revoke execute on all functions in schema private from public;

-- How many tickets hang in each room.
create view public.room_counts with (security_invoker = true) as
  select room, count(*)::integer as tickets from public.posts where parent is null and not hidden group by room;

-- Who may touch which columns.
revoke all on public.seats, public.posts, public.ballots, public.reports, public.room_counts from anon, authenticated;
grant select on public.seats, public.room_counts to anon, authenticated;
grant select (id, author, room, parent, kind, body, options, spoils, starts_at, created_at, tally, replies, hidden) on public.posts to anon, authenticated;
grant insert (name, hero), update (name, hero), delete on public.seats to authenticated;
grant insert (room, parent, kind, body, options, spoils, starts_at), delete on public.posts to authenticated;
grant select, insert (post, choice), delete on public.ballots to authenticated;
grant insert (post, reason) on public.reports to authenticated;

-- Which rows.
alter table public.seats enable row level security;
alter table public.posts enable row level security;
alter table public.ballots enable row level security;
alter table public.reports enable row level security;

create policy "Seats are public" on public.seats for select to anon, authenticated using (true);
create policy "Take your own seat" on public.seats for insert to authenticated
  with check (id = (select auth.uid()) and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false);
create policy "Change your own seat" on public.seats for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Leave your own seat" on public.seats for delete to authenticated using (id = (select auth.uid()));

create policy "Read what isn't hidden" on public.posts for select to anon, authenticated using (not hidden or author = (select auth.uid()));
create policy "Post as yourself" on public.posts for insert to authenticated with check (author = (select auth.uid()));
create policy "Remove your own post" on public.posts for delete to authenticated using (author = (select auth.uid()));

create policy "See your own ballots" on public.ballots for select to authenticated using (voter = (select auth.uid()));
create policy "Vote as yourself" on public.ballots for insert to authenticated with check (voter = (select auth.uid()));
create policy "Take your vote back" on public.ballots for delete to authenticated using (voter = (select auth.uid()));

create policy "Report as yourself" on public.reports for insert to authenticated with check (reporter = (select auth.uid()));
