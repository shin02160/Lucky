import { createClient } from '@supabase/supabase-js';

const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL     || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

// Supabase 미설정(데모) 시에만 쓰는 로컬 폴백 PIN. 운영(설정됨)에서는 서버 검증만 사용.
const DEMO_PIN = '0607';

/* ─────────────────────────────────────────
   이벤트 ID 생성
───────────────────────────────────────── */
export function generateEventId() {
  return 'ev-' + Date.now().toString(36);
}

/* ─────────────────────────────────────────
   관리자 PIN 검증 (서버측). 미설정 시 데모 PIN 대조.
───────────────────────────────────────── */
export async function verifyAdminPin(pin) {
  if (!isSupabaseConfigured) return pin === DEMO_PIN;
  const { data, error } = await supabase.rpc('verify_admin_pin', { p_pin: pin });
  if (error) throw error;
  return !!data;
}

/* ─────────────────────────────────────────
   Events (읽기는 직접 SELECT, 쓰기는 PIN 검증 RPC)
───────────────────────────────────────── */
export async function listEvents() {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createEvent({ id, name, shareText = '', coinMethod = 'direct', autoCoins = 1 }, pin) {
  const { error } = await supabase.rpc('admin_upsert_event', {
    p_pin: pin, p_id: id, p_name: name,
    p_share_text: shareText, p_coin_method: coinMethod, p_auto_coins: autoCoins,
  });
  if (error) throw error;
}

export async function updateEvent(id, { name, shareText, coinMethod, autoCoins }, pin) {
  const { error } = await supabase.rpc('admin_upsert_event', {
    p_pin: pin, p_id: id, p_name: name ?? '',
    p_share_text: shareText ?? '', p_coin_method: coinMethod ?? 'direct', p_auto_coins: autoCoins ?? 1,
  });
  if (error) throw error;
}

export async function deleteEvent(id, pin) {
  const { error } = await supabase.rpc('admin_delete_event', { p_pin: pin, p_id: id });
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

// 재고 저장: 서버 RPC 가 PIN 검증 + delete/insert 를 원자적으로 처리
export async function saveStock(eventId, grades, pin) {
  const rows = gradesToRows(eventId, grades);
  const { error } = await supabase.rpc('admin_save_stock', {
    p_pin: pin, p_event_id: eventId, p_rows: rows,
  });
  if (error) throw error;
}

/* ─────────────────────────────────────────
   Draw (서버측 추첨: 가중치·재고차감·로그 일괄 처리)
───────────────────────────────────────── */
export async function drawGacha(eventId, n) {
  const { data, error } = await supabase.rpc('draw_gacha', { p_event_id: eventId, p_n: n });
  if (error) throw error;
  return data ?? [];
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
