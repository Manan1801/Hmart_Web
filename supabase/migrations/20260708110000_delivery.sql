begin;

-- The delivery_partner role is already seeded in the auth/profile migration;
-- ensure it exists in case migrations are applied out of order.
insert into public.roles (code, name, description)
values ('delivery_partner', 'Delivery Partner', 'Delivery operations access.')
on conflict (code) do nothing;

-- ─── Deliveries ───────────────────────────────────────────────────────────────
-- Column names match server/src/services/delivery.service.ts exactly.

create table if not exists public.deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) unique,
  partner_id uuid not null references auth.users (id),
  status text not null default 'assigned'
    check (status in ('assigned', 'accepted', 'picked_up', 'in_transit', 'delivered', 'failed')),
  tracking_number text,
  note text,
  assigned_at timestamptz not null default now(),
  accepted_at timestamptz,
  picked_up_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists deliveries_partner_id_idx on public.deliveries (partner_id);
create index if not exists deliveries_order_id_idx on public.deliveries (order_id);

create table if not exists public.delivery_status_events (
  id uuid primary key default gen_random_uuid(),
  delivery_id uuid not null references public.deliveries (id) on delete cascade,
  status text not null,
  note text,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create index if not exists delivery_status_events_delivery_id_idx
  on public.delivery_status_events (delivery_id);

grant select on public.deliveries to authenticated;
grant select on public.delivery_status_events to authenticated;

alter table public.deliveries enable row level security;
alter table public.delivery_status_events enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'deliveries'
      and policyname = 'Admins manage deliveries'
  ) then
    create policy "Admins manage deliveries"
    on public.deliveries
    for all
    to authenticated
    using (public.user_has_role('admin'))
    with check (public.user_has_role('admin'));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'deliveries'
      and policyname = 'Partners read their own deliveries'
  ) then
    create policy "Partners read their own deliveries"
    on public.deliveries
    for select
    to authenticated
    using ((select auth.uid()) = partner_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'deliveries'
      and policyname = 'Buyers read deliveries for their orders'
  ) then
    create policy "Buyers read deliveries for their orders"
    on public.deliveries
    for select
    to authenticated
    using (
      exists (
        select 1 from public.orders o
        where o.id = deliveries.order_id
          and o.buyer_id = (select auth.uid())
      )
    );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'delivery_status_events'
      and policyname = 'Admins manage delivery events'
  ) then
    create policy "Admins manage delivery events"
    on public.delivery_status_events
    for all
    to authenticated
    using (public.user_has_role('admin'))
    with check (public.user_has_role('admin'));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'delivery_status_events'
      and policyname = 'Partners read events for their deliveries'
  ) then
    create policy "Partners read events for their deliveries"
    on public.delivery_status_events
    for select
    to authenticated
    using (
      exists (
        select 1 from public.deliveries d
        where d.id = delivery_status_events.delivery_id
          and d.partner_id = (select auth.uid())
      )
    );
  end if;
end;
$$;

commit;
