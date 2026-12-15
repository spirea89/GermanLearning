'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase';

export function RestaurantDishes() {
  const [id, setId] = useState('');
  const [dishes, setDishes] = useState('');
  const [source, setSource] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function update(action: 'load' | 'save' | 'delete') {
    const place_id = id.trim();
    if (!place_id || busy) return;
    const values = [
      ...new Set(
        dishes
          .split('\n')
          .map((dish) => dish.trim())
          .filter(Boolean),
      ),
    ];
    if (
      action === 'save' &&
      (!values.length ||
        values.length > 12 ||
        !/^https:\/\/[^\s]+$/.test(source.trim()))
    ) {
      setStatus('Enter 1–12 dishes and an HTTPS menu source.');
      return;
    }
    if (
      action === 'delete' &&
      !window.confirm('Remove this restaurant’s verified dishes?')
    )
      return;
    setBusy(true);
    try {
      const table = supabase.from('restaurant_dishes');
      if (action === 'load') {
        const { data, error } = await table
          .select('dishes,source_url')
          .eq('place_id', place_id)
          .maybeSingle();
        if (error) throw error;
        setDishes(data?.dishes?.join('\n') ?? '');
        setSource(data?.source_url ?? '');
        setStatus(
          data
            ? 'Verified dishes loaded.'
            : 'No verified dishes saved for this restaurant.',
        );
      } else {
        const { error } =
          action === 'save'
            ? await table.upsert({
                place_id,
                dishes: values,
                source_url: source.trim(),
              })
            : await table.delete().eq('place_id', place_id);
        if (error) throw error;
        if (action === 'delete') {
          setDishes('');
          setSource('');
        }
        setStatus(
          action === 'save'
            ? 'Verified dishes saved.'
            : 'Verified dishes removed.',
        );
      }
    } catch {
      setStatus('Could not complete the request. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-3 rounded-xl border p-5">
      <h2 className="text-xl font-semibold">Verified restaurant dishes</h2>
      <p>
        Copy the Place ID from the selected restaurant in Practice. Verify the
        dishes against its menu before saving.
      </p>
      <fieldset disabled={busy} className="space-y-3">
        <label className="block">
          Google Place ID
          <Input
            value={id}
            onChange={(event) => {
              setId(event.target.value);
              setDishes('');
              setSource('');
              setStatus('');
            }}
          />
        </label>
        <Button
          variant="outline"
          disabled={!id.trim()}
          onClick={() => void update('load')}
        >
          Load saved dishes
        </Button>
        <label className="block">
          Menu source URL
          <Input
            type="url"
            value={source}
            onChange={(event) => setSource(event.target.value)}
          />
        </label>
        <label className="block">
          Dish names, one per line
          <textarea
            className="block w-full rounded-md border bg-background p-2"
            rows={5}
            value={dishes}
            onChange={(event) => setDishes(event.target.value)}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button disabled={!id.trim()} onClick={() => void update('save')}>
            Save dishes
          </Button>
          <Button
            variant="outline"
            disabled={!id.trim()}
            onClick={() => void update('delete')}
          >
            Remove saved dishes
          </Button>
        </div>
      </fieldset>
      {status && <p role="status">{status}</p>}
    </section>
  );
}
