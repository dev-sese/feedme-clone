-- 사용자 프로필: Auth 사용자 한 명당 한 행. 본인만 읽고, 표시 이름만 고칠 수 있다.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 본인 행만 조회·수정. 수정 정책은 USING과 WITH CHECK를 모두 둔다.
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Data API 권한: 로그인한 사용자가 읽고, 표시 이름 열만 고칠 수 있다.
-- email, created_at, updated_at, id는 클라이언트가 직접 바꿀 수 없다.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

-- 수정할 때마다 DB가 updated_at을 갱신하고 created_at은 그대로 둔다.
create function public.profiles_touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.profiles_touch_updated_at();

-- 가입 시 프로필을 만든다. 이메일은 이때 한 번만 Auth 사용자에서 복사한다.
-- security definer가 필요하다: auth.users 트리거는 가입하는 사용자 권한으로 돌지 않는다.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, created_at, updated_at)
  values (new.id, new.email, now(), now());
  return new;
end;
$$;

-- 트리거 함수는 RPC로 부를 수 없지만, 기본 EXECUTE 권한은 그대로 회수해 둔다.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.profiles_touch_updated_at() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 이미 가입한 사용자가 있으면 프로필을 채운다. 시각은 이 변경을 적용하는 때다.
insert into public.profiles (id, email, created_at, updated_at)
select id, email, now(), now() from auth.users
on conflict (id) do nothing;
