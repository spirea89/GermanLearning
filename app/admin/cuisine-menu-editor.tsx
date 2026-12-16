'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  readCuisineMenus,
  validMenus,
  type CuisineMenu,
} from '@/lib/cuisine-menus';
import { supabase } from '@/lib/supabase';

export function CuisineMenuEditor() {
  const [menus, setMenus] = useState<CuisineMenu[] | null>(null);
  const [status, setStatus] = useState('Loading menus…');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void readCuisineMenus().then(({ data, error }) => {
      if (!error && validMenus(data?.menus)) {
        setMenus(data.menus);
        setStatus('');
      } else setStatus('Could not load the menu catalog.');
    });
  }, []);
  function edit(index: number, menu: CuisineMenu) {
    setMenus(
      (current) =>
        current?.map((item, i) => (i === index ? menu : item)) ?? null,
    );
  }
  async function save() {
    const clean = menus?.map(({ cuisine, dishes }) => ({
      cuisine: cuisine.trim(),
      dishes: [...new Set(dishes.map((dish) => dish.trim()).filter(Boolean))],
    }));
    if (!validMenus(clean)) {
      setStatus(
        'Use unique cuisine names and add at least one dish to each menu.',
      );
      return;
    }
    setBusy(true);
    const { error } = await supabase
      .from('cuisine_menus')
      .upsert({ id: 'restaurant', menus: clean });
    setBusy(false);
    setStatus(error ? 'Could not save menus.' : 'Menu catalog saved.');
    if (!error) setMenus(clean);
  }
  async function importFile(file: File) {
    setBusy(true);
    try {
      if (file.size > 1_000_000) throw Error();
      const data = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
      if (data?.version !== 1 || !validMenus(data.menus)) throw Error();
      if (!window.confirm('Replace the menu draft with the imported catalog?'))
        return;
      setMenus(data.menus);
      setStatus(
        'Catalog imported. Review it and select Save menus to publish.',
      );
    } catch {
      setStatus('Choose a valid version 1 cuisine menu JSON file.');
    } finally {
      setBusy(false);
    }
  }
  function exportFile() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, menus }, null, 2)], {
        type: 'application/json',
      }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lernzeit-cuisine-menus.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section className="space-y-3 rounded-xl border p-5">
      <h2 className="text-xl font-semibold">Cuisine menu catalog</h2>
      {status && <p role="status">{status}</p>}
      {menus && (
        <fieldset disabled={busy} className="space-y-3">
          {menus.map((menu, index) => (
            <div key={index} className="space-y-2 rounded-lg border p-3">
              <label className="block">
                Cuisine
                <input
                  className="block w-full rounded border p-2"
                  value={menu.cuisine}
                  onChange={(event) =>
                    edit(index, { ...menu, cuisine: event.target.value })
                  }
                />
              </label>
              <label className="block">
                Dishes, one per line
                <textarea
                  className="block w-full rounded border p-2"
                  value={menu.dishes.join('\n')}
                  onChange={(event) =>
                    edit(index, {
                      ...menu,
                      dishes: event.target.value.split('\n'),
                    })
                  }
                />
              </label>
              <Button
                variant="outline"
                onClick={() => setMenus(menus.filter((_, i) => i !== index))}
              >
                Remove cuisine
              </Button>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => setMenus([...menus, { cuisine: '', dishes: [] }])}
            >
              Add cuisine
            </Button>
            <label className="rounded-lg border p-2">
              Import menu JSON{' '}
              <input
                type="file"
                accept=".json,application/json"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  if (file) void importFile(file);
                }}
              />
            </label>
            <Button
              variant="outline"
              disabled={!validMenus(menus)}
              onClick={exportFile}
            >
              Export menu JSON
            </Button>
            <Button onClick={() => void save()}>Save menus</Button>
          </div>
        </fieldset>
      )}
    </section>
  );
}
