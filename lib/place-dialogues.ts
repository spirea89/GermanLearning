import { supabase } from './supabase';

export type Dialogue = Record<
  string,
  {
    line: string;
    choices: { text: string; next: string; restaurantType?: string | null }[];
  }
>;

export const placeTypes = [
  ['restaurant', 'Restaurants'],
  ['hotel', 'Hotels'],
  ['mall', 'Shopping malls'],
  ['supermarket', 'Grocery shops'],
] as const;

export const restaurantTypes = [
  'italian_restaurant',
  'pizza_restaurant',
  'mexican_restaurant',
  'japanese_restaurant',
  'indian_restaurant',
  'chinese_restaurant',
  'steak_house',
  'seafood_restaurant',
  'austrian_restaurant',
  'german_restaurant',
  'sushi_restaurant',
  'thai_restaurant',
  'turkish_restaurant',
  'greek_restaurant',
  'french_restaurant',
];

export function validDialogue(value: unknown): value is Dialogue {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const graph = value as Dialogue;
  if (!Object.hasOwn(graph, 'start')) return false;
  return Object.values(graph).every(
    (turn) =>
      typeof turn?.line === 'string' &&
      !!turn.line.trim() &&
      Array.isArray(turn.choices) &&
      turn.choices.every(
        (choice) =>
          typeof choice?.text === 'string' &&
          !!choice.text.trim() &&
          typeof choice.next === 'string' &&
          Object.hasOwn(graph, choice.next) &&
          (choice.restaurantType == null ||
            restaurantTypes.includes(choice.restaurantType)),
      ),
  );
}

export function readDialogue(kind: string) {
  return supabase
    .from('place_dialogues')
    .select('turns')
    .eq('kind', kind)
    .maybeSingle();
}
