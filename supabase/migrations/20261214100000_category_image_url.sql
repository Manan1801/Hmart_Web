-- Lets admins attach a photo to each category (Admin → Categories → Image URL).
-- The storefront shows this image on category tiles, menus and banners and
-- falls back to built-in illustrated artwork when it is empty.
alter table public.categories
  add column if not exists image_url text;

alter table public.categories
  drop constraint if exists categories_image_url_length;

alter table public.categories
  add constraint categories_image_url_length
  check (image_url is null or char_length(image_url) <= 2000);
