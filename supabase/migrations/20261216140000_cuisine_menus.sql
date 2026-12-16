create table public.cuisine_menus (
  id text primary key,
  menus jsonb not null check (jsonb_typeof(menus) = 'array')
);
alter table public.cuisine_menus enable row level security;
grant select on public.cuisine_menus to anon, authenticated;
grant insert, update on public.cuisine_menus to authenticated;
create policy "Read cuisine menus" on public.cuisine_menus for select using (true);
create policy "Admins maintain cuisine menus" on public.cuisine_menus for all to authenticated
using (exists (select 1 from public.app_admins where user_id = (select auth.uid())))
with check (exists (select 1 from public.app_admins where user_id = (select auth.uid())));
insert into public.cuisine_menus values ('restaurant', '[
  {"cuisine":"Italian","dishes":["Pizza Margherita","Pasta mit Tomatensoße","Pilzrisotto"]},
  {"cuisine":"Japanese / Sushi","dishes":["Gemüse-Ramen","Lachs-Nigiri","Avocado-Maki"]},
  {"cuisine":"German","dishes":["Bratwurst mit Kartoffelsalat","Käsespätzle","Kartoffelsuppe"]},
  {"cuisine":"Asian Fusion","dishes":["Bao mit Gemüse","Reisnudeln mit Tofu","Gyoza"]},
  {"cuisine":"Austrian","dishes":["Wiener Schnitzel","Käsespätzle","Gulasch"]}
]');
