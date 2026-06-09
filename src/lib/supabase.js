import { createClient } from '@supabase/supabase-js';

const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL     || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

/* ─────────────────────────────────────────
   이벤트 ID 생성
───────────────────────────────────────── */
export function generateEventId() {
  return 'ev-' + Date.now().toString(36);
}

/* ─────────────────────────────────────────
   Events CRUD
───────────────────────────────────────── */
export async function listEvents() {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createEvent({ id, name, shareText = '', coinMethod = 'direct', autoCoins = 1 }) {
  const { data, error } = await supabase
    .from('events')
    .insert({ id, name, share_text: shareText, coin_method: coinMethod, auto_coins: autoCoins })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateEvent(id, { name, shareText, coinMethod, autoCoins }) {
  const { error } = await supabase
    .from('events')
    .update({ name, share_text: shareText, coin_method: coinMethod, auto_coins: autoCoins })
    .eq('id', id);
  if (error) throw error;
}

export async function deleteEvent(id) {
  const { error } = await supabase.from('events').delete().eq('id', id);
  if (error) throw error;
}

/* ─────────────────────────────────────────
   Stock  (grades ↔ DB rows 변환)
───────────────────────────────────────── */
function gradesToRows(eventId, grades) {
  const rows = [];
  grades.forEach((g, gi) => {
    g.designs.forEach((d) => {
      rows.push({
        event_id:     eventId,
        design_id:    d.id,
        grade:        g.grade,
        grade_name:   g.name,
        short:        g.short  || '',
        icon:         g.icon   || 'card',
        label:        d.label,
        stock:        d.stock,
        initial_stock: d.initialStock,
        weight:       g.weight,
        reward_count: g.rewardCount,
        random_gift:  !!g.randomGift,
        tint:         g.tint,
        deep:         g.deep,
        sort_order:   gi,
      });
    });
  });
  return rows;
}

function rowsToGrades(rows) {
  const map = new Map();
  rows.forEach((r) => {
    if (!map.has(r.grade)) {
      map.set(r.grade, {
        grade:       r.grade,
        name:        r.grade_name,
        short:       r.short || '',
        icon:        r.icon  || 'card',
        weight:      r.weight,
        rewardCount: r.reward_count,
        randomGift:  r.random_gift,
        tint:        r.tint,
        deep:        r.deep,
        designs:     [],
      });
    }
    map.get(r.grade).designs.push({
      id:           r.design_id,
      label:        r.label,
      stock:        r.stock,
      initialStock: r.initial_stock,
    });
  });
  return Array.from(map.values()).sort((a, b) => a.grade - b.grade);
}

export async function loadStock(eventId) {
  const { data, error } = await supabase
    .from('stock')
    .select('*')
    .eq('event_id', eventId)
    .order('sort_order')
    .order('design_id');
  if (error) throw error;
  return rowsToGrades(data ?? []);
}

export async function saveStock(eventId, grades) {
  const rows = gradesToRows(eventId, grades);
  const { error: delErr } = await supabase.from('stock').delete().eq('event_id', eventId);
  if (delErr) throw delErr;
  if (rows.length === 0) return;
  const { error } = await supabase.from('stock').insert(rows);
  if (error) throw error;
}

/* ─────────────────────────────────────────
   Draw Log
───────────────────────────────────────── */
export async function logDraw(eventId, results) {
  const rows = results.map((r) => ({
    event_id:   eventId,
    grade:      r.grade,
    grade_name: r.gradeName,
    design:     r.designs.map((d) => d.label).join(', '),
  }));
  const { error } = await supabase.from('draw_log').insert(rows);
  if (error) throw error;
}

export async function fetchDrawLog(eventId) {
  const { data, error } = await supabase
    .from('draw_log')
    .select('*')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw error;
  return data ?? [];
}
