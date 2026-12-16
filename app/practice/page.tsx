'use client';
export const dynamic = 'force-static';
import { useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  Gamepad2,
  Lightbulb,
  RotateCcw,
  Settings,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase';
import { RoomExplorer3D } from './room-explorer-3d';
import { PlaceGame } from './place-game';
import { ConjugationPractice, conjugationGames, type ConjugationQuestion } from './conjugation';
import { HouseBuilder, customRoomsToItems } from './house-builder';
import { InventoryObjectPreview } from './inventory-object-preview';
import type { HouseLevel, UserHouseRoom } from '@/lib/house-inventory';
import {
  AUXILIARY_FORMS,
  FALLBACK_GAME_ITEMS,
  FALLBACK_PREPOSITIONS,
  FALLBACK_VERBS,
  PRONOUNS,
  hasSentenceContext,
  normalizeAnswer,
  splitStemChange,
  splitVerbForm,
  type GameItem,
  type NounCaseGameItem,
  type PrepositionGameItem,
  type RoomObjectItem,
  type VerbGameItem,
} from '@/lib/game-content';

const APP_VERSION = '0.51.3';
type GameKey =
  | 'opposites'
  | 'verb_past'
  | 'prepositions'
  | 'room_objects'
  | 'noun_cases';
type VerbMode = 'forms' | 'sentences';
type LevelMap = Record<GameKey, string[]>;
type SelectedLevelMap = Record<GameKey, string>;
const DEFAULT_LEVELS: LevelMap = {
  opposites: ['B1'],
  verb_past: ['B1'],
  prepositions: ['B1'],
  room_objects: ['A1'],
  noun_cases: ['A1', 'A2'],
};
function shuffle<T>(values: T[]) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  if (result.length > 1 && result[0] === values[0])
    result.push(result.shift()!);
  return result;
}
function HighlightedWord({
  word,
  ending,
  comparisonWord,
  comparisonEnding = '',
}: {
  word: string;
  ending: string;
  comparisonWord?: string;
  comparisonEnding?: string;
}) {
  const parts = splitVerbForm(word, ending);
  const comparison = comparisonWord
    ? splitVerbForm(comparisonWord, comparisonEnding)
    : null;
  const stem = comparison
    ? splitStemChange(parts.stem, comparison.stem)
    : { prefix: parts.stem, change: '', suffix: '' };
  return (
    <span className="font-semibold">
      {stem.prefix}
      <span className="text-red-600">{stem.change}</span>
      {stem.suffix}
      <span className="text-red-600">{parts.ending}</span>
      {parts.remainder}
    </span>
  );
}
function HighlightedSentence({
  sentence,
  form,
  ending,
  comparisonForm,
  comparisonEnding,
}: {
  sentence: string;
  form: string;
  ending: string;
  comparisonForm: string;
  comparisonEnding: string;
}) {
  const position = sentence
    .toLocaleLowerCase('de-DE')
    .indexOf(form.toLocaleLowerCase('de-DE'));
  if (position < 0) return <>{sentence}</>;
  return (
    <>
      {sentence.slice(0, position)}
      <HighlightedWord
        word={sentence.slice(position, position + form.length)}
        ending={ending}
        comparisonWord={comparisonForm}
        comparisonEnding={comparisonEnding}
      />
      {sentence.slice(position + form.length)}
    </>
  );
}

export default function PracticePage() {
  const [placeGame, setPlaceGame] = useState(false);
  const [conjugationRound, setConjugationRound] = useState<ConjugationQuestion[]>([]);
  const [conjugationError, setConjugationError] = useState('');
  const [conjugationLoading, setConjugationLoading] = useState(false);
  const [opposites, setOpposites] = useState<GameItem[]>(FALLBACK_GAME_ITEMS),
    [oppositeSequence, setOppositeSequence] =
      useState<GameItem[]>(FALLBACK_GAME_ITEMS),
    [verbs, setVerbs] = useState<VerbGameItem[]>(FALLBACK_VERBS),
    [verbSequence, setVerbSequence] = useState<VerbGameItem[]>(FALLBACK_VERBS),
    [prepositions, setPrepositions] = useState<PrepositionGameItem[]>(
      FALLBACK_PREPOSITIONS,
    ),
    [prepositionSequence, setPrepositionSequence] = useState<
      PrepositionGameItem[]
    >(FALLBACK_PREPOSITIONS),
    [roomObjects, setRoomObjects] = useState<RoomObjectItem[]>([]);
  const [nounCases, setNounCases] = useState<NounCaseGameItem[]>([]),
    [nounCaseSequence, setNounCaseSequence] = useState<NounCaseGameItem[]>([]);
  const [game, setGame] = useState<GameKey | null>(null),
    [practiceLevel, setPracticeLevel] = useState('B1'),
    [availableLevels, setAvailableLevels] = useState<LevelMap>(DEFAULT_LEVELS),
    [selectedLevels, setSelectedLevels] = useState<SelectedLevelMap>({
      opposites: 'B1',
      verb_past: 'B1',
      prepositions: 'B1',
      room_objects: 'A1',
      noun_cases: 'A1',
    }),
    [verbMode, setVerbMode] = useState<VerbMode>('forms'),
    [index, setIndex] = useState(0),
    [answer, setAnswer] = useState(''),
    [perfectAnswer, setPerfectAnswer] = useState(''),
    [result, setResult] = useState<'correct' | 'wrong' | null>(null),
    [correct, setCorrect] = useState(0),
    [answered, setAnswered] = useState(0);
  const [user, setUser] = useState<User | null>(null),
    [practicedSeconds, setPracticedSeconds] = useState(0);
  const lastTickRef = useRef<number | null>(null),
    savingRef = useRef(false);
  const opposite = oppositeSequence[index % oppositeSequence.length],
    verb = verbSequence[index % verbSequence.length],
    preposition = prepositionSequence[index % prepositionSequence.length],
    nounCase = nounCaseSequence[index % Math.max(nounCaseSequence.length, 1)],
    pronounIndex = index % PRONOUNS.length;
  const expectedPreterite =
      verbMode === 'sentences'
        ? verb.preterite_sentences[pronounIndex]
        : verb.preterite_forms[pronounIndex],
    expectedPerfect =
      verbMode === 'sentences'
        ? verb.perfect_sentences[pronounIndex]
        : `${AUXILIARY_FORMS[verb.perfect_auxiliary][pronounIndex]} ${verb.participle}`;
  const totalQuestions =
    game === 'verb_past'
      ? verbSequence.length
      : game === 'prepositions'
        ? prepositionSequence.length
        : game === 'noun_cases'
          ? nounCaseSequence.length
          : oppositeSequence.length;
  useEffect(() => {
    void Promise.all([
      supabase
        .from('game_content')
        .select('*')
        .eq('game_key', 'opposites')
        .eq('active', true)
        .order('sort_order'),
      supabase
        .from('verb_game_content')
        .select('*')
        .eq('active', true)
        .order('sort_order'),
      supabase
        .from('preposition_game_content')
        .select('*')
        .eq('active', true)
        .order('sort_order'),
      supabase
        .from('room_object_content')
        .select('*')
        .eq('active', true)
        .order('sort_order'),
      supabase
        .from('noun_case_content')
        .select('*')
        .eq('active', true)
        .order('sort_order'),
      supabase
        .from('practice_games')
        .select('game_key,levels')
        .eq('active', true),
    ]).then(([a, b, c, d, e, configured]) => {
      const loadedOpposites = (a.data ?? []) as GameItem[];
      const loadedVerbs = (b.data ?? []) as VerbGameItem[];
      const loadedPrepositions = (c.data ?? []) as PrepositionGameItem[];
      const loadedRoomObjects = (d.data ?? []) as RoomObjectItem[];
      const loadedNounCases = (e.data ?? []) as NounCaseGameItem[];
      if (!a.error) setOpposites(loadedOpposites);
      if (!b.error) setVerbs(loadedVerbs);
      if (!c.error) setPrepositions(loadedPrepositions);
      if (!d.error) setRoomObjects(loadedRoomObjects);
      if (!e.error) setNounCases(loadedNounCases);

      const rows = (configured.data ?? []) as {
        game_key: GameKey;
        levels: string[];
      }[];
      const contentLevels: LevelMap = {
        opposites: [...new Set(loadedOpposites.map((item) => item.level))],
        verb_past: [...new Set(loadedVerbs.map((item) => item.level))],
        prepositions: [
          ...new Set(loadedPrepositions.map((item) => item.level)),
        ],
        room_objects: [...new Set(loadedRoomObjects.map((item) => item.level))],
        noun_cases: [...new Set(loadedNounCases.map((item) => item.level))],
      };
      const nextLevels = { ...DEFAULT_LEVELS };
      for (const key of Object.keys(nextLevels) as GameKey[]) {
        const configuredForGame = rows.find(
          (row) => row.game_key === key,
        )?.levels;
        nextLevels[key] = (configuredForGame ?? []).filter((level) =>
          contentLevels[key].includes(level),
        );
      }
      setAvailableLevels(nextLevels);
      setSelectedLevels((current) => ({
        opposites: nextLevels.opposites.includes(current.opposites)
          ? current.opposites
          : (nextLevels.opposites[0] ?? ''),
        verb_past: nextLevels.verb_past.includes(current.verb_past)
          ? current.verb_past
          : (nextLevels.verb_past[0] ?? ''),
        prepositions: nextLevels.prepositions.includes(current.prepositions)
          ? current.prepositions
          : (nextLevels.prepositions[0] ?? ''),
        room_objects: nextLevels.room_objects.includes(current.room_objects)
          ? current.room_objects
          : (nextLevels.room_objects[0] ?? ''),
        noun_cases: nextLevels.noun_cases.includes(current.noun_cases)
          ? current.noun_cases
          : (nextLevels.noun_cases[0] ?? ''),
      }));
    });
  }, []);
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) void loadTodayTotal(data.user.id);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      if (session?.user)
        setTimeout(() => void loadTodayTotal(session.user.id), 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if ((!game && !conjugationRound.length && !placeGame) || !user) {
      lastTickRef.current = null;
      return;
    }
    lastTickRef.current = Date.now();
    const timer = window.setInterval(() => void flushPracticeTime(), 10000);
    const visibility = () => {
      if (document.hidden)
        void flushPracticeTime().then(() => {
          lastTickRef.current = null;
        });
      else lastTickRef.current = Date.now();
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', visibility);
      void flushPracticeTime();
    };
  }, [game, user, conjugationRound, placeGame]);
  async function loadTodayTotal(userId: string) {
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Vienna',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const { data } = await supabase
      .from('practice_daily_totals')
      .select('total_seconds')
      .eq('user_id', userId)
      .eq('practice_date', today)
      .maybeSingle();
    setPracticedSeconds(data?.total_seconds ?? 0);
  }
  async function flushPracticeTime() {
    if (!user || !lastTickRef.current || savingRef.current) return;
    const seconds = Math.floor((Date.now() - lastTickRef.current) / 1000);
    if (seconds < 1) return;
    savingRef.current = true;
    lastTickRef.current += seconds * 1000;
    const { data, error } = await supabase.rpc('record_practice_time', {
      seconds_played: seconds,
    });
    if (!error && typeof data === 'number') setPracticedSeconds(data);
    savingRef.current = false;
  }
  function reset() {
    setIndex(0);
    setAnswer('');
    setPerfectAnswer('');
    setResult(null);
    setCorrect(0);
    setAnswered(0);
  }
  function startOpposites() {
    const level = selectedLevels.opposites;
    const source = opposites.filter((item) => item.level === level);
    if (!source.length) return;
    setOppositeSequence(shuffle(source));
    setPracticeLevel(level);
    setGame('opposites');
    reset();
  }
  function startVerbs(mode: VerbMode) {
    const level = selectedLevels.verb_past;
    const levelVerbs = verbs.filter((item) => item.level === level);
    const source =
      mode === 'sentences' ? levelVerbs.filter(hasSentenceContext) : levelVerbs;
    if (!source.length) return;
    setVerbSequence(
      shuffle(
        Array.from(
          { length: Math.max(6, source.length * 6) },
          (_, i) => source[i % source.length],
        ),
      ),
    );
    setVerbMode(mode);
    setPracticeLevel(level);
    setGame('verb_past');
    reset();
  }
  function startPrepositions() {
    const level = selectedLevels.prepositions;
    const source = prepositions.filter((item) => item.level === level);
    if (!source.length) return;
    setPrepositionSequence(shuffle(source));
    setPracticeLevel(level);
    setGame('prepositions');
    reset();
  }
  function startRoomObjects() {
    const level = selectedLevels.room_objects;
    if (!roomObjects.some((item) => item.level === level)) return;
    setPracticeLevel(level);
    setGame('room_objects');
    reset();
  }
  function startNounCases() {
    const level = selectedLevels.noun_cases;
    const source = nounCases.filter((item) => item.level === level);
    if (!source.length) return;
    const weighted = source.flatMap((item) =>
      Array.from(
        { length: item.grammatical_case === 'Genitiv' ? 1 : 3 },
        () => item,
      ),
    );
    setNounCaseSequence(shuffle(weighted));
    setPracticeLevel(level);
    setGame('noun_cases');
    reset();
  }
  const complete =
    game === 'verb_past'
      ? !!answer.trim() && !!perfectAnswer.trim()
      : !!answer.trim();
  function checkAnswer() {
    if (!complete || result) return;
    const stripPronoun = (v: string) =>
      normalizeAnswer(v).replace(/^(ich|du|er|sie|es|wir|ihr)\s+/, '');
    const sentence = (v: string) =>
      normalizeAnswer(v)
        .replace(/[.!?]+$/, '')
        .trim();
    const ok =
      game === 'verb_past'
        ? verbMode === 'sentences'
          ? sentence(answer) === sentence(expectedPreterite) &&
            sentence(perfectAnswer) === sentence(expectedPerfect)
          : stripPronoun(answer) === normalizeAnswer(expectedPreterite) &&
            stripPronoun(perfectAnswer) === normalizeAnswer(expectedPerfect)
        : stripPronoun(answer) ===
          normalizeAnswer(
            game === 'opposites'
              ? opposite.opposite_word
              : game === 'noun_cases'
                ? nounCase.correct_answer
                : preposition.correct_answer,
          );
    setResult(ok ? 'correct' : 'wrong');
    setAnswered((v) => v + 1);
    if (ok) setCorrect((v) => v + 1);
  }
  function next() {
    setIndex((v) => (v + 1) % totalQuestions);
    setAnswer('');
    setPerfectAnswer('');
    setResult(null);
  }
  async function stop() {
    await flushPracticeTime();
    setGame(null);
  }
  return (
    <main className="min-h-screen bg-[#f5f7f2] text-[#17221b]">
      <Header />
      {placeGame ? (
        <PlaceGame close={() => setPlaceGame(false)} />
      ) : conjugationRound.length ? (
        <ConjugationPractice questions={conjugationRound} stop={() => setConjugationRound([])} />
      ) : !game ? (
        <>
        <Catalog
          opposites={opposites}
          verbs={verbs}
          prepositions={prepositions}
          roomObjects={roomObjects}
          nounCases={nounCases}
          availableLevels={availableLevels}
          selectedLevels={selectedLevels}
          selectLevel={(key, level) =>
            setSelectedLevels((current) => ({ ...current, [key]: level }))
          }
          startOpposites={startOpposites}
          startVerbs={startVerbs}
          startPrepositions={startPrepositions}
          startRoomObjects={startRoomObjects}
          startNounCases={startNounCases}
        />
        <section className="mx-auto grid max-w-6xl gap-5 px-5 pb-10 md:grid-cols-2 md:px-8">
          <GameCard title="Explore Nearby" meta="A1 · Conversation" description="Explore real places on the map and practise everyday German. Tap a restaurant to get started.">
            <Button onClick={() => setPlaceGame(true)}>Open map</Button>
          </GameCard>
          {conjugationGames.map(({key, title}) => (
            <GameCard key={key} title={title} meta="B1 · Grammar"
              description="Type the correct verb form for the person and tense shown.">
              <Button disabled={conjugationLoading} onClick={async () => {
                setConjugationLoading(true);
                setConjugationError('');
                const questions: ConjugationQuestion[] = [];
                let failed = false;
                for (let offset = 0; ; offset += 500) {
                  const { data, error } = await supabase.from('conjugation_questions')
                    .select('verb,level,game_key,tense,pronoun,answer')
                    .eq('game_key', key).eq('level', 'B1')
                    .order('verb').order('tense').order('pronoun')
                    .range(offset, offset + 499);
                  if (error || !data) {
                    failed = true;
                    break;
                  }
                  questions.push(...data);
                  if (data.length < 500) break;
                }
                setConjugationLoading(false);
                if (failed || !questions.length) {
                  setConjugationError('Exercises could not be loaded. Please try again.');
                  return;
                }
                setConjugationRound(shuffle(questions).slice(0, 12));
              }}>Play</Button>
            </GameCard>
          ))}
          {conjugationError && <p role="alert">{conjugationError}</p>}
        </section>
        </>
      ) : game === 'room_objects' ? (
        <RoomExplorer
          items={roomObjects.filter((item) => item.level === practiceLevel)}
          level={practiceLevel}
          practicedSeconds={practicedSeconds}
          user={user}
          stop={stop}
        />
      ) : (
        <section className="mx-auto max-w-3xl px-5 py-8 md:px-8">
          <div className="mb-5 flex items-center justify-between">
            <Button variant="ghost" onClick={() => void stop()}>
              <ArrowLeft />
              All games
            </Button>
            <div className="flex gap-4 text-sm font-medium text-[#637067]">
              <span className="flex items-center gap-2">
                <Clock3 size={17} />
                {user
                  ? `${Math.floor(practicedSeconds / 60)} min today`
                  : 'Sign in to record time'}
              </span>
              <span className="flex items-center gap-2">
                <Trophy size={17} className="text-[#d09a3a]" />
                {correct} correct
              </span>
            </div>
          </div>
          <div className="mb-6 h-2 overflow-hidden rounded-full bg-[#e3e8e2]">
            <div
              className="h-full bg-[#3b8c61]"
              style={{
                width: `${((index + (result ? 1 : 0)) / totalQuestions) * 100}%`,
              }}
            />
          </div>
          <article className="rounded-3xl border border-[#dce3d9] bg-white p-6 shadow-[0_14px_45px_rgba(38,65,48,0.08)] sm:p-9">
            <div className="flex justify-between">
              <span className="rounded-full bg-[#edf5ef] px-3 py-1 text-xs font-semibold text-[#28734c]">
                {practiceLevel} ·{' '}
                {game === 'opposites'
                  ? 'Opposites'
                  : game === 'prepositions'
                    ? 'Prepositions & cases'
                    : game === 'noun_cases'
                      ? 'Articles & cases'
                      : verbMode === 'forms'
                        ? 'Both past forms'
                        : 'Sentence context'}
              </span>
              <span className="text-xs text-[#87928a]">
                {index + 1} / {totalQuestions}
              </span>
            </div>
            {game === 'opposites' ? (
              <OppositePrompt item={opposite} />
            ) : game === 'prepositions' ? (
              <PrepositionPrompt item={preposition} />
            ) : game === 'noun_cases' ? (
              <NounCasePrompt item={nounCase} level={practiceLevel} />
            ) : verbMode === 'forms' ? (
              <>
                <p className="mt-10 text-sm font-medium text-[#718077]">
                  Write both past forms.
                </p>
                <p className="mt-3 text-3xl">
                  <span className="mr-2 text-[#59665e]">
                    {PRONOUNS[pronounIndex]}
                  </span>
                  <HighlightedWord
                    word={verb.present_forms[pronounIndex]}
                    ending={verb.present_endings[pronounIndex]}
                    comparisonWord={verb.preterite_forms[pronounIndex]}
                    comparisonEnding={verb.preterite_endings[pronounIndex]}
                  />
                </p>
                <p className="mt-3 text-sm text-[#718077]">
                  {verb.infinitive} · {verb.english_translation}
                </p>
                <p className="mt-4 text-sm text-[#718077]">
                  Perfekt auxiliary: <strong>{verb.perfect_auxiliary}</strong>
                </p>
              </>
            ) : (
              <>
                <p className="mt-10 text-sm font-medium text-[#718077]">
                  Rewrite the complete sentence in both past forms.
                </p>
                <p className="mt-3 text-2xl leading-relaxed">
                  <HighlightedSentence
                    sentence={verb.present_sentences[pronounIndex]}
                    form={verb.present_forms[pronounIndex]}
                    ending={verb.present_endings[pronounIndex]}
                    comparisonForm={verb.preterite_forms[pronounIndex]}
                    comparisonEnding={verb.preterite_endings[pronounIndex]}
                  />
                </p>
                <p className="mt-3 text-sm text-[#718077]">
                  {verb.sentence_translations[pronounIndex]}
                </p>
                <p className="mt-4 text-sm text-[#718077]">
                  Hint: <span className="text-red-600">red letters</span> show
                  what changes. Perfekt uses{' '}
                  <strong>{verb.perfect_auxiliary}</strong>.
                </p>
              </>
            )}
            <div className="mt-9 space-y-3">
              {game === 'verb_past' ? (
                <>
                  <AnswerField
                    id="preterite"
                    label="Präteritum"
                    value={answer}
                    setValue={setAnswer}
                    disabled={!!result}
                    sentence={verbMode === 'sentences'}
                  />
                  <AnswerField
                    id="perfect"
                    label="Perfekt"
                    value={perfectAnswer}
                    setValue={setPerfectAnswer}
                    disabled={!!result}
                    sentence={verbMode === 'sentences'}
                  />
                </>
              ) : (
                <AnswerField
                  id="answer"
                  label="Your answer"
                  value={answer}
                  setValue={setAnswer}
                  disabled={!!result}
                />
              )}
              <Button
                onClick={result ? next : checkAnswer}
                disabled={!complete && !result}
                className="h-12 w-full rounded-xl bg-[#1f6f4a]"
              >
                {result ? (
                  <>
                    Next <ArrowRight />
                  </>
                ) : (
                  <>
                    Check{game === 'verb_past' ? ' both' : ''} <Check />
                  </>
                )}
              </Button>
            </div>
            {result && (
              <Feedback correct={result === 'correct'}>
                {game === 'verb_past' ? (
                  <>
                    <span className="block">
                      <strong>Präteritum:</strong>{' '}
                      {verbMode === 'forms' && `${PRONOUNS[pronounIndex]} `}
                      {expectedPreterite}
                    </span>
                    <span className="block">
                      <strong>Perfekt:</strong>{' '}
                      {verbMode === 'forms' && `${PRONOUNS[pronounIndex]} `}
                      {expectedPerfect}
                    </span>
                  </>
                ) : game === 'prepositions' ? (
                  <>
                    <strong>
                      {preposition.prompt.replace(
                        '___',
                        preposition.correct_answer,
                      )}
                    </strong>
                    <span className="block">
                      Answer: {preposition.response_example}
                    </span>
                  </>
                ) : game === 'noun_cases' ? (
                  <>
                    <span className="font-semibold">
                      {nounCase.prompt.split('___')[0]}
                      <InflectedDeterminer item={nounCase} />
                      {nounCase.prompt.split('___')[1]}
                    </span>
                    <span className="mt-1 block">{nounCase.explanation}</span>
                  </>
                ) : (
                  <strong>{opposite.opposite_word}</strong>
                )}
              </Feedback>
            )}
            {!result && game === 'opposites' && opposite.hint && (
              <p className="mt-5 flex items-center gap-2 text-xs">
                <Lightbulb size={15} />
                Hint: {opposite.hint}
              </p>
            )}
          </article>
          {answered >= totalQuestions && (
            <Button
              variant="outline"
              className="game-secondary-action mx-auto mt-5 flex"
              onClick={() =>
                game === 'opposites'
                  ? startOpposites()
                  : game === 'prepositions'
                    ? startPrepositions()
                    : game === 'noun_cases'
                      ? startNounCases()
                      : startVerbs(verbMode)
              }
            >
              <RotateCcw />
              Start again
            </Button>
          )}
        </section>
      )}
      <footer className="mx-auto flex max-w-6xl justify-end px-5 pb-6 text-[11px] text-[#87928a] md:px-8">
        Version {APP_VERSION}
      </footer>
    </main>
  );
}
function Header() {
  return (
    <header className="border-b border-[#dce3d9] bg-white/90 px-5 py-3 md:px-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <a href="./" className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-[#1f6f4a] text-white">
            <BookOpen size={19} />
          </span>
          <span>
            <span className="block font-semibold">Lernzeit</span>
            <span className="block text-[11px] text-[#718077]">
              German, one day at a time
            </span>
          </span>
        </a>
        <nav
          className="main-nav hidden items-center gap-2 rounded-xl p-1 md:flex"
          aria-label="Main navigation"
        >
          <a href="./" className="main-nav-link rounded-lg px-4 py-2 text-sm">
            Battles
          </a>
          <a
            href="./plan.html"
            className="main-nav-link flex items-center gap-2 rounded-lg px-4 py-2 text-sm"
          >
            <Clock3 size={16} />
            Learning Plan
          </a>
          <span className="main-nav-link main-nav-link--active flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium">
            <Sparkles size={16} />
            Games
          </span>
        </nav>
        <a href="./admin.html" aria-label="Administration">
          <Settings size={18} />
        </a>
      </div>
    </header>
  );
}
function OppositePrompt({ item }: { item: GameItem }) {
  return (
    <>
      <p className="mt-10 text-sm font-medium text-[#718077]">
        What is the opposite of the highlighted word?
      </p>
      <p className="mt-3 text-3xl">
        {item.phrase_before}
        <span className="rounded-lg bg-[#e4f2e8] px-2 text-[#1f6f4a]">
          {item.target_word}
        </span>
        {item.phrase_after}
      </p>
    </>
  );
}
function PrepositionPrompt({ item }: { item: PrepositionGameItem }) {
  return (
    <>
      <div className="mt-8 flex gap-2">
        <span className="rounded-full bg-[#e7eefb] px-3 py-1 text-xs font-semibold">
          {item.construction} + {item.grammatical_case}
        </span>
      </div>
      <p className="mt-5 text-sm text-[#718077]">
        Complete with the correct prepositional form.
      </p>
      <p className="mt-3 text-3xl">{item.prompt.replace('___', '………………')}</p>
      <p className="mt-3 text-sm text-[#718077]">{item.english_translation}</p>
    </>
  );
}
function NounCasePrompt({
  item,
  level,
}: {
  item: NounCaseGameItem;
  level: string;
}) {
  const showArticleHint = level === 'A1' || level === 'A2';
  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2">
        <span className="rounded-full bg-[#fce8ef] px-3 py-1 text-xs font-semibold text-[#9b3158]">
          {item.grammatical_case}
        </span>
        <span className="rounded-full bg-[#e7eefb] px-3 py-1 text-xs font-semibold text-[#315c9a]">
          {item.determiner_type}
        </span>
      </div>
      <p className="mt-5 text-sm text-[#718077]">
        Complete the noun group with the correct form.
      </p>
      <p className="mt-3 text-3xl leading-relaxed">
        {item.prompt.replace('___', '………………')}
      </p>
      {showArticleHint && (
        <p className="mt-3 text-sm font-semibold text-[#5b45a1]">
          Article hint: ({item.base_article} {item.noun})
        </p>
      )}
      <p className="mt-3 text-sm text-[#718077]">{item.english_translation}</p>
    </>
  );
}
function InflectedDeterminer({ item }: { item: NounCaseGameItem }) {
  const answer = item.correct_answer;
  const lower = answer.toLocaleLowerCase('de-DE');
  const definiteEndings: Record<string, string> = {
    der: 'er',
    die: 'ie',
    das: 'as',
    den: 'en',
    dem: 'em',
    des: 'es',
  };
  const ending =
    item.determiner_type === 'definite'
      ? (definiteEndings[lower] ?? '')
      : (lower.match(/(en|em|er|es|e)$/)?.[1] ?? '');
  if (!ending) return <strong>{answer}</strong>;
  return (
    <strong>
      {answer.slice(0, -ending.length)}
      <span className="text-red-600">{answer.slice(-ending.length)}</span>
    </strong>
  );
}
function AnswerField({
  id,
  label,
  value,
  setValue,
  disabled,
  sentence = false,
}: {
  id: string;
  label: string;
  value: string;
  setValue: (v: string) => void;
  disabled: boolean;
  sentence?: boolean;
}) {
  return (
    <label htmlFor={id} className="block text-sm font-medium">
      {label}
      <Input
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => setValue(e.target.value)}
        placeholder={
          sentence ? 'Type the complete sentence…' : 'Type the verb form…'
        }
        className="mt-2 h-12 rounded-xl text-base"
      />
    </label>
  );
}
function RoomExplorer({
  items,
  level,
  practicedSeconds,
  user,
  stop,
}: {
  items: RoomObjectItem[];
  level: string;
  practicedSeconds: number;
  user: User | null;
  stop: () => Promise<void>;
}) {
  const storageKey = `lernzeit-house-${user?.id ?? 'guest'}`;
  const [customRooms, setCustomRooms] = useState<UserHouseRoom[]>([]);
  const [builderOpen, setBuilderOpen] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setCustomRooms(saved ? (JSON.parse(saved) as UserHouseRoom[]) : []);
    } catch {
      setCustomRooms([]);
    }
  }, [storageKey]);
  const saveCustomRooms = (nextRooms: UserHouseRoom[]) => {
    setCustomRooms(nextRooms);
    localStorage.setItem(storageKey, JSON.stringify(nextRooms));
  };
  const customItems = customRoomsToItems(
    customRooms.filter((room) => room.level === level),
  );
  const explorerItems = [...items, ...customItems];
  const rooms = [
    ...new Map(explorerItems.map((item) => [item.room_key, item])).values(),
  ];
  const [roomKey, setRoomKey] = useState(rooms[0]?.room_key ?? '');
  const [selected, setSelected] = useState<RoomObjectItem | null>(null);
  const roomItems = explorerItems.filter((item) => item.room_key === roomKey);
  const room = roomItems[0];
  const activeCustomRoom = customRooms.find(
    (customRoom) => `custom-${customRoom.id}` === roomKey,
  );
  const pendingItems = activeCustomRoom
    ? roomItems.filter(
        (item) => Number(item.hotspot_x) < 0 || Number(item.hotspot_y) < 0,
      )
    : [];
  const placeObject = (item: RoomObjectItem, x: number, z: number) => {
    if (!activeCustomRoom) return;
    const objectId = activeCustomRoom.objectIds.find(
      (id) => `custom-${activeCustomRoom.id}-${id}` === item.id,
    );
    if (!objectId) return;
    saveCustomRooms(
      customRooms.map((customRoom) =>
        customRoom.id === activeCustomRoom.id
          ? {
              ...customRoom,
              placements: {
                ...customRoom.placements,
                [objectId]: { x, z },
              },
            }
          : customRoom,
      ),
    );
  };
  const currentRoomIndex = rooms.findIndex((item) => item.room_key === roomKey);
  const nextRoom =
    rooms.length > 1 ? rooms[(currentRoomIndex + 1) % rooms.length] : null;
  useEffect(() => {
    if (!roomItems.some((item) => item.id === selected?.id)) setSelected(null);
  }, [roomKey]);
  return (
    <section className="mx-auto max-w-6xl px-4 py-6 md:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => void stop()}>
          <ArrowLeft /> All games
        </Button>
        <span className="flex items-center gap-2 text-sm font-medium text-[#637067]">
          <Clock3 size={17} />
          {user
            ? `${Math.floor(practicedSeconds / 60)} min today`
            : 'Sign in to record time'}
        </span>
      </div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-[#3c805d]">
            {level} · Explore the house
          </p>
          <h1 className="mt-1 text-3xl font-semibold">Walk through the room</h1>
          <p className="mt-1 text-sm text-[#718077]">
            Move through the room, look around, and select a glowing object.
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {rooms.map((item) => (
            <button
              key={item.room_key}
              type="button"
              onClick={() => setRoomKey(item.room_key)}
              className={`rounded-xl border px-4 py-2 text-sm font-semibold ${roomKey === item.room_key ? 'border-[#1f6f4a] bg-[#1f6f4a] text-white' : 'border-[#d6ddd5] bg-white text-[#526158]'}`}
            >
              {item.room_title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setBuilderOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-[#1f6f4a] bg-[#e6f0e9] px-4 py-2 text-sm font-bold text-[#18583b] hover:bg-[#d7e8dd]"
          >
            <Settings size={16} /> Design my house
          </button>
        </div>
      </div>
      {room ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <RoomExplorer3D
            room={room}
            items={roomItems}
            selectedId={selected?.id}
            onSelect={setSelected}
            nextRoomTitle={nextRoom?.room_title}
            onEnterRoom={
              nextRoom ? () => setRoomKey(nextRoom.room_key) : undefined
            }
            onPlaceObject={activeCustomRoom ? placeObject : undefined}
          />
          <aside className="flex min-h-52 flex-col items-center justify-start gap-5 rounded-3xl border bg-white p-5 text-center shadow-sm">
            {pendingItems.length ? (
              <div className="w-full rounded-2xl border-2 border-dashed border-[#7fa58b] bg-[#edf5ef] p-3 text-left">
                <p className="text-xs font-black uppercase tracking-[.14em] text-[#286243]">
                  Waiting to be placed
                </p>
                <p className="mt-1 text-xs text-[#637067]">
                  Drag an object into the room.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {pendingItems.map((item) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.setData('text/plain', item.id);
                        event.dataTransfer.effectAllowed = 'move';
                      }}
                      className="cursor-grab rounded-xl border bg-white p-2 shadow-sm active:cursor-grabbing"
                      title={`Drag ${item.article} ${item.noun} into the room`}
                    >
                      <div className="aspect-[4/3] w-full">
                        <InventoryObjectPreview
                          id={item.inventory_id ?? ''}
                          compact
                        />
                      </div>
                      <p className="mt-1 truncate text-center text-[11px] font-bold">
                        {item.article} {item.noun}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeCustomRoom ? (
              <div className="w-full rounded-xl bg-[#e7f1e9] px-3 py-2 text-xs font-bold text-[#286243]">
                ✓ All selected objects are inside the room
              </div>
            ) : null}
            {selected ? (
              <div>
                {selected.id.startsWith('custom-') ? (
                  <div className="mx-auto size-40 rounded-3xl bg-[#e4efe5] p-2 shadow-inner">
                    <InventoryObjectPreview
                      id={selected.inventory_id ?? ''}
                      compact
                    />
                  </div>
                ) : selected.image_url ? (
                  <ObjectCrop item={selected} />
                ) : (
                  <div className="mx-auto grid size-40 place-items-center rounded-3xl bg-[#e4efe5] text-6xl shadow-inner">
                    🏠
                  </div>
                )}
                <span
                  className={`mx-auto mt-5 block w-fit rounded-full px-3 py-1 text-sm font-black text-white ${selected.article === 'der' ? 'bg-blue-600' : selected.article === 'die' ? 'bg-red-500' : 'bg-emerald-600'}`}
                >
                  {selected.article}
                </span>
                <p className="mt-2 text-4xl font-semibold">{selected.noun}</p>
                <p className="mt-2 text-sm text-[#718077]">
                  {selected.english_translation}
                </p>
              </div>
            ) : (
              <div>
                <Sparkles className="mx-auto text-[#8aa795]" />
                <p className="mt-3 font-semibold">
                  Choose something in the room
                </p>
                <p className="mt-1 text-sm text-[#718077]">
                  Its German name will appear here.
                </p>
              </div>
            )}
          </aside>
        </div>
      ) : (
        <p>No objects are available for this room.</p>
      )}
      {builderOpen ? (
        <HouseBuilder
          level={(level === 'A2' ? 'A2' : 'A1') as HouseLevel}
          rooms={customRooms}
          builtInRooms={[
            ...new Map(items.map((item) => [item.room_key, item])).values(),
          ].map((builtInRoom) => ({
            key: builtInRoom.room_key,
            name: builtInRoom.room_title,
            objectCount: items.filter(
              (item) => item.room_key === builtInRoom.room_key,
            ).length,
          }))}
          onChange={saveCustomRooms}
          onClose={() => setBuilderOpen(false)}
        />
      ) : null}
    </section>
  );
}
function ObjectCrop({ item }: { item: RoomObjectItem }) {
  const x = Number(item.hotspot_x),
    y = Number(item.hotspot_y),
    w = Number(item.hotspot_width),
    h = Number(item.hotspot_height);
  return (
    <span
      className="mx-auto block aspect-square w-40 rounded-2xl border bg-cover bg-no-repeat shadow-inner"
      style={{
        backgroundImage: `url(${item.image_url})`,
        backgroundSize: `${10000 / w}% auto`,
        backgroundPosition: `${(x / (100 - w)) * 100}% ${(y / (100 - h)) * 100}%`,
      }}
    />
  );
}
function Catalog({
  opposites,
  verbs,
  prepositions,
  roomObjects,
  nounCases,
  availableLevels,
  selectedLevels,
  selectLevel,
  startOpposites,
  startVerbs,
  startPrepositions,
  startRoomObjects,
  startNounCases,
}: {
  opposites: GameItem[];
  verbs: VerbGameItem[];
  prepositions: PrepositionGameItem[];
  roomObjects: RoomObjectItem[];
  nounCases: NounCaseGameItem[];
  availableLevels: LevelMap;
  selectedLevels: SelectedLevelMap;
  selectLevel: (key: GameKey, level: string) => void;
  startOpposites: () => void;
  startVerbs: (m: VerbMode) => void;
  startPrepositions: () => void;
  startRoomObjects: () => void;
  startNounCases: () => void;
}) {
  const oppositeCount = opposites.filter(
    (item) => item.level === selectedLevels.opposites,
  ).length;
  const levelVerbs = verbs.filter(
    (item) => item.level === selectedLevels.verb_past,
  );
  const contextCount = levelVerbs.filter(hasSentenceContext).length;
  const prepositionCount = prepositions.filter(
    (item) => item.level === selectedLevels.prepositions,
  ).length;
  const roomObjectCount = roomObjects.filter(
    (item) => item.level === selectedLevels.room_objects,
  ).length;
  const nounCaseCount = nounCases.filter(
    (item) => item.level === selectedLevels.noun_cases,
  ).length;
  return (
    <section className="mx-auto max-w-6xl px-5 py-10 md:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3c805d]">
        Practice games
      </p>
      <h1 className="mt-2 text-4xl font-semibold">
        Train what you have learned
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-[#66736b]">
        Choose the difficulty separately for each game, then start practising.
      </p>
      <div className="mt-9 grid gap-5 lg:grid-cols-2">
        <GameCard
          title="Find the Opposite"
          meta={`Vocabulary · ${oppositeCount} exercises`}
          description="Enter the opposite of the highlighted word."
        >
          <LevelPicker
            game="opposites"
            levels={availableLevels.opposites}
            value={selectedLevels.opposites}
            onChange={selectLevel}
          />
          <Button onClick={startOpposites} disabled={!oppositeCount}>
            Play
          </Button>
        </GameCard>
        <GameCard
          blue
          title="Practice Past Tenses"
          meta={`Grammar · ${levelVerbs.length} verbs`}
          description="Practise Präteritum and Perfekt together, as forms or in real sentences."
        >
          <LevelPicker
            game="verb_past"
            levels={availableLevels.verb_past}
            value={selectedLevels.verb_past}
            onChange={selectLevel}
          />
          <Button
            variant="outline"
            className="game-secondary-action"
            onClick={() => startVerbs('forms')}
            disabled={!levelVerbs.length}
          >
            Practice Verb Forms
          </Button>
          <Button
            onClick={() => startVerbs('sentences')}
            disabled={!contextCount}
            className="bg-[#2d3d63]"
          >
            Rewrite Sentences ({contextCount})
          </Button>
        </GameCard>
        <GameCard
          title="Choose the Right Preposition"
          meta={`Grammar · ${prepositionCount} questions`}
          description="Practise prepositional forms and their cases."
        >
          <LevelPicker
            game="prepositions"
            levels={availableLevels.prepositions}
            value={selectedLevels.prepositions}
            onChange={selectLevel}
          />
          <Button onClick={startPrepositions} disabled={!prepositionCount}>
            Play
          </Button>
        </GameCard>
        <GameCard
          blue
          title="Name the Objects"
          meta={`Visual vocabulary · ${roomObjectCount} objects`}
          description="Walk through rooms, select objects, and discover their German names with der, die, or das."
        >
          <LevelPicker
            game="room_objects"
            levels={availableLevels.room_objects}
            value={selectedLevels.room_objects}
            onChange={selectLevel}
          />
          <Button onClick={startRoomObjects} disabled={!roomObjectCount}>
            Enter the house
          </Button>
        </GameCard>
        <GameCard
          title="Choose the Right Article"
          meta={`Grammar · ${nounCaseCount} sentence exercises`}
          description="Choose the correct article or possessive ending for Nominativ, Akkusativ, Dativ, and Genitiv."
        >
          <LevelPicker
            game="noun_cases"
            levels={availableLevels.noun_cases}
            value={selectedLevels.noun_cases}
            onChange={selectLevel}
          />
          <Button onClick={startNounCases} disabled={!nounCaseCount}>
            Practise cases
          </Button>
        </GameCard>
        <GameCard
          blue
          title="Language Battle"
          meta="Multiplayer · Up to 10 players"
          description="Create a mixed contest or join friends with a battle code."
        >
          <a
            href="./contest.html"
            className="inline-flex h-9 items-center rounded-md bg-[#5b45a1] px-4 text-sm font-medium text-white"
          >
            Open multiplayer
          </a>
        </GameCard>
      </div>
    </section>
  );
}
function LevelPicker({
  game,
  levels,
  value,
  onChange,
}: {
  game: GameKey;
  levels: string[];
  value: string;
  onChange: (game: GameKey, level: string) => void;
}) {
  return (
    <div
      className="mr-auto flex flex-wrap items-center gap-2"
      aria-label="Difficulty"
    >
      <span className="text-xs font-semibold text-[#66736b]">Level</span>
      {levels.length ? (
        levels.map((level) => (
          <button
            type="button"
            key={level}
            aria-pressed={value === level}
            onClick={() => onChange(game, level)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${value === level ? 'border-[#1f6f4a] bg-[#1f6f4a] text-white' : 'border-[#ccd6ce] bg-white text-[#435149] hover:border-[#7aa58a]'}`}
          >
            {level}
          </button>
        ))
      ) : (
        <span className="text-xs text-[#8a5a50]">No exercises available</span>
      )}
    </div>
  );
}
function GameCard({
  title,
  meta,
  description,
  blue,
  children,
}: {
  title: string;
  meta: string;
  description: string;
  blue?: boolean;
  children: React.ReactNode;
}) {
  return (
    <article className="overflow-hidden rounded-3xl border border-[#d8e2d8] bg-white">
      <div
        className={`${blue ? 'bg-[linear-gradient(135deg,#2d3d63,#526a9b)]' : 'bg-[linear-gradient(135deg,#193f2c,#286b49)]'} p-7 text-white`}
      >
        <Gamepad2 />
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
          {meta}
        </p>
        <h3 className="mt-2 text-3xl font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-white/70">{description}</p>
      </div>
      <div className="flex flex-wrap justify-end gap-3 p-5">{children}</div>
    </article>
  );
}
function Feedback({
  correct,
  children,
}: {
  correct: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`mt-5 rounded-2xl border p-4 ${correct ? 'border-[#b9dbc5] bg-[#eef8f1] text-[#1e6842]' : 'border-[#efc5bd] bg-[#fff3f0] text-[#9a3d30]'}`}
    >
      <div className="flex gap-3">
        {correct ? <Check /> : <X />}
        <div>
          <p className="font-semibold">
            {correct ? 'Richtig!' : 'Noch nicht.'}
          </p>
          <div className="mt-1 text-sm">Correct answer: {children}</div>
        </div>
      </div>
    </div>
  );
}
