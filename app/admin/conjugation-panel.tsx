'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase';

const fields = ['present_forms', 'preterite_forms', 'perfect_forms'] as const;
const labels = ['Gegenwart', 'Mitvergangenheit', 'Vergangenheit'];
type Verb = { verb: string; level: string; impersonal: boolean } & Record<
  (typeof fields)[number],
  string[]
>;
const empty = {
  verb: '',
  impersonal: false,
  present_forms: '',
  preterite_forms: '',
  perfect_forms: '',
};

export function ConjugationPanel({ level }: { level: string }) {
  const [rows, setRows] = useState<Verb[]>([]);
  const [draft, setDraft] = useState<typeof empty | null>(null);
  const [original, setOriginal] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data, error } = await supabase
      .from('conjugation_verbs')
      .select('*')
      .eq('level', level)
      .order('verb');
    if (error) setMessage(error.message);
    setRows(data ?? []);
  }
  useEffect(() => {
    void load();
  }, [level]);

  async function save() {
    if (!draft || busy) return;
    const split = (value: string) =>
      value.split('|').map((form) => form.trim());
    const values = {
      ...draft,
      verb: draft.verb.trim(),
      level,
      present_forms: split(draft.present_forms),
      preterite_forms: split(draft.preterite_forms),
      perfect_forms: split(draft.perfect_forms),
    };
    if (
      !values.verb ||
      fields.some(
        (field) =>
          values[field].length !== 6 || values[field].some((form) => !form),
      )
    ) {
      setMessage('Enter an infinitive and six nonempty forms for each tense.');
      return;
    }
    setBusy(true);
    const query = supabase.from('conjugation_verbs');
    const { error } = original
      ? await query.update(values).eq('verb', original)
      : await query.insert(values);
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setDraft(null);
    setMessage('Saved to both conjugation games.');
    await load();
  }

  return (
    <section className="space-y-4 rounded-2xl border p-5">
      <p>
        Both games share this verb list. Edits apply to Practice and to newly
        created battles.
      </p>
      <Button
        onClick={() => {
          setOriginal(null);
          setDraft(empty);
          setMessage('');
        }}
      >
        Add verb
      </Button>
      {draft && (
        <form
          className="space-y-3 rounded-xl border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <label className="block">
            Infinitive
            <Input
              value={draft.verb}
              onChange={(event) =>
                setDraft({ ...draft, verb: event.target.value })
              }
            />
          </label>
          <p>
            Separate the six forms with | in this order: ich, du, er/sie/es,
            wir, ihr, sie/Sie.
          </p>
          {fields.map((field, index) => (
            <label key={field} className="block">
              {labels[index]}
              <Input
                value={draft[field]}
                onChange={(event) =>
                  setDraft({ ...draft, [field]: event.target.value })
                }
              />
            </label>
          ))}
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.impersonal}
              onChange={(event) =>
                setDraft({ ...draft, impersonal: event.target.checked })
              }
            />{' '}
            Practise with es only
          </label>
          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>
              Save verb
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDraft(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
      {message && <p role="status">{message}</p>}
      <p>
        {rows.length} verbs at {level}
      </p>
      <ul className="divide-y">
        {rows.map((row) => (
          <li
            key={row.verb}
            className="flex items-center justify-between gap-3 py-2"
          >
            <span>{row.verb}</span>
            <Button
              variant="outline"
              aria-label={`Edit ${row.verb}`}
              onClick={() => {
                setOriginal(row.verb);
                setMessage('');
                setDraft({
                  verb: row.verb,
                  impersonal: row.impersonal,
                  present_forms: row.present_forms.join(' | '),
                  preterite_forms: row.preterite_forms.join(' | '),
                  perfect_forms: row.perfect_forms.join(' | '),
                });
                window.scrollTo(0, 0);
              }}
            >
              Edit
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
