import { supabase } from './supabase';
import { accountUsername } from './username-auth';
import type { User } from '@supabase/supabase-js';

export async function registerForOpenBattle(id: string, user: User) {
  const { data, error } = await supabase.rpc('join_open_contest', {
    p_contest_id: id,
    p_display_name: accountUsername(user).trim().slice(0, 30) || 'Player',
  });
  if (error || typeof data !== 'string')
    return { error: error?.message ?? 'Could not join this battle.', id: null };
  localStorage.setItem('lernzeit-active-contest', data);
  return { error: null, id: data };
}
