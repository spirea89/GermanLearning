create table public.place_dialogues (
  kind text primary key,
  turns jsonb not null check (jsonb_typeof(turns) = 'object' and turns ? 'start')
);

alter table public.place_dialogues enable row level security;
grant select on public.place_dialogues to anon, authenticated;
grant insert, update on public.place_dialogues to authenticated;
create policy "Read place dialogues" on public.place_dialogues for select using (true);
create policy "Admins add place dialogues" on public.place_dialogues for insert to authenticated
with check (exists (select 1 from public.app_admins where user_id = (select auth.uid())));
create policy "Admins edit place dialogues" on public.place_dialogues for update to authenticated
using (exists (select 1 from public.app_admins where user_id = (select auth.uid())))
with check (exists (select 1 from public.app_admins where user_id = (select auth.uid())));

insert into public.place_dialogues values ('restaurant', $dialogue${"start":{"line":"Guten Abend! Wie kann ich Ihnen helfen?","choices":[{"text":"Haben Sie einen Tisch für zwei?","next":"menu"},{"text":"Guten Abend. Wir möchten etwas essen.","next":"menu"}]},"menu":{"line":"Sehr gern. Hier ist die Speisekarte. Möchten Sie schon etwas trinken?","choices":[{"text":"Ein Wasser, bitte.","next":"food"},{"text":"Einen Apfelsaft, bitte.","next":"food"}]},"food":{"line":"Kommt sofort. Was möchten Sie essen?","choices":[{"text":"Ich hätte gern die Suppe.","next":"bill"},{"text":"Für mich bitte den Salat.","next":"bill"}]},"bill":{"line":"Gerne! … Hat es Ihnen geschmeckt?","choices":[{"text":"Ja, danke. Die Rechnung, bitte.","next":"pay"},{"text":"Sehr gut! Können wir bitte bezahlen?","next":"pay"}]},"pay":{"line":"Natürlich. Zahlen Sie bar oder mit Karte?","choices":[{"text":"Mit Karte, bitte.","next":"end"},{"text":"Bar, bitte.","next":"end"}]},"end":{"line":"Vielen Dank und auf Wiedersehen!","choices":[]}}$dialogue$);
