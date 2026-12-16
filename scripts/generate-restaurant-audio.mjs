import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const key = process.env.ELEVENLABS_API_KEY;
if (!key) {
  console.log('ElevenLabs audio skipped: repository secret is missing.');
  process.exit(0);
}
const storageKey = process.env.SUPABASE_AUDIO_WRITE_KEY;
if (!storageKey)
  throw Error('Missing SUPABASE_AUDIO_WRITE_KEY repository secret.');
const voice = process.env.ELEVENLABS_GERMAN_VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb';
const model = 'eleven_flash_v2_5';
const source = await readFile('lib/supabase.ts', 'utf8');
const [url, publicKey] = [
  ...source.matchAll(/'(https:\/\/[^']+|sb_publishable_[^']+)'/g),
].map((match) => match[1]);
async function read(path) {
  const response = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: publicKey },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok)
    throw Error(`Could not read published content (${response.status})`);
  return response.json();
}
const [[script], [catalog]] = await Promise.all([
  read('place_dialogues?kind=eq.restaurant&select=turns'),
  read('cuisine_menus?id=eq.restaurant&select=menus'),
]);
const lines = new Set([
  ...Object.values(script.turns).flatMap(({ line, choices }) => [
    line,
    ...choices
      .filter((choice) => !choice.restaurantType)
      .map(({ text }) => text),
  ]),
  ...catalog.menus.flatMap(({ dishes }) =>
    dishes.map((dish) => `${dish}, bitte.`),
  ),
]);
const directory = 'dist/client/restaurant-audio';
await mkdir(directory, { recursive: true });
const objectUrl = (id) => `${url}/storage/v1/object/restaurant-audio/${id}.mp3`;
const manifest = Object.create(null);
const missing = [];
for (const line of lines) {
  const id = createHash('sha256')
    .update(JSON.stringify([voice, model, line]))
    .digest('hex');
  manifest[line] = `${url}/storage/v1/object/public/restaurant-audio/${id}.mp3`;
  const cached = await fetch(manifest[line], {
    method: 'HEAD',
    signal: AbortSignal.timeout(15000),
  });
  if (!cached.ok) {
    if (![400, 404].includes(cached.status))
      throw Error(`Could not check audio storage (HTTP ${cached.status}).`);
    missing.push({ line, id });
  }
}
const characters = missing.reduce(
  (total, { line }) => total + Array.from(line).length,
  0,
);
console.log(`${missing.length} new clips, ${characters} input characters.`);
if (characters > 50000)
  throw Error(
    'Generation exceeds the 50,000-character limit for one deployment.',
  );
for (const { line, id } of missing) {
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_22050_32`,
    {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: line,
        model_id: model,
        language_code: 'de',
      }),
      signal: AbortSignal.timeout(30000),
    },
  );
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const code = body?.detail?.status ?? body?.detail?.code;
    const diagnostic = typeof code === 'string' && /^[a-z_]{1,80}$/.test(code) ? ` · ${code}` : '';
    throw Error(`ElevenLabs generation failed (HTTP ${response.status}${diagnostic}).`);
  }
  const upload = await fetch(objectUrl(id), {
    method: 'POST',
    headers: {
      apikey: storageKey,
      ...(storageKey.startsWith('sb_secret_') ? {} : { Authorization: `Bearer ${storageKey}` }),
      'Content-Type': 'audio/mpeg',
      'x-upsert': 'true',
    },
    body: await response.arrayBuffer(),
    signal: AbortSignal.timeout(30000),
  });
  if (!upload.ok)
    throw Error(`Could not save audio in Supabase (HTTP ${upload.status}).`);
}
await writeFile(`${directory}/index.json`, JSON.stringify(manifest));
