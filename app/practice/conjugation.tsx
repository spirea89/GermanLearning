'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { normalizeAnswer } from '@/lib/game-content';

export type ConjugationQuestion = {
  verb: string;
  level: string;
  game_key: string;
  tense: string;
  pronoun: string;
  answer: string;
};

export const conjugationGames = [
  { key: 'conjugation_present', title: 'Conjugate Present-Tense Verbs' },
  { key: 'conjugation_past', title: 'Conjugate Past-Tense Verbs' },
] as const;

export function ConjugationPractice({ questions, stop }: {
  questions: ConjugationQuestion[];
  stop: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const question = questions[index];
  return (
    <section className="mx-auto max-w-3xl space-y-5 px-5 py-8">
      <Button variant="outline" onClick={stop}>All games</Button>
      <article className="space-y-4 rounded-3xl border bg-white p-6">
        <p>{index + 1} / {questions.length} · {question.level}</p>
        <h1 className="text-2xl font-semibold">{({
          'Gegenwart (Präsens)': 'Present Tense',
          'Mitvergangenheit (Präteritum)': 'Simple Past',
          'Vergangenheit (Perfekt)': 'Perfect Tense',
        } as Record<string, string>)[question.tense] ?? question.tense}</h1>
        <p className="text-xl">{question.pronoun} … ({question.verb})</p>
        <form className="space-y-3" onSubmit={(event) => {
          event.preventDefault();
          if (!checked && answer.trim()) setChecked(true);
        }}>
          <label className="block">
            Verbform
            <Input required value={answer} disabled={checked}
              onChange={(event) => setAnswer(event.target.value)} />
          </label>
          {!checked && <Button type="submit">Check answer</Button>}
        </form>
        {checked && <>
          <p role="status">
            {normalizeAnswer(answer) === normalizeAnswer(question.answer) ? 'Correct!' : 'Correct form:'}{' '}
            <strong>{question.pronoun} {question.answer}</strong>
          </p>
          <Button onClick={() => {
            if (index + 1 === questions.length) {
              stop();
              return;
            }
            setIndex(index + 1);
            setAnswer('');
            setChecked(false);
          }}>{index + 1 === questions.length ? 'Finish' : 'Next question'}</Button>
        </>}
      </article>
    </section>
  );
}
