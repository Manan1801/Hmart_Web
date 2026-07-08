begin;

-- ─── Shipping fee helper ──────────────────────────────────────────────────────
-- create_order_from_cart / create_order_from_cart_for_user call
-- public.hmart_shipping_amount(numeric), but the checkout_foundation migration
-- that defined it was never applied to the live DB (schema drift), so order
-- creation fails at runtime with "function ... does not exist". Recreate it here.
-- Free shipping at/above ₹1000, otherwise ₹99.

create or replace function public.hmart_shipping_amount(p_subtotal numeric)
returns numeric
language sql
immutable
as $$
  select case when coalesce(p_subtotal, 0) >= 1000 then 0::numeric else 99::numeric end;
$$;

revoke all on function public.hmart_shipping_amount(numeric) from public;
grant execute on function public.hmart_shipping_amount(numeric) to authenticated;
grant execute on function public.hmart_shipping_amount(numeric) to service_role;

commit;
