'use client';

export const dynamic = 'force-static';

import { useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Download,
  Gamepad2,
  LogIn,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase';
import type {
  GameItem,
  NounCaseGameItem,
  PrepositionGameItem,
  RoomObjectItem,
  VerbGameItem,
} from '@/lib/game-content';
import { VerbsPanel } from './verbs-panel';
import { PrepositionsPanel } from './prepositions-panel';
import { ObjectsPanel } from './objects-panel';
import { BulkLevelMover, SelectionCheckbox } from './bulk-level-mover';
import { NounCasesPanel } from './noun-cases-panel';
import { PlaceDialogueEditor } from './place-dialogue-editor';
import { ConjugationPanel } from './conjugation-panel';
import { conjugationGames } from '../practice/conjugation';

const APP_VERSION = '0.51.0';
const EMPTY_FORM = {
  phrase_before: '',
  target_word: '',
  phrase_after: '',
  opposite_word: '',
  hint: '',
  active: true,
  sort_order: 10,
};
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
type GameKey =
  | 'opposites'
  | 'verb_past'
  | 'prepositions'
  | 'room_objects'
  | 'noun_cases'
  | 'place_dialogues'
  | (typeof conjugationGames)[number]['key'];
type CatalogGame = {
  game_key: GameKey;
  title: string;
  category: string;
  levels: string[];
  active: boolean;
  sort_order: number;
};

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [items, setItems] = useState<GameItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedGame, setSelectedGame] = useState<GameKey | null>(null);
  const [gameCatalog, setGameCatalog] = useState<CatalogGame[]>([]);
  const [gameLevels, setGameLevels] = useState<string[]>([]);
  const [contentLevel, setContentLevel] = useState('B1');
  const [levelMessage, setLevelMessage] = useState('');
  const [verbs, setVerbs] = useState<VerbGameItem[]>([]);
  const [prepositions, setPrepositions] = useState<PrepositionGameItem[]>([]);
  const [roomObjects, setRoomObjects] = useState<RoomObjectItem[]>([]);
  const [nounCases, setNounCases] = useState<NounCaseGameItem[]>([]);
  const [selectedOppositeIds, setSelectedOppositeIds] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      void load(data.user, 'B1');
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setTimeout(() => void load(session?.user ?? null, 'B1'), 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function load(currentUser: User | null, level: string) {
    setLoading(true);
    if (!currentUser) {
      setIsAdmin(false);
      setItems([]);
      setLoading(false);
      return;
    }
    const [
      { data: admin },
      { data: content },
      { data: verbContent },
      { data: prepositionContent },
      { data: objectContent },
      { data: nounCaseContent },
      { data: catalog },
    ] = await Promise.all([
      supabase
        .from('app_admins')
        .select('user_id')
        .eq('user_id', currentUser.id)
        .maybeSingle(),
      supabase
        .from('game_content')
        .select('*')
        .eq('level', level)
        .eq('game_key', 'opposites')
        .order('sort_order'),
      supabase
        .from('verb_game_content')
        .select('*')
        .eq('level', level)
        .order('sort_order'),
      supabase
        .from('preposition_game_content')
        .select('*')
        .eq('level', level)
        .order('sort_order'),
      supabase
        .from('room_object_content')
        .select('*')
        .eq('level', level)
        .order('sort_order'),
      supabase
        .from('noun_case_content')
        .select('*')
        .eq('level', level)
        .order('sort_order'),
      supabase.from('practice_games').select('*').order('sort_order'),
    ]);
    setIsAdmin(!!admin);
    setItems((content ?? []) as GameItem[]);
    setVerbs((verbContent ?? []) as VerbGameItem[]);
    setPrepositions((prepositionContent ?? []) as PrepositionGameItem[]);
    setRoomObjects((objectContent ?? []) as RoomObjectItem[]);
    setNounCases((nounCaseContent ?? []) as NounCaseGameItem[]);
    setGameCatalog((catalog ?? []) as CatalogGame[]);
    setLoading(false);
  }
  function chooseGame(key: GameKey) {
    const levels =
      gameCatalog.find((game) => game.game_key === key)?.levels ?? [];
    const nextContentLevel = levels.includes(contentLevel)
      ? contentLevel
      : (levels[0] ?? contentLevel);
    setSelectedGame(key);
    setGameLevels(levels);
    setContentLevel(nextContentLevel);
    void load(user, nextContentLevel);
    setMessage('');
    setLevelMessage('');
    setSelectedOppositeIds([]);
  }
  async function saveGameLevels() {
    if (!selectedGame || !gameLevels.length) {
      setLevelMessage('Select at least one language level for this game.');
      return;
    }
    const { error } = await supabase
      .from('practice_games')
      .update({ levels: gameLevels })
      .eq('game_key', selectedGame);
    if (error) {
      setLevelMessage(error.message);
      return;
    }
    await load(user, contentLevel);
    setLevelMessage(
      'Game levels saved. Battle setup now uses this availability.',
    );
  }
  async function signIn() {
    setMessage('');
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setMessage(error.message);
  }
  function openNew() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sort_order: (items.at(-1)?.sort_order ?? 0) + 10,
    });
    setMessage('');
    setDialogOpen(true);
  }
  function openEdit(item: GameItem) {
    setEditingId(item.id);
    setForm({
      phrase_before: item.phrase_before,
      target_word: item.target_word,
      phrase_after: item.phrase_after,
      opposite_word: item.opposite_word,
      hint: item.hint ?? '',
      active: item.active,
      sort_order: item.sort_order,
    });
    setMessage('');
    setDialogOpen(true);
  }
  async function save() {
    if (!form.target_word.trim() || !form.opposite_word.trim()) {
      setMessage('Target word and opposite are required.');
      return;
    }
    const values = {
      level: contentLevel,
      game_key: 'opposites',
      phrase_before: form.phrase_before,
      target_word: form.target_word.trim(),
      phrase_after: form.phrase_after,
      opposite_word: form.opposite_word.trim(),
      hint: form.hint.trim() || null,
      active: form.active,
      sort_order: form.sort_order,
    };
    const result = editingId
      ? await supabase.from('game_content').update(values).eq('id', editingId)
      : await supabase.from('game_content').insert(values);
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    setDialogOpen(false);
    await load(user, contentLevel);
  }
  async function remove() {
    if (!editingId) return;
    const { error } = await supabase
      .from('game_content')
      .delete()
      .eq('id', editingId);
    if (error) {
      setMessage(error.message);
      return;
    }
    setDialogOpen(false);
    await load(user, contentLevel);
  }
  function exportQuestions() {
    const clean = (value: string | null) =>
      (value ?? '').replace(/[\t\r\n]+/g, ' ');
    const header =
      'phrase_before\ttarget_word\tphrase_after\topposite_word\thint\tactive\tsort_order';
    const rows = items.map((item) =>
      [
        item.phrase_before,
        item.target_word,
        item.phrase_after,
        item.opposite_word,
        item.hint,
        String(item.active),
        String(item.sort_order),
      ]
        .map(clean)
        .join('\t'),
    );
    const blob = new Blob(
      [
        `# Lernzeit · ${contentLevel} · Finden Sie das Gegenteil\n${header}\n${rows.join('\n')}\n`,
      ],
      { type: 'text/plain;charset=utf-8' },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lernzeit-${contentLevel.toLowerCase()}-gegenteile.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }
  async function importQuestions(file: File) {
    setMessage('');
    const lines = (await file.text())
      .split(/\r?\n/)
      .filter((line) => line.trim() && !line.startsWith('#'));
    const expectedHeader =
      'phrase_before\ttarget_word\tphrase_after\topposite_word\thint\tactive\tsort_order';
    if (lines[0] !== expectedHeader) {
      setMessage(
        'This file does not use the Lernzeit question format. Export the current data first to get a template.',
      );
      return;
    }
    const imported = lines
      .slice(1)
      .map((line, index) => {
        const [
          phrase_before = '',
          target_word = '',
          phrase_after = '',
          opposite_word = '',
          hint = '',
          active = 'true',
          sort_order = String((items.length + index + 1) * 10),
        ] = line.split('\t');
        return {
          level: contentLevel,
          game_key: 'opposites',
          phrase_before,
          target_word: target_word.trim(),
          phrase_after,
          opposite_word: opposite_word.trim(),
          hint: hint.trim() || null,
          active: active.trim().toLowerCase() !== 'false',
          sort_order: Number(sort_order) || (items.length + index + 1) * 10,
        };
      })
      .filter((item) => item.target_word && item.opposite_word);
    if (!imported.length) {
      setMessage('No valid questions were found in the file.');
      return;
    }
    const { error } = await supabase.from('game_content').insert(imported);
    if (error) {
      setMessage(error.message);
      return;
    }
    await load(user, contentLevel);
    setMessage(
      `Imported ${imported.length} ${imported.length === 1 ? 'question' : 'questions'}. Existing questions were kept.`,
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f7f2] text-[#17221b]">
      <header className="border-b border-[#dce3d9] bg-white/90 px-5 py-3 md:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <a href="./" className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-[#1f6f4a] text-white">
              <BookOpen size={19} />
            </span>
            <span>
              <span className="block font-semibold">Lernzeit</span>
              <span className="block text-[11px] text-[#718077]">
                Content administration
              </span>
            </span>
          </a>
          <a
            href="./practice.html"
            className="flex items-center gap-2 text-sm font-medium text-[#4e5e54] hover:text-[#1f6f4a]"
          >
            <ArrowLeft size={16} />
            Back to Practice
          </a>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-9 md:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#3c805d]">
              <ShieldCheck size={15} />
              Administration
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em]">
              {selectedGame === 'place_dialogues'
                ? 'Deutsch unterwegs'
                : selectedGame === 'opposites'
                  ? 'Finden Sie das Gegenteil'
                  : selectedGame === 'verb_past'
                    ? 'Vergangenheitsformen der Verben'
                    : selectedGame === 'prepositions'
                      ? 'Präpositionalobjekte'
                      : selectedGame === 'room_objects'
                        ? 'Was ist das? · Room objects'
                        : selectedGame === 'noun_cases'
                          ? 'Artikel & Kasus'
                          : (conjugationGames.find(
                              ({ key }) => key === selectedGame,
                            )?.title ?? 'Games')}
            </h1>
            <p className="mt-2 text-sm text-[#66736b]">
              {selectedGame
                ? 'Maintain this game’s content and language-level availability.'
                : 'Select a game to maintain its learning content and levels.'}
            </p>
          </div>
          {isAdmin && selectedGame === 'opposites' && (
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,text/plain"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void importQuestions(file);
                  event.target.value = '';
                }}
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-xl"
              >
                <Upload />
                Import .txt
              </Button>
              <Button
                variant="outline"
                onClick={exportQuestions}
                className="rounded-xl"
              >
                <Download />
                Export .txt
              </Button>
              <Button
                onClick={openNew}
                className="rounded-xl bg-[#1f6f4a] hover:bg-[#185c3d]"
              >
                <Plus />
                Add question
              </Button>
            </div>
          )}
        </div>
        {loading ? (
          <div className="mt-10 rounded-2xl border border-[#dce3d9] bg-white p-8 text-sm text-[#718077]">
            Loading administration…
          </div>
        ) : !user ? (
          <div className="mt-10 max-w-md rounded-2xl border border-[#dce3d9] bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Administrator sign-in</h2>
            <p className="mt-1 text-sm text-[#718077]">
              Sign in with your Lernzeit administrator account.
            </p>
            <div className="mt-5 space-y-3">
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') void signIn();
                }}
              />
              {message && <p className="text-xs text-red-600">{message}</p>}
              <Button
                onClick={() => void signIn()}
                disabled={!email || password.length < 6}
                className="w-full bg-[#1f6f4a] hover:bg-[#185c3d]"
              >
                <LogIn />
                Sign in
              </Button>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="mt-10 max-w-xl rounded-2xl border border-[#eadfc7] bg-[#fffaf0] p-6">
            <h2 className="font-semibold text-[#7b5a20]">
              Administrator access required
            </h2>
            <p className="mt-2 text-sm text-[#806c49]">
              This account can practice games but cannot change shared learning
              content.
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => void supabase.auth.signOut()}
            >
              Sign in with another account
            </Button>
          </div>
        ) : !selectedGame ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <GameButton
              title="Finden Sie das Gegenteil"
              meta={`${gameCatalog.find((game) => game.game_key === 'opposites')?.levels.join(', ') || 'No levels'} · Vocabulary`}
              count={`${items.length} questions`}
              onClick={() => chooseGame('opposites')}
            />
            <GameButton
              title="Vergangenheitsformen der Verben"
              meta={`${gameCatalog.find((game) => game.game_key === 'verb_past')?.levels.join(', ') || 'No levels'} · Grammar`}
              count={`${verbs.length} verbs`}
              onClick={() => chooseGame('verb_past')}
            />
            <GameButton
              title="Präpositionalobjekte"
              meta={`${gameCatalog.find((game) => game.game_key === 'prepositions')?.levels.join(', ') || 'No levels'} · Cases & prepositions`}
              count={`${prepositions.length} questions`}
              onClick={() => chooseGame('prepositions')}
            />
            <GameButton
              title="Was ist das?"
              meta={`${gameCatalog.find((game) => game.game_key === 'room_objects')?.levels.join(', ') || 'No levels'} · Visual vocabulary`}
              count={`${roomObjects.length} objects`}
              onClick={() => chooseGame('room_objects')}
            />
            <GameButton
              title="Artikel & Kasus"
              meta={`${gameCatalog.find((game) => game.game_key === 'noun_cases')?.levels.join(', ') || 'No levels'} · Grammar`}
              count={`${nounCases.length} exercises`}
              onClick={() => chooseGame('noun_cases')}
            />
            <GameButton
              title="Deutsch unterwegs"
              meta="Conversation"
              count="Place dialogues"
              onClick={() => setSelectedGame('place_dialogues')}
            />
            {conjugationGames.map(({ key, title }) => (
              <GameButton
                key={key}
                title={title}
                meta="Grammar"
                count="Shared verb list"
                onClick={() => chooseGame(key)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <button
              onClick={() => {
                setSelectedGame(null);
                setMessage('');
                setLevelMessage('');
              }}
              className="mb-4 flex items-center gap-2 text-sm font-medium text-[#4e5e54] hover:text-[#1f6f4a]"
            >
              <ArrowLeft size={16} />
              All games
            </button>
            {selectedGame !== 'place_dialogues' && (
              <>
                <section className="mb-5 rounded-2xl border border-[#dce3d9] bg-white p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="font-semibold">
                        Available language levels
                      </h2>
                      <p className="mt-1 text-xs text-[#718077]">
                        This controls where the game appears in battle setup.
                      </p>
                    </div>
                    <Button
                      onClick={() => void saveGameLevels()}
                      className="bg-[#1f6f4a]"
                    >
                      <Save />
                      Save levels
                    </Button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {LEVELS.map((level) => (
                      <button
                        type="button"
                        key={level}
                        aria-pressed={gameLevels.includes(level)}
                        onClick={() =>
                          setGameLevels((current) =>
                            current.includes(level)
                              ? current.filter((value) => value !== level)
                              : [...current, level],
                          )
                        }
                        className={`rounded-xl border px-4 py-2 text-sm font-semibold ${gameLevels.includes(level) ? 'border-[#1f6f4a] bg-[#1f6f4a] text-white' : 'border-[#d6ddd5] bg-white text-[#59665e]'}`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                  {levelMessage && (
                    <p className="mt-3 text-xs text-[#42604d]">
                      {levelMessage}
                    </p>
                  )}
                </section>
                <section className="mb-5 rounded-2xl border border-[#cfe2d4] bg-[#f7fbf8] p-5">
                  <h2 className="font-semibold">Question content level</h2>
                  <p className="mt-1 text-xs text-[#718077]">
                    Select a level to view, add, import, and export only that
                    level’s questions. Existing B1 content stays unchanged.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {LEVELS.map((level) => (
                      <button
                        type="button"
                        key={level}
                        aria-pressed={contentLevel === level}
                        onClick={() => {
                          setContentLevel(level);
                          setMessage('');
                          setSelectedOppositeIds([]);
                          void load(user, level);
                        }}
                        className={`rounded-xl border px-4 py-2 text-sm font-semibold ${contentLevel === level ? 'border-[#1f6f4a] bg-[#1f6f4a] text-white' : 'border-[#d6ddd5] bg-white text-[#59665e]'}`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 text-xs font-medium text-[#42604d]">
                    Showing {contentLevel} content.
                  </p>
                </section>
              </>
            )}
            {selectedGame === 'verb_past' ? (
              <VerbsPanel
                items={verbs}
                level={contentLevel}
                reload={async () => {
                  await load(user, contentLevel);
                }}
              />
            ) : selectedGame === 'prepositions' ? (
              <PrepositionsPanel
                items={prepositions}
                level={contentLevel}
                reload={async () => {
                  await load(user, contentLevel);
                }}
              />
            ) : selectedGame === 'room_objects' ? (
              <ObjectsPanel
                items={roomObjects}
                level={contentLevel}
                reload={async () => {
                  await load(user, contentLevel);
                }}
              />
            ) : selectedGame === 'conjugation_present' ||
              selectedGame === 'conjugation_past' ? (
              <ConjugationPanel key={contentLevel} level={contentLevel} />
            ) : selectedGame === 'place_dialogues' ? (
              <PlaceDialogueEditor />
            ) : selectedGame === 'noun_cases' ? (
              <NounCasesPanel
                items={nounCases}
                level={contentLevel}
                reload={async () => {
                  await load(user, contentLevel);
                }}
              />
            ) : (
              <>
                <BulkLevelMover
                  table="game_content"
                  currentLevel={contentLevel}
                  selectedIds={selectedOppositeIds}
                  onMoved={async () => {
                    setSelectedOppositeIds([]);
                    await load(user, contentLevel);
                  }}
                />
                {message && (
                  <p className="mb-4 rounded-xl border border-[#cfe2d4] bg-[#eff7f1] p-3 text-sm text-[#336848]">
                    {message}
                  </p>
                )}
                <div className="overflow-hidden rounded-2xl border border-[#dce3d9] bg-white">
                  <div className="grid grid-cols-[24px_1fr_130px_52px] items-center gap-4 border-b border-[#e5eae4] bg-[#f8faf7] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#748078]">
                    <SelectionCheckbox
                      checked={
                        !!items.length &&
                        selectedOppositeIds.length === items.length
                      }
                      onChange={(checked) =>
                        setSelectedOppositeIds(
                          checked ? items.map((item) => item.id) : [],
                        )
                      }
                      label="Select all questions"
                    />
                    <span>Sentence and answer</span>
                    <span>Status</span>
                    <span />
                  </div>
                  {!items.length && (
                    <p className="px-5 py-8 text-center text-sm text-[#718077]">
                      No {contentLevel} questions yet. Add one or import a TXT
                      file.
                    </p>
                  )}
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="grid w-full grid-cols-[24px_1fr_130px_52px] items-center gap-4 border-b border-[#edf0ec] px-5 py-4 text-left last:border-0 hover:bg-[#f8faf7]"
                    >
                      <SelectionCheckbox
                        checked={selectedOppositeIds.includes(item.id)}
                        onChange={(checked) =>
                          setSelectedOppositeIds((current) =>
                            checked
                              ? [...current, item.id]
                              : current.filter((id) => id !== item.id),
                          )
                        }
                        label={`Select ${item.target_word}`}
                      />
                      <span>
                        <span className="block text-sm font-medium">
                          {item.phrase_before}
                          <strong className="text-[#1f6f4a]">
                            {item.target_word}
                          </strong>
                          {item.phrase_after}
                        </span>
                        <span className="mt-1 block text-xs text-[#718077]">
                          Opposite: {item.opposite_word}
                        </span>
                      </span>
                      <span
                        className={`w-fit rounded-full px-2.5 py-1 text-xs font-medium ${item.active ? 'bg-[#e7f4eb] text-[#257049]' : 'bg-[#eef0ee] text-[#737d76]'}`}
                      >
                        {item.active ? 'Active' : 'Hidden'}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        aria-label={`Edit ${item.target_word}`}
                        className="grid size-9 place-items-center justify-self-end rounded-lg text-[#718077] hover:bg-[#edf3ec]"
                      >
                        <Pencil size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-[#7c8880]">
                  TXT imports add questions and keep existing content.
                </p>
              </>
            )}
          </div>
        )}
      </section>
      <footer className="mx-auto flex max-w-6xl justify-end px-5 pb-6 text-[11px] text-[#87928a] md:px-8">
        Version {APP_VERSION}
      </footer>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl rounded-2xl p-5">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit exercise' : 'Add exercise'}
            </DialogTitle>
            <DialogDescription>
              Build the sentence around the highlighted target word, then supply
              its opposite.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid gap-3 sm:grid-cols-[1fr_140px_1fr]">
              <label className="text-sm font-medium">
                Before
                <Input
                  className="mt-2"
                  value={form.phrase_before}
                  onChange={(event) =>
                    setForm({ ...form, phrase_before: event.target.value })
                  }
                  placeholder="Den Fahrstuhl "
                />
              </label>
              <label className="text-sm font-medium">
                Target word
                <Input
                  className="mt-2"
                  value={form.target_word}
                  onChange={(event) =>
                    setForm({ ...form, target_word: event.target.value })
                  }
                  placeholder="betreten"
                />
              </label>
              <label className="text-sm font-medium">
                After
                <Input
                  className="mt-2"
                  value={form.phrase_after}
                  onChange={(event) =>
                    setForm({ ...form, phrase_after: event.target.value })
                  }
                />
              </label>
            </div>
            <label className="block text-sm font-medium">
              Opposite word
              <Input
                className="mt-2"
                value={form.opposite_word}
                onChange={(event) =>
                  setForm({ ...form, opposite_word: event.target.value })
                }
                placeholder="verlassen"
              />
            </label>
            <label className="block text-sm font-medium">
              Hint (optional)
              <Input
                className="mt-2"
                value={form.hint}
                onChange={(event) =>
                  setForm({ ...form, hint: event.target.value })
                }
                placeholder="Man geht hinaus."
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">
                Order
                <Input
                  className="mt-2"
                  type="number"
                  value={form.sort_order}
                  onChange={(event) =>
                    setForm({ ...form, sort_order: Number(event.target.value) })
                  }
                />
              </label>
              <label className="flex items-end gap-2 pb-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) =>
                    setForm({ ...form, active: event.target.checked })
                  }
                  className="size-4 accent-[#1f6f4a]"
                />
                Visible to learners
              </label>
            </div>
            {message && <p className="text-xs text-red-600">{message}</p>}
          </div>
          <DialogFooter className="-mx-5 -mb-5 justify-between px-5 sm:justify-between">
            {editingId ? (
              <Button
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => void remove()}
              >
                <Trash2 />
                Delete
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => void save()}
                className="bg-[#1f6f4a] hover:bg-[#185c3d]"
              >
                {editingId ? <Save /> : <Check />}
                {editingId ? 'Save changes' : 'Add exercise'}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function GameButton({
  title,
  meta,
  count,
  onClick,
}: {
  title: string;
  meta: string;
  count: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group rounded-2xl border border-[#dce3d9] bg-white p-5 text-left shadow-[0_8px_28px_rgba(38,65,48,0.05)] transition hover:-translate-y-0.5 hover:border-[#a9c8b3]"
    >
      <div className="flex items-start justify-between">
        <span className="grid size-11 place-items-center rounded-xl bg-[#e8f3eb] text-[#1f6f4a]">
          <Gamepad2 size={21} />
        </span>
        <ChevronRight className="text-[#8a968e] transition group-hover:translate-x-1" />
      </div>
      <span className="mt-6 block text-xs font-semibold uppercase tracking-[0.14em] text-[#3c805d]">
        {meta}
      </span>
      <span className="mt-1 block text-xl font-semibold">{title}</span>
      <span className="mt-2 block text-sm text-[#718077]">{count}</span>
    </button>
  );
}
