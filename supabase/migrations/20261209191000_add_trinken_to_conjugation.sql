insert into public.conjugation_verbs
  (verb, level, present_forms, preterite_forms, perfect_forms, impersonal)
values (
  'trinken', 'B1',
  array['trinke','trinkst','trinkt','trinken','trinkt','trinken'],
  array['trank','trankst','trank','tranken','trankt','tranken'],
  array['habe getrunken','hast getrunken','hat getrunken','haben getrunken','habt getrunken','haben getrunken'],
  false
)
on conflict (verb) do nothing;
