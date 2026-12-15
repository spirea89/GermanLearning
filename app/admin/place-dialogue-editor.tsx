'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { RestaurantDishes } from './restaurant-dishes';
import { supabase } from '@/lib/supabase';
import {
  placeTypes,
  readDialogue,
  validDialogue,
  type Dialogue,
} from '@/lib/place-dialogues';

export function PlaceDialogueEditor() {
  const [kind, setKind] = useState('restaurant');
  const [draft, setDraft] = useState<Dialogue | null>(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    setDraft(null);
    setStatus('Loading…');
    void readDialogue(kind).then(({ data, error }) => {
      if (!active) return;
      setStatus(error?.message ?? '');
      if (!error)
        setDraft(
          validDialogue(data?.turns)
            ? data.turns
            : { start: { line: '', choices: [] } },
        );
    });
    return () => {
      active = false;
    };
  }, [kind]);
  async function save() {
    if (draft === null || busy) return;
    if (!validDialogue(draft)) {
      setStatus(
        'Add a start turn, fill in each line and choice, and link each choice to an existing turn.',
      );
      return;
    }
    setBusy(true);
    const { error } = await supabase
      .from('place_dialogues')
      .upsert({ kind, turns: draft });
    setBusy(false);
    setStatus(error?.message ?? 'Conversation saved.');
  }
  return (
    <section className="space-y-4 rounded-xl border p-5">
      <RestaurantDishes />
      <h2 className="text-xl font-semibold">Place conversations</h2>
      <label className="block">
        Place type
        <select
          className="ml-3 rounded-lg border px-3 py-2"
          value={kind}
          disabled={busy}
          onChange={(event) => setKind(event.target.value)}
        >
          {placeTypes.map(([key, title]) => (
            <option key={key} value={key}>
              {title}
            </option>
          ))}
        </select>
      </label>
      {status && <p role="status">{status}</p>}
      {draft !== null && (
        <>
          <p>
            Edit the waiter’s lines and the player’s choices. The first turn is
            named <code>start</code>. Each choice links to its next turn. An
            empty choices list ends the conversation.
          </p>
          <fieldset disabled={busy} className="space-y-4">
            {Object.entries(draft).map(([id, turn]) => {
              const edit = (value: Dialogue[string]) =>
                setDraft({ ...draft, [id]: value });
              return (
                <div key={id} className="space-y-3 rounded-lg border p-4">
                  <label className="block">
                    Staff line · {id}
                    <input
                      className="block w-full rounded border p-2"
                      value={turn.line}
                      onChange={(event) =>
                        edit({ ...turn, line: event.target.value })
                      }
                    />
                  </label>
                  {turn.choices.map((choice, index) => {
                    const change = (value: typeof choice) =>
                      edit({
                        ...turn,
                        choices: turn.choices.map((item, i) =>
                          i === index ? value : item,
                        ),
                      });
                    return (
                      <div
                        className="flex flex-wrap items-end gap-2"
                        key={index}
                      >
                        <label className="flex-1">
                          Player choice
                          <input
                            className="block w-full rounded border p-2"
                            value={choice.text}
                            onChange={(event) =>
                              change({ ...choice, text: event.target.value })
                            }
                          />
                        </label>
                        <label>
                          Next turn{' '}
                          <select
                            value={choice.next}
                            onChange={(event) =>
                              change({ ...choice, next: event.target.value })
                            }
                          >
                            {Object.keys(draft).map((key) => (
                              <option key={key}>{key}</option>
                            ))}
                          </select>
                        </label>
                        <Button
                          variant="outline"
                          onClick={() =>
                            edit({
                              ...turn,
                              choices: turn.choices.filter(
                                (_, i) => i !== index,
                              ),
                            })
                          }
                        >
                          Remove choice
                        </Button>
                      </div>
                    );
                  })}
                  <Button
                    variant="outline"
                    onClick={() =>
                      edit({
                        ...turn,
                        choices: [...turn.choices, { text: '', next: 'start' }],
                      })
                    }
                  >
                    Add choice
                  </Button>
                  {id !== 'start' && (
                    <Button
                      variant="outline"
                      className="ml-2"
                      disabled={Object.entries(draft).some(
                        ([key, item]) =>
                          key !== id &&
                          item.choices.some((choice) => choice.next === id),
                      )}
                      onClick={() =>
                        setDraft(
                          Object.fromEntries(
                            Object.entries(draft).filter(([key]) => key !== id),
                          ),
                        )
                      }
                    >
                      Remove turn
                    </Button>
                  )}
                </div>
              );
            })}
            <Button
              variant="outline"
              onClick={() =>
                setDraft({
                  ...draft,
                  [`turn-${crypto.randomUUID().slice(0, 6)}`]: {
                    line: '',
                    choices: [],
                  },
                })
              }
            >
              Add turn
            </Button>
          </fieldset>
          <Button disabled={busy} onClick={() => void save()}>
            Save conversation
          </Button>
        </>
      )}
    </section>
  );
}
