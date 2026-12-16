insert into storage.buckets (id, name, public, allowed_mime_types)
values ('restaurant-audio', 'restaurant-audio', true, array['audio/mpeg'])
on conflict (id) do nothing;
