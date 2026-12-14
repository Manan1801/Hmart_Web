-- Lets signed-in users read their own role assignments, which the app uses to
-- decide who can open /admin and /delivery. Safe to run more than once.
begin;

create or replace function public.user_has_role(role_code text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = (select auth.uid())
      and r.code = role_code
  );
$$;

revoke all on function public.user_has_role(text) from public;
grant execute on function public.user_has_role(text) to authenticated;

grant select on public.roles to authenticated;
grant select on public.user_roles to authenticated;

drop policy if exists "Authenticated users can read roles" on public.roles;
create policy "Authenticated users can read roles"
on public.roles for select to authenticated
using (true);

drop policy if exists "Users can read their own role assignments" on public.user_roles;
create policy "Users can read their own role assignments"
on public.user_roles for select to authenticated
using ((select auth.uid()) = user_id);

commit;
