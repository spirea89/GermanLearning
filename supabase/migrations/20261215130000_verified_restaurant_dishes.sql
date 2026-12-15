create table public.restaurant_dishes (
  place_id text primary key check (length(place_id) between 1 and 300),
  dishes text[] not null check (cardinality(dishes) between 1 and 12),
  source_url text not null check (source_url like 'https://%')
);

alter table public.restaurant_dishes enable row level security;
grant select on public.restaurant_dishes to anon, authenticated;
grant insert, update, delete on public.restaurant_dishes to authenticated;
create policy "Read restaurant dishes" on public.restaurant_dishes for select using (true);
create policy "Admins maintain restaurant dishes" on public.restaurant_dishes
for all to authenticated
using (exists (select 1 from public.app_admins where user_id = (select auth.uid())))
with check (exists (select 1 from public.app_admins where user_id = (select auth.uid())));
