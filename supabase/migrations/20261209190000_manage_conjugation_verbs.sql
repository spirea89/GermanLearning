grant insert, update on public.conjugation_verbs to authenticated;

create policy "Admins can add conjugation verbs" on public.conjugation_verbs
for insert to authenticated
with check (exists (select 1 from public.app_admins where user_id = (select auth.uid())));

create policy "Admins can edit conjugation verbs" on public.conjugation_verbs
for update to authenticated
using (exists (select 1 from public.app_admins where user_id = (select auth.uid())))
with check (exists (select 1 from public.app_admins where user_id = (select auth.uid())));
