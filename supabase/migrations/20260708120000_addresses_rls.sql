begin;

-- ─── Addresses RLS ────────────────────────────────────────────────────────────
-- The pre-existing public.addresses table has RLS enabled but ships with NO
-- policies, so every buyer insert/select is denied by default ("new row violates
-- row-level security policy"). Add per-user CRUD policies scoped to auth.uid().
-- The order-creation RPC reads addresses as SECURITY DEFINER, so it is unaffected.

alter table public.addresses enable row level security;

grant select, insert, update, delete on public.addresses to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'addresses'
      and policyname = 'Users can read their own addresses'
  ) then
    create policy "Users can read their own addresses"
    on public.addresses
    for select
    to authenticated
    using ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'addresses'
      and policyname = 'Users can create their own addresses'
  ) then
    create policy "Users can create their own addresses"
    on public.addresses
    for insert
    to authenticated
    with check ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'addresses'
      and policyname = 'Users can update their own addresses'
  ) then
    create policy "Users can update their own addresses"
    on public.addresses
    for update
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'addresses'
      and policyname = 'Users can delete their own addresses'
  ) then
    create policy "Users can delete their own addresses"
    on public.addresses
    for delete
    to authenticated
    using ((select auth.uid()) = user_id);
  end if;
end;
$$;

commit;
