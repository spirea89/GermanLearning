'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { RestaurantDishes } from './restaurant-dishes';
import { supabase } from '@/lib/supabase';
import {
  placeTypes,
  restaurantTypes,
  readDialogue,
  validDialogue,
  type Dialogue,
} from '@/lib/place-dialogues';

export function PlaceDialogueEditor() {
  const [kind, setKind] = useState('restaurant');
  const key = kind;
  const [draft, setDraft] = useState<Dialogue | null>(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let active = true;
    setDraft(null);
    setStatus('Loading…');
    void readDialogue(key).then(({ data, error }) => {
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
  }, [key]);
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
      .upsert({ kind: key, turns: draft });
    setBusy(false);
    setStatus(error?.message ?? 'Conversation saved.');
  }
  function exportFile() {
    if (!validDialogue(draft)) return;
    const blob = new Blob(
      [
        JSON.stringify(
          {
            version: 3,
            kind,
            turns:
              kind === 'restaurant'
                ? Object.fromEntries(
                    Object.entries(draft).map(([id, turn]) => [
                      id,
                      {
                        ...turn,
                        choices: turn.choices.map((choice) => ({
                          ...choice,
                          restaurantType: choice.restaurantType ?? null,
                        })),
                      },
                    ]),
                  )
                : draft,
          },
          null,
          2,
        ),
      ],
      {
        type: 'application/json',
      },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lernzeit-${key.replace(':', '-')}-conversation.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importFile(file: File) {
    setBusy(true);
    try {
      if (file.size > 1_000_000) {
        setStatus('Choose a conversation file smaller than 1 MB.');
        return;
      }
      const imported = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
      if (
        ![1, 2, 3].includes(imported?.version) ||
        imported.kind !== kind ||
        Boolean(imported.restaurantType) ||
        !validDialogue(imported.turns)
      ) {
        setStatus(
          'Use a shared conversation export for the selected place type. Every choice must link to an existing turn.',
        );
        return;
      }
      if (
        !window.confirm(
          'Replace the conversation currently in the editor? The published conversation will change only after you save.',
        )
      )
        return;
      setDraft(imported.turns);
      setStatus(
        'Conversation imported into the editor. Review it and select Save conversation to publish.',
      );
    } catch {
      setStatus(
        'Could not read the file. Choose a valid conversation JSON export.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-4 rounded-xl border p-5">
      <h2 className="text-xl font-semibold">Place conversations</h2>
      <label className="block">
        Place type
        <select
          className="ml-3 rounded-lg border px-3 py-2"
          value={kind}
          disabled={busy}
          onChange={(event) => {
            setKind(event.target.value);
          }}
        >
          {placeTypes.map(([key, title]) => (
            <option key={key} value={key}>
              {title}
            </option>
          ))}
        </select>
      </label>
      {kind === 'restaurant' && <RestaurantDishes />}
      {status && <p role="status">{status}</p>}
      {draft !== null && (
        <>
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInput}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) void importFile(file);
              }}
            />
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => fileInput.current?.click()}
            >
              Import JSON
            </Button>
            <Button
              variant="outline"
              disabled={busy || !validDialogue(draft)}
              onClick={exportFile}
            >
              Export JSON
            </Button>
          </div>
          <p>
            Edit the waiter’s lines and the player’s choices. The first turn is
            named <code>start</code>. Each choice links to its next turn. An
            empty choices list ends the conversation. For restaurant branches,
            keep an All restaurants choice available wherever everyone should be
            able to continue.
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
                        {kind === 'restaurant' && (
                          <label>
                            Show for restaurant type
                            <select
                              className="block rounded border p-2"
                              value={choice.restaurantType ?? ''}
                              onChange={(event) =>
                                change({
                                  ...choice,
                                  restaurantType:
                                    event.target.value || undefined,
                                })
                              }
                            >
                              <option value="">All restaurants</option>
                              {restaurantTypes.map((type) => (
                                <option key={type} value={type}>
                                  {type.replaceAll('_', ' ')}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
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
