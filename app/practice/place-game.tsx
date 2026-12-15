'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  placeTypes,
  readDialogue,
  validDialogue,
  type Dialogue,
} from '@/lib/place-dialogues';

type Point = { lat: number; lon: number };
type Place = Point & { id: string; name: string };
const vienna = { lat: 48.208, lon: 16.373 };
const categories = [
  '["amenity"="restaurant"]',
  '["tourism"="hotel"]',
  '["shop"="mall"]',
  '["shop"~"^(supermarket|convenience|greengrocer)$"]',
];
const size = 256;
function project({ lat, lon }: Point, zoom: number) {
  const scale = size * 2 ** zoom;
  const sine = Math.sin((Math.max(-85, Math.min(85, lat)) * Math.PI) / 180);
  return {
    x: ((lon + 180) * scale) / 360,
    y: (0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI)) * scale,
  };
}

export function PlaceGame({ close }: { close: () => void }) {
  const [center, setCenter] = useState<Point>(vienna);
  const [local, setLocal] = useState(false);
  const [zoom, setZoom] = useState(13);
  const [category, setCategory] = useState(0);
  const [places, setPlaces] = useState<Place[]>([]);
  const [status, setStatus] = useState('');
  const [lookupAttempt, setLookupAttempt] = useState(0);
  const [locationStatus, setLocationStatus] = useState('');
  const [place, setPlace] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [dialogue, setDialogue] = useState<Dialogue | null>(null);
  const [turn, setTurn] = useState('start');
  const [history, setHistory] = useState<{ speaker: string; line: string }[]>(
    [],
  );
  const [dialogueStatus, setDialogueStatus] = useState('');
  const kind = placeTypes[category][0];
  useEffect(() => {
    const request = new AbortController();
    const timeout = window.setTimeout(() => request.abort(), 15000);
    setPlaces([]);
    setStatus('Searching nearby places…');
    const query = `[out:json][timeout:10];nwr(around:1200,${center.lat.toFixed(3)},${center.lon.toFixed(3)})${categories[category]};out center;`;
    const params = new URLSearchParams({ data: query });
    void fetch(`https://overpass.kumi.systems/api/interpreter?${params}`, {
      signal: request.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Lookup failed');
        const { elements } = (await response.json()) as {
          elements: {
            id: number;
            type: string;
            tags?: { name?: string; brand?: string };
            lat?: number;
            lon?: number;
            center?: Point;
          }[];
        };
        if (request.signal.aborted) return;
        const result = elements
          .flatMap((row) => {
            const lat = row.center?.lat ?? row.lat,
              lon = row.center?.lon ?? row.lon;
            return lat == null || lon == null
              ? []
              : [
                  {
                    lat,
                    lon,
                    id: `${row.type}-${row.id}`,
                    name:
                      row.tags?.name || row.tags?.brand || `Unnamed ${kind}`,
                  },
                ];
          })
          .sort(
            (a, b) =>
              Math.hypot(
                a.lat - center.lat,
                (a.lon - center.lon) * Math.cos((center.lat * Math.PI) / 180),
              ) -
              Math.hypot(
                b.lat - center.lat,
                (b.lon - center.lon) * Math.cos((center.lat * Math.PI) / 180),
              ),
          )
          .slice(0, 20);
        setPlaces(result);
        setStatus(result.length ? '' : 'No mapped places of this type nearby.');
      })
      .catch(() => {
        if (!cancelled)
          setStatus(
            'Nearby places are temporarily unavailable. You can still practise below.',
          );
      })
      .finally(() => window.clearTimeout(timeout));
    let cancelled = false;
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      request.abort();
    };
  }, [center, category, kind, lookupAttempt]);
  function locate() {
    if (!navigator.geolocation) {
      setLocationStatus('Location is unavailable. Showing Vienna.');
      return;
    }
    setLocationStatus('Waiting for your location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCenter({ lat: coords.latitude, lon: coords.longitude });
        setLocal(true);
        setZoom(13);
        setLocationStatus('');
      },
      () =>
        setLocationStatus(
          'Could not access your location. Showing the current map.',
        ),
      { timeout: 10000 },
    );
  }
  useEffect(() => {
    if (!place) return;
    let active = true;
    void readDialogue(kind).then(({ data, error }) => {
      if (!active) return;
      if (validDialogue(data?.turns)) setDialogue(data.turns);
      else
        setDialogueStatus(
          error
            ? 'Could not load this conversation. Select the place again to retry.'
            : 'Practice for this type of place is coming soon.',
        );
    });
    return () => {
      active = false;
    };
  }, [place, kind, attempt]);
  function select(name: string) {
    setPlace(name);
    setTurn('start');
    setHistory([]);
    if (name !== place || !dialogue) {
      setDialogue(null);
      setDialogueStatus('Loading conversation…');
      setAttempt((value) => value + 1);
    }
  }
  const origin = project(center, zoom);
  const tileX = Math.floor(origin.x / size),
    tileY = Math.floor(origin.y / size);
  const count = 2 ** zoom;
  const step = dialogue?.[turn];
  return (
    <section className="mx-auto max-w-6xl space-y-4 px-5 py-8">
      <Button variant="outline" onClick={close}>
        All games
      </Button>
      <h1 className="text-3xl font-semibold">Deutsch unterwegs</h1>
      <div className="flex flex-wrap gap-2">
        <Button onClick={locate}>Use my location</Button>
        <Button
          variant="outline"
          onClick={() => {
            setLocal(false);
            setCenter(vienna);
            setZoom(13);
            setLocationStatus('');
          }}
        >
          Explore Vienna
        </Button>
        <Button
          variant="outline"
          aria-label="Zoom out"
          onClick={() => setZoom(Math.max(2, zoom - 1))}
        >
          −
        </Button>
        <Button
          variant="outline"
          aria-label="Zoom in"
          onClick={() => setZoom(Math.min(17, zoom + 1))}
        >
          +
        </Button>
      </div>
      <p className="text-sm">
        Map services receive the search area when you use your location.
        Lernzeit does not save it.
      </p>
      {locationStatus && <p role="status">{locationStatus}</p>}
      <div className="flex flex-wrap gap-2">
        {placeTypes.map(([key, title], index) => (
          <Button
            key={key}
            aria-pressed={category === index}
            variant={category === index ? 'default' : 'outline'}
            onClick={() => {
              setPlace('');
              setCategory(index);
              setZoom(13);
            }}
          >
            {title}
          </Button>
        ))}
      </div>
      <div
        className="relative h-80 overflow-hidden rounded-xl border bg-slate-200"
        aria-label={local ? 'Map near your location' : 'Map centered on Vienna'}
      >
        {Array.from({ length: 35 }, (_, i) => {
          const x = tileX + (i % 7) - 3,
            y = tileY + Math.floor(i / 7) - 2;
          if (y < 0 || y >= count) return null;
          return (
            <img
              key={`${zoom}/${x}/${y}`}
              alt=""
              draggable={false}
              width={size}
              height={size}
              className="pointer-events-none absolute max-w-none"
              style={{
                left: `calc(50% + ${x * size - origin.x}px)`,
                top: `calc(50% + ${y * size - origin.y}px)`,
              }}
              src={`https://tile.openstreetmap.org/${zoom}/${((x % count) + count) % count}/${y}.png`}
            />
          );
        })}
        <span
          className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-blue-700"
          title={local ? 'Your location' : 'Vienna'}
        />
        {places.map((item, index) => {
          const point = project(item, zoom);
          const dx = point.x - origin.x;
          const wrapped = dx - Math.round(dx / (size * count)) * size * count;
          return (
            <button
              key={item.id}
              title={item.name}
              aria-label={item.name}
              onClick={() => select(item.name)}
              className="group absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-emerald-800 text-xs font-bold !text-white shadow-md hover:z-10 focus-visible:z-10 aria-pressed:z-10 aria-pressed:bg-blue-800"
              aria-pressed={place === item.name}
              style={{
                left: `calc(50% + ${wrapped}px)`,
                top: `calc(50% + ${point.y - origin.y}px)`,
              }}
            >
              {index + 1}
              <span
                className={`pointer-events-none absolute left-full ml-1 max-w-36 truncate rounded bg-white px-1.5 py-0.5 !text-slate-950 shadow ${index < 6 ? '' : 'hidden group-hover:block group-focus-visible:block group-aria-pressed:block'}`}
              >
                {item.name}
              </span>
            </button>
          );
        })}
        <a
          className="absolute bottom-0 right-0 bg-white px-2 text-sm !text-black"
          href="https://www.openstreetmap.org/copyright"
        >
          © OpenStreetMap contributors
        </a>
      </div>
      {status && <p role="status">{status}</p>}
      {status.startsWith('Nearby places are temporarily unavailable') && (
        <Button variant="outline" onClick={() => setLookupAttempt((value) => value + 1)}>
          Retry nearby places
        </Button>
      )}
      <div className="flex flex-wrap gap-2">
        {places.map((item, index) => (
          <Button
            key={item.id}
            variant="outline"
            onClick={() => select(item.name)}
          >
            {index + 1}. {item.name}
          </Button>
        ))}
        {kind === 'restaurant' && (
          <Button onClick={() => select('Übungsrestaurant')}>
            Practise at a sample restaurant
          </Button>
        )}
      </div>
      {place && (
        <article className="space-y-4 rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">{place}</h2>
          {!step ? (
            <p role="status">{dialogueStatus}</p>
          ) : (
            <>
              {history.map(({ speaker, line }, index) => (
                <p key={index}>
                  <strong>{speaker}:</strong> {line}
                </p>
              ))}
              <p aria-live="polite">
                <strong>
                  {kind === 'restaurant' ? 'Kellner' : 'Personal'}:
                </strong>{' '}
                {step.line}
              </p>
              <div className="flex flex-wrap gap-2">
                {step.choices.map((choice, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    onClick={() => {
                      setHistory([
                        ...history,
                        {
                          speaker:
                            kind === 'restaurant' ? 'Kellner' : 'Personal',
                          line: step.line,
                        },
                        { speaker: 'Du', line: choice.text },
                      ]);
                      setTurn(choice.next);
                    }}
                  >
                    {choice.text}
                  </Button>
                ))}
                {!step.choices.length && (
                  <Button onClick={() => select(place)}>Start again</Button>
                )}
              </div>
            </>
          )}
        </article>
      )}
    </section>
  );
}
