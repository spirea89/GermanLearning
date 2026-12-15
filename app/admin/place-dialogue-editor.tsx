'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { RestaurantDishes } from './restaurant-dishes';
import { supabase } from '@/lib/supabase';
import {
  placeTypes,
  dialogueKey,
  restaurantTypes,
  readDialogue,
  validDialogue,
  type Dialogue,
} from '@/lib/place-dialogues';

export function PlaceDialogueEditor() {
  const [kind, setKind] = useState('restaurant');
  const [restaurantType, setRestaurantType] = useState('');
  const key = dialogueKey(kind, restaurantType);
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
            version: 2,
            kind,
            restaurantType:
              kind === 'restaurant' ? restaurantType || null : null,
            turns: draft,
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
        ![1, 2].includes(imported?.version) ||
        imported.kind !== kind ||
        (imported.version === 1 ? '' : (imported.restaurantType ?? '')) !==
          (kind === 'restaurant' ? restaurantType : '') ||
        !validDialogue(imported.turns)
      ) {
        setStatus(
          'Use an export that matches the selected place and restaurant type. Every choice must link to an existing turn.',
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
            setRestaurantType('');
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
      {kind === 'restaurant' && (
        <label className="block">
          Restaurant type
          <select
            className="ml-3 rounded-lg border px-3 py-2"
            value={restaurantType}
            disabled={busy}
            onChange={(event) => setRestaurantType(event.target.value)}
          >
            <option value="">All restaurants (fallback)</option>
            {restaurantTypes.map((type) => (
              <option key={type} value={type}>
                {type.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
        </label>
      )}
      {kind === 'restaurant' && <RestaurantDishes />}
      {status && <p role="status">{status}</p>}
      {draft !== null && (
        <>
          {kind === 'restaurant' && restaurantType && (
            <Button
              variant="outline"
              disabled={busy}
              onClick={async () => {
                if (
                  !window.confirm(
                    'Replace the editor draft with the general restaurant script?',
                  )
                )
                  return;
                setBusy(true);
                try {
                  const { data } = await readDialogue('restaurant');
                  if (validDialogue(data?.turns)) {
                    setDraft(data.turns);
                    setStatus(
                      'General script copied into the editor. Edit it and save to publish this restaurant type.',
                    );
                  } else
                    setStatus('Could not load the general restaurant script.');
                } finally {
                  setBusy(false);
                }
              }}
            >
              Copy general restaurant script
            </Button>
          )}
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
