import { supabase } from './supabase';

export type Dialogue = Record<
  string,
  {
    line: string;
    menuNext?: string;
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
  'asian_restaurant',
  'asian_fusion_restaurant',
  'fine_dining_restaurant',
  'fusion_restaurant',
  'ramen_restaurant',
  'korean_restaurant',
  'vietnamese_restaurant',
  'vegan_restaurant',
  'vegetarian_restaurant',
  'mediterranean_restaurant',
  'spanish_restaurant',
  'lebanese_restaurant',
  'breakfast_restaurant',
  'brunch_restaurant',
  'buffet_restaurant',
  'fast_food_restaurant',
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
].sort();

export function validDialogue(value: unknown): value is Dialogue {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const graph = value as Dialogue;
  if (!Object.hasOwn(graph, 'start')) return false;
  return Object.values(graph).every(
    (turn) =>
      typeof turn?.line === 'string' &&
      !!turn.line.trim() &&
      (turn.menuNext === undefined ||
        (typeof turn.menuNext === 'string' &&
          Object.hasOwn(graph, turn.menuNext))) &&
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
