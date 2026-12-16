'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useRestaurantAudio } from './use-restaurant-audio';
import {
  readCuisineMenus,
  validMenus,
  type CuisineMenu,
} from '@/lib/cuisine-menus';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  placeTypes,
  readDialogue,
  validDialogue,
  type Dialogue,
} from '@/lib/place-dialogues';

type Point = { lat: number; lon: number };
type Place = {
  id: string;
  name: string;
};
const vienna = { lat: 48.208, lon: 16.373 };
const categories = [
  ['restaurant'],
  ['hotel'],
  ['shopping_mall'],
  ['supermarket', 'grocery_store'],
];

type Coordinates = { lat: number; lng: number };
type GoogleMap = {
  setCenter(point: Coordinates): void;
  setZoom(zoom: number): void;
  addListener(
    event: 'click',
    callback: (event: { placeId?: string; stop(): void }) => void,
  ): { remove(): void };
};
type Pin = {
  setMap(map: null): void;
};
type Maps = {
  Map: new (element: HTMLElement, options: object) => GoogleMap;
  Marker: new (options: object) => Pin;
  places: {
    Place: {
      new (options: { id: string }): {
        displayName?: string;
        types?: string[];
        primaryType?: string;
        fetchFields(options: { fields: string[] }): Promise<unknown>;
      };
      searchNearby(request: object): Promise<{
        places: {
          id: string;
          displayName: string;
          primaryType?: string;
          types?: string[];
          location: { lat(): number; lng(): number } | null;
        }[];
      }>;
    };
    SearchNearbyRankPreference: { DISTANCE: string };
  };
};
let loadingMaps: Promise<Maps> | undefined;
function loadMaps() {
  if (loadingMaps) return loadingMaps;
  loadingMaps = (async () => {
    const response = await fetch('./maps-config.json');
    if (!response.ok) throw new Error('Map configuration unavailable');
    const config = (await response.json()) as { key?: unknown };
    const key = config.key;
    if (typeof key !== 'string' || !key) throw new Error('Map key unavailable');
    return new Promise<Maps>((resolve, reject) => {
      const browser = window as Window & {
        google?: { maps: Maps };
        initLernzeitMaps?: () => void;
        gm_authFailure?: () => void;
      };
      const script = document.createElement('script');
      const timer = window.setTimeout(() => fail(), 15000);
      function fail() {
        window.clearTimeout(timer);
        script.remove();
        reject(new Error('Google Maps unavailable'));
      }
      browser.gm_authFailure = fail;
      browser.initLernzeitMaps = () => {
        window.clearTimeout(timer);
        if (browser.google?.maps?.places) resolve(browser.google.maps);
        else fail();
      };
      script.onerror = fail;
      script.src =
        'https://maps.googleapis.com/maps/api/js?' +
        new URLSearchParams({
          key,
          libraries: 'places',
          loading: 'async',
          callback: 'initLernzeitMaps',
          auth_referrer_policy: 'origin',
        });
      document.head.appendChild(script);
    });
  })().catch((error) => {
    loadingMaps = undefined;
    throw error;
  });
  return loadingMaps;
}

export function PlaceGame({ close }: { close: () => void }) {
  const voice = useRestaurantAudio();
  const [center, setCenter] = useState<Point>(vienna);
  const [local, setLocal] = useState(false);
  const [zoom, setZoom] = useState(13);
  const [category, setCategory] = useState(0);
  const [places, setPlaces] = useState<Place[]>([]);
  const [status, setStatus] = useState('');
  const [lookupAttempt, setLookupAttempt] = useState(0);
  const [locationStatus, setLocationStatus] = useState('');
  const [place, setPlace] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [menus, setMenus] = useState<CuisineMenu[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuCuisine, setMenuCuisine] = useState('');
  const [menuStatus, setMenuStatus] = useState('');
  const [dialogueKind, setDialogueKind] = useState<string>('restaurant');
  const selectionRequest = useRef(0);
  const [attempt, setAttempt] = useState(0);
  const [dialogue, setDialogue] = useState<Dialogue | null>(null);
  const [turn, setTurn] = useState('start');
  const [history, setHistory] = useState<{ speaker: string; line: string }[]>(
    [],
  );
  const [dialogueStatus, setDialogueStatus] = useState('');
  const kind = placeTypes[category][0];
  const mapElement = useRef<HTMLDivElement>(null);
  const map = useRef<GoogleMap | null>(null);
  const [maps, setMaps] = useState<Maps | null>(null);
  useEffect(() => {
    let active = true;
    setPlaces([]);
    setStatus('Searching nearby places…');
    void loadMaps()
      .then(async (sdk) => {
        if (!active || !mapElement.current) return;
        const point = { lat: center.lat, lng: center.lon };
        map.current ??= new sdk.Map(mapElement.current, {
          center: point,
          zoom: 13,
          clickableIcons: true,
          streetViewControl: false,
        });
        map.current.setCenter(point);
        setMaps(sdk);
        const result = await sdk.places.Place.searchNearby({
          fields: ['id', 'displayName', 'location'],
          locationRestriction: { center: point, radius: 1200 },
          includedTypes: categories[category],
          maxResultCount: 20,
          rankPreference: sdk.places.SearchNearbyRankPreference.DISTANCE,
        });
        if (!active) return;
        const nearby = result.places.flatMap((item) =>
          item.location
            ? [
                {
                  id: item.id,
                  name: item.displayName,
                },
              ]
            : [],
        );
        setPlaces(nearby);
        setStatus(nearby.length ? '' : 'No mapped places of this type nearby.');
      })
      .catch(() => {
        if (active)
          setStatus(
            'Nearby places are temporarily unavailable. You can still practise below.',
          );
      });
    return () => {
      active = false;
    };
  }, [center, category, lookupAttempt]);
  useEffect(() => {
    map.current?.setZoom(zoom);
  }, [maps, zoom]);
  useEffect(() => {
    if (!maps || !map.current) return;
    const listener = map.current.addListener('click', (event) => {
      if (!event.placeId) return;
      const item = places.find((result) => result.id === event.placeId);
      event.stop();
      if (item) {
        select(item.name, kind, item.id);
        return;
      }
      const request = ++selectionRequest.current;
      const details = new maps.places.Place({ id: event.placeId });
      setPlace('');
      setDialogueStatus('Loading selected place…');
      void details
        .fetchFields({ fields: ['displayName', 'types'] })
        .then(() => {
          if (request !== selectionRequest.current) return;
          const index = categories.findIndex((types) =>
            types.some((type) => details.types?.includes(type)),
          );
          if (index >= 0)
            select(
              details.displayName || 'Selected place',
              placeTypes[index][0],
              event.placeId,
            );
          else
            setDialogueStatus(
              'There is no conversation for this type of place yet.',
            );
        })
        .catch(() => {
          if (request === selectionRequest.current)
            setDialogueStatus(
              'Could not load this place. Try tapping it again or choose from the list.',
            );
        });
    });
    return () => listener.remove();
  }, [maps, places, kind]);
  useEffect(() => {
    if (!maps || !map.current || !local) return;
    const locationMarker = new maps.Marker({
      map: map.current,
      position: { lat: center.lat, lng: center.lon },
      title: 'Your location',
      icon: {
        path: 0,
        scale: 7,
        fillColor: '#2563eb',
        fillOpacity: 1,
        strokeColor: '#fff',
        strokeWeight: 2,
      },
    });
    return () => locationMarker.setMap(null);
  }, [maps, local, center]);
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
    async function load() {
      const { data, error } = await readDialogue(dialogueKind);
      if (!active) return;
      if (validDialogue(data?.turns)) setDialogue(data.turns);
      else
        setDialogueStatus(
          error
            ? 'Could not load this conversation. Select the place again to retry.'
            : 'Practice for this type of place is coming soon.',
        );
    }
    void load();
    return () => {
      active = false;
    };
  }, [place, dialogueKind, attempt]);
  function select(name: string, selectedKind: string = kind, id = '') {
    voice.stop();
    selectionRequest.current++;
    setPlace(name);
    setSelectedId(id);
    setMenuOpen(false);
    setMenuCuisine('');
    setDialogueKind(selectedKind);
    setTurn('start');
    setHistory([]);
    setDialogue(null);
    setDialogueStatus('Loading conversation…');
    setAttempt((value) => value + 1);
  }
  const step = dialogue?.[turn];
  function speakReply(reply: string, next: string) {
    if (voice.enabled && dialogueKind === 'restaurant')
      voice.play(reply, dialogue?.[next]?.line ?? '');
  }
  const choices =
    step?.choices.filter((choice) => !choice.restaurantType) ?? [];
  const menuNext =
    step?.menuNext ??
    (turn === 'food'
      ? ['served', 'bill'].find((id) => dialogue && Object.hasOwn(dialogue, id))
      : undefined);
  const menu = dialogueKind === 'restaurant' && Boolean(menuNext);
  function openMenu() {
    setMenuOpen(true);
    if (menus.length) return;
    setMenuStatus('Loading menus…');
    void readCuisineMenus().then(({ data, error }) => {
      if (!error && validMenus(data?.menus)) {
        setMenus(data.menus);
        setMenuStatus('');
      } else
        setMenuStatus(
          'Could not load the catalog. Close the menu and try again.',
        );
    });
  }
  return (
    <section className="mx-auto max-w-6xl space-y-4 px-5 py-8">
      <Button variant="outline" onClick={close}>
        All games
      </Button>
      <h1 className="text-3xl font-semibold">Talk to a Waiter</h1>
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
              selectionRequest.current++;
              setPlace('');
              setDialogueStatus('');
              setCategory(index);
              setZoom(13);
            }}
          >
            {title}
          </Button>
        ))}
      </div>
      <div
        ref={mapElement}
        className="h-80 overflow-hidden rounded-xl border bg-slate-200"
        aria-label={local ? 'Map near your location' : 'Map centered on Vienna'}
      />
      {status && <p role="status">{status}</p>}
      {!place && dialogueStatus && <p role="status">{dialogueStatus}</p>}
      {status.startsWith('Nearby places are temporarily unavailable') && (
        <Button
          variant="outline"
          onClick={() => setLookupAttempt((value) => value + 1)}
        >
          Retry nearby places
        </Button>
      )}
      <div className="flex flex-wrap gap-2">
        {places.map((item, index) => (
          <Button
            key={item.id}
            variant="outline"
            onClick={() => select(item.name, kind, item.id)}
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
          {selectedId && (
            <div className="space-y-2">
              <a
                className="underline"
                target="_blank"
                rel="noopener noreferrer"
                href={`https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: place, query_place_id: selectedId })}`}
              >
                View on Google Maps
              </a>
              <details>
                <summary>Google Place ID</summary>
                <code className="break-all">{selectedId}</code>
              </details>
            </div>
          )}
          {!step ? (
            <p role="status">{dialogueStatus}</p>
          ) : (
            <>
              {dialogueKind === 'restaurant' && voice.ready && (
                <Button
                  variant="outline"
                  aria-pressed={voice.enabled}
                  onClick={() => {
                    voice.setEnabled(!voice.enabled);
                    if (voice.enabled) voice.stop();
                    else voice.play(step.line);
                  }}
                >
                  {voice.enabled ? 'Turn voice off' : 'Turn voice on'}
                </Button>
              )}
              {voice.notice && <p role="status">{voice.notice}</p>}
              {history.map(({ speaker, line }, index) => (
                <p key={index}>
                  <strong>{speaker}:</strong> {line}
                  {voice.hasClip(line) && (
                    <Button variant="ghost" onClick={() => voice.play(line)}>
                      Listen
                    </Button>
                  )}
                </p>
              ))}
              <p aria-live="polite">
                <strong>
                  {dialogueKind === 'restaurant' ? 'Kellner' : 'Personal'}:
                </strong>{' '}
                {step.line}
              </p>
              {voice.hasClip(step.line) && (
                <Button variant="outline" onClick={() => voice.play(step.line)}>
                  Listen to waiter
                </Button>
              )}
              <div className="flex flex-wrap gap-2">
                {menu && (
                  <Button onClick={openMenu}>Choose cuisine and order</Button>
                )}
                <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
                  <DialogContent className="max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Choose your cuisine</DialogTitle>
                      <DialogDescription>
                        Pick a dish from a practice menu to continue the
                        conversation.
                      </DialogDescription>
                    </DialogHeader>
                    {menuStatus && <p role="status">{menuStatus}</p>}
                    <label className="block">
                      Cuisine
                      <select
                        className="block w-full rounded border p-2"
                        value={menuCuisine}
                        onChange={(event) => setMenuCuisine(event.target.value)}
                      >
                        <option value="">Select a cuisine</option>
                        {menus.map(({ cuisine }) => (
                          <option key={cuisine}>{cuisine}</option>
                        ))}
                      </select>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {menus
                        .find(({ cuisine }) => cuisine === menuCuisine)
                        ?.dishes.map((dish) => (
                          <Button
                            key={dish}
                            variant="outline"
                            onClick={() => {
                              if (!menuNext) return;
                              setHistory([
                                ...history,
                                { speaker: 'Kellner', line: step.line },
                                { speaker: 'Du', line: `${dish}, bitte.` },
                              ]);
                              speakReply(`${dish}, bitte.`, menuNext);
                              setTurn(menuNext);
                              setMenuOpen(false);
                            }}
                          >
                            {dish}
                          </Button>
                        ))}
                    </div>
                  </DialogContent>
                </Dialog>
                {choices.map((choice, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    onClick={() => {
                      setHistory([
                        ...history,
                        {
                          speaker:
                            dialogueKind === 'restaurant'
                              ? 'Kellner'
                              : 'Personal',
                          line: step.line,
                        },
                        { speaker: 'Du', line: choice.text },
                      ]);
                      speakReply(choice.text, choice.next);
                      setTurn(choice.next);
                    }}
                  >
                    {choice.text}
                  </Button>
                ))}
                {!choices.length && !menu && (
                  <Button
                    onClick={() => select(place, dialogueKind, selectedId)}
                  >
                    Start again
                  </Button>
                )}
              </div>
            </>
          )}
        </article>
      )}
    </section>
  );
}
