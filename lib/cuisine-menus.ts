import { supabase } from './supabase';

export type CuisineMenu = { cuisine: string; dishes: string[] };

export function validMenus(value: unknown): value is CuisineMenu[] {
  if (!Array.isArray(value) || !value.length || value.length > 100)
    return false;
  const names = new Set<string>();
  return value.every((menu) => {
    if (
      typeof menu?.cuisine !== 'string' ||
      !menu.cuisine.trim() ||
      !Array.isArray(menu.dishes) ||
      !menu.dishes.length ||
      menu.dishes.length > 100 ||
      !menu.dishes.every(
        (dish: unknown) => typeof dish === 'string' && dish.trim(),
      )
    )
      return false;
    const name = menu.cuisine.trim().toLowerCase();
    if (names.has(name)) return false;
    names.add(name);
    return true;
  });
}

export function readCuisineMenus() {
  return supabase
    .from('cuisine_menus')
    .select('menus')
    .eq('id', 'restaurant')
    .single();
}
