import { useState, useEffect, useRef } from 'react';
import { freshGrades, totalStock, INITIAL_TOTAL } from '../lib/products';
import {
  isSupabaseConfigured,
  listEvents, createEvent, updateEvent, deleteEvent,
  loadStock, saveStock,
  fetchDrawLog,
  generateEventId, verifyAdminPin,
} from '../lib/supabase';

/* Admin-specific readable font stack — Noto Sans KR for all weights */
const NotoKR = `'Noto Sans KR', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
const F = {
  sans:   NotoKR,   // 400 — body text
  medium: NotoKR,   // 500 — labels, sub-headings
  bold:   NotoKR,   // 700 — headings, badges
  mono: `'Courier New', monospace`,
};

/* ─── Constants ─────────────────────────────────────────────────── */
const SESSION_KEY  = 'lucky_admin_session';
const SESSION_TTL  = 6 * 60 * 60 * 1000;
const LOG_KEY      = 'lucky_draw_log';
const STOCK_KEY    = 'lucky_stock';
const COIN_METHOD_KEY = 'lucky_coin_method';
const AUTO_COINS_KEY  = 'lucky_auto_coins';
const SHARE_TEXT_KEY  = 'lucky_share_text';
const EVENT_KEY    = 'lucky_event_name';

/* grade 색상 팔레트 선택지 */
const TINT_OPTIONS = [
  { tint: '#F6C9E6', deep: '#C24E97', label: '핑크' },
  { tint: '#C9B6F2', deep: '#7A53C9', label: '퍼플' },
  { tint: '#A7CBF5', deep: '#3F73C4', label: '블루' },
  { tint: '#B6E3D4', deep: '#3C9C84', label: '민트' },
  { tint: '#FBE0A6', deep: '#C99A2E', label: '옐로' },
  { tint: '#D7CDF0', deep: '#6B5BA8', label: '라벤더' },
  { tint: '#F9C0DD', deep: '#D4468A', label: '딥핑크' },
  { tint: '#C5E8C8', deep: '#3A8C42', label: '그린' },
];

function uid() { return Math.random().toString(36).slice(2, 9); }

// 인증된 PIN 을 세션에 보관(탭 한정, 6h) → 어드민 쓰기 RPC 호출 시 사용
function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return '';
    const { ts, pin } = JSON.parse(raw);
    if (Date.now() - ts >= SESSION_TTL) return '';
    return pin || '';
  } catch { return ''; }
}
function saveSession(pin) {
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ts: Date.now(), pin })); } catch {}
}

/* ─── Tiny UI atoms ──────────────────────────────────────────────── */
function Pill({ children, active, onClick, danger }) {
  return (
    <button onClick={onClick} style={{
      padding: '8px 20px', borderRadius: 999,
      border: `2px solid ${danger ? '#dc2626' : '#2C1E5C'}`,
      cursor: 'pointer', fontFamily: F.sans, fontWeight: 500, fontSize: 14,
      background: active ? (danger ? '#dc2626' : '#2C1E5C') : '#fff',
      color: active ? '#fff' : (danger ? '#dc2626' : '#2C1E5C'),
      transition: 'all .15s', whiteSpace: 'nowrap',
    }}>{children}</button>
  );
}

function Section({ title, action, children }) {
  return (
    <div style={{ background: '#fff', borderRadius: 16, padding: '22px 26px', boxShadow: '0 2px 12px rgba(44,30,92,.10)', marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 17, color: '#2C1E5C', margin: 0 }}>{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, style = {} }) {
  return (
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      style={{ border: '1.5px solid #C3A9ED', borderRadius: 8, padding: '8px 12px', fontFamily: F.sans, fontWeight: 400, fontSize: 14, color: '#1a1340', outline: 'none', background: '#fafafa', ...style }}
    />
  );
}

function NumInput({ value, onChange, min = 0, max = 9999, style = {} }) {
  return (
    <input type="number" value={value} min={min} max={max}
      onChange={(e) => onChange(Math.max(min, Math.min(max, parseInt(e.target.value) || 0)))}
      style={{ width: 68, border: '1.5px solid #C3A9ED', borderRadius: 8, padding: '8px 6px', fontFamily: F.sans, fontWeight: 500, fontSize: 15, color: '#2C1E5C', textAlign: 'center', outline: 'none', background: '#fafafa', ...style }}
    />
  );
}

function IconBtn({ onClick, title, color = '#7c6fae', children }) {
  return (
    <button onClick={onClick} title={title} style={{
      border: 'none', background: 'none', cursor: 'pointer', padding: '5px 7px',
      borderRadius: 8, color, fontSize: 16, lineHeight: 1,
      transition: 'background .1s',
    }}
    onMouseEnter={(e) => e.currentTarget.style.background = '#EDE8FB'}
    onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
    >{children}</button>
  );
}

function ProgressBar({ value, max, color = 'var(--deep-3)' }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  const low = pct < 20;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
      <div style={{ flex: 1, height: 8, background: '#E9DEFA', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ width: pct + '%', height: '100%', background: low ? '#E2557F' : color, borderRadius: 4, transition: 'width .3s' }} />
      </div>
      <span style={{ minWidth: 44, fontSize: 12, color: low ? '#E2557F' : 'var(--ink-soft)', fontFamily: F.sans, fontWeight: 400 }}>{value}/{max}</span>
      {low && <span style={{ fontSize: 10, color: '#E2557F', fontFamily: F.bold, fontWeight: 600, background: '#FEE', padding: '2px 6px', borderRadius: 6 }}>LOW</span>}
    </div>
  );
}

/* ─── PIN Screen ─────────────────────────────────────────────────── */
function PinScreen({ onUnlock }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [fails, setFails] = useState(0);
  const [locked, setLocked] = useState(false);
  const lockRef = useRef(null);

  async function press(k) {
    if (locked) return;
    if (k === '←') { setPin((p) => p.slice(0, -1)); return; }
    const next = pin + k;
    setPin(next);
    if (next.length === 4) {
      let ok = false;
      try { ok = await verifyAdminPin(next); } catch { ok = false; }
      if (ok) { saveSession(next); onUnlock(next); }
      else {
        const f = fails + 1; setFails(f); setPin('');
        if (f >= 5) {
          setLocked(true); setError('5회 오류 — 10분 잠금');
          lockRef.current = setTimeout(() => { setLocked(false); setFails(0); setError(''); }, 600000);
        } else { setError(`PIN이 올바르지 않습니다 (${f}/5)`); }
      }
    }
  }

  const keys = ['1','2','3','4','5','6','7','8','9','','0','←'];
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(160deg, var(--lav-50), var(--sky-100))' }}>
      <div style={{ background: '#fff', borderRadius: 28, padding: '36px 40px', boxShadow: '0 20px 60px -20px rgba(44,30,92,.3)', textAlign: 'center', width: 320 }}>
        <div style={{ fontFamily: F.bold, fontWeight: 600, fontSize: 26, color: '#2C1E5C', marginBottom: 4 }}>🔐 Admin</div>
        <div style={{ fontFamily: F.sans, fontWeight: 400, fontSize: 14, color: '#7c6fae', marginBottom: 24 }}>관리자 PIN을 입력하세요</div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 24 }}>
          {[0,1,2,3].map((i) => (
            <div key={i} style={{ width: 16, height: 16, borderRadius: '50%', background: pin.length > i ? 'var(--deep)' : '#E9DEFA', transition: 'background .15s' }} />
          ))}
        </div>
        {error && <div style={{ fontSize: 13, color: '#E2557F', marginBottom: 12, fontFamily: F.sans, fontWeight: 400 }}>{error}</div>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {keys.map((k, i) => (
            <button key={i} onClick={() => k && press(k)} disabled={!k || locked} style={{
              height: 56, borderRadius: 14, border: '2px solid #E9DEFA',
              background: k ? '#F4EFFD' : 'transparent', cursor: k ? 'pointer' : 'default',
              fontFamily: F.bold, fontWeight: 600, fontSize: 20, color: '#2C1E5C',
            }}
            onMouseDown={(e) => e.currentTarget.style.transform = 'scale(.95)'}
            onMouseUp={(e) => e.currentTarget.style.transform = ''}
            >{k}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── GradeEditor ────────────────────────────────────────────────── */
function GradeEditor({ grade, gradeIndex, onChange, onDelete, onMoveUp, onMoveDown, isFirst, isLast }) {
  const [open, setOpen] = useState(false);
  const totalStock = grade.designs.reduce((s, d) => s + d.stock, 0);
  const totalInit  = grade.designs.reduce((s, d) => s + d.initialStock, 0);

  function updateField(field, val) {
    onChange({ ...grade, [field]: val });
  }
  function updateDesign(di, field, val) {
    const designs = grade.designs.map((d, i) => i !== di ? d : { ...d, [field]: val });
    onChange({ ...grade, designs });
  }
  function addDesign() {
    const designs = [...grade.designs, { id: uid(), label: '새 디자인', stock: 10, initialStock: 10 }];
    onChange({ ...grade, designs });
  }
  function removeDesign(di) {
    if (grade.designs.length <= 1) { alert('디자인은 최소 1개 이상 필요합니다.'); return; }
    onChange({ ...grade, designs: grade.designs.filter((_, i) => i !== di) });
  }
  function syncInitStock(di) {
    // initialStock을 현재 stock으로 맞춤 (재입고)
    updateDesign(di, 'initialStock', grade.designs[di].stock);
  }
  function setAllStock(val) {
    const designs = grade.designs.map((d) => ({ ...d, stock: val, initialStock: val }));
    onChange({ ...grade, designs });
  }

  const colorOpt = TINT_OPTIONS.find((o) => o.tint === grade.tint) || TINT_OPTIONS[0];

  return (
    <div style={{
      border: `2.5px solid ${grade.deep}`, borderRadius: 18,
      marginBottom: 12, overflow: 'hidden',
      boxShadow: '0 2px 10px -4px rgba(44,30,92,.12)',
    }}>
      {/* Grade header row */}
      <div
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
          background: open ? grade.tint + '55' : grade.tint + '22',
          cursor: 'pointer', userSelect: 'none',
        }}
      >
        {/* grade badge */}
        <div style={{
          width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
          background: grade.deep, color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: F.bold, fontWeight: 600, fontSize: 13,
        }}>{gradeIndex + 1}등</div>

        {/* name */}
        <span style={{ fontFamily: F.bold, fontWeight: 600, fontSize: 16, color: grade.deep, flex: 1 }}>
          {grade.name || '(이름 없음)'}
        </span>

        {/* stock summary + bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 2, minWidth: 0 }}>
          <ProgressBar value={totalStock} max={totalInit} color={grade.deep} />
        </div>

        {/* reorder + delete */}
        <div style={{ display: 'flex', gap: 2 }} onClick={(e) => e.stopPropagation()}>
          <IconBtn onClick={onMoveUp} title="위로" color={isFirst ? '#ccc' : grade.deep}>▲</IconBtn>
          <IconBtn onClick={onMoveDown} title="아래로" color={isLast ? '#ccc' : grade.deep}>▼</IconBtn>
          <IconBtn onClick={onDelete} title="등급 삭제" color="#E2557F">✕</IconBtn>
        </div>

        <span style={{ fontSize: 18, color: grade.deep, marginLeft: 4 }}>{open ? '▴' : '▾'}</span>
      </div>

      {/* Expanded editor */}
      {open && (
        <div style={{ padding: '16px 18px', background: '#fff' }}>
          {/* Row 1: name / weight / rewardCount / color */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 16, alignItems: 'flex-end' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={lbl}>상품명</label>
              <TextInput value={grade.name} onChange={(v) => updateField('name', v)} placeholder="예: 아크릴 액자" style={{ width: 140 }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={lbl}>확률 가중치</label>
              <NumInput value={grade.weight} onChange={(v) => updateField('weight', v)} min={1} max={999} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={lbl}>1회 증정 수</label>
              <NumInput value={grade.rewardCount} onChange={(v) => updateField('rewardCount', v)} min={1} max={10} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={lbl}>랜덤 증정</label>
              <select value={grade.randomGift ? '1' : '0'} onChange={(e) => updateField('randomGift', e.target.value === '1')}
                style={{ border: '1.5px solid #C3A9ED', borderRadius: 10, padding: '7px 10px', fontFamily: F.sans, fontWeight: 400, fontSize: 14, color: '#1a1340', cursor: 'pointer' }}>
                <option value="0">고정 (디자인별 차감)</option>
                <option value="1">랜덤 (임의 N개)</option>
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={lbl}>색상</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {TINT_OPTIONS.map((o) => (
                  <div key={o.tint} onClick={() => { updateField('tint', o.tint); updateField('deep', o.deep); }}
                    title={o.label}
                    style={{
                      width: 26, height: 26, borderRadius: '50%', cursor: 'pointer',
                      background: `linear-gradient(135deg, ${o.tint}, ${o.deep})`,
                      border: grade.tint === o.tint ? '3px solid var(--deep)' : '3px solid transparent',
                      boxShadow: grade.tint === o.tint ? '0 0 0 2px #fff inset' : 'none',
                    }} />
                ))}
              </div>
            </div>
          </div>

          {/* Row 2: designs */}
          <div style={{ background: '#F8F5FF', borderRadius: 14, padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontFamily: F.bold, fontWeight: 600, fontSize: 14, color: grade.deep }}>디자인 목록 ({grade.designs.length}종)</span>
              <div style={{ display: 'flex', gap: 8 }}>
                {/* 전체 수량 일괄 설정 */}
                <QuickSetAll onSet={setAllStock} color={grade.deep} />
                <button onClick={addDesign} style={{
                  padding: '5px 14px', borderRadius: 10,
                  border: `2px solid ${grade.deep}`, background: grade.tint,
                  color: grade.deep, fontFamily: F.bold, fontWeight: 600, fontSize: 13, cursor: 'pointer',
                }}>+ 디자인 추가</button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {grade.designs.map((d, di) => (
                <div key={d.id} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  background: '#fff', borderRadius: 10, padding: '8px 12px',
                  border: '1.5px solid var(--lav-200)',
                }}>
                  {/* Design label */}
                  <TextInput value={d.label} onChange={(v) => updateDesign(di, 'label', v)}
                    placeholder="디자인 이름" style={{ flex: 1, minWidth: 80 }} />

                  {/* Stock */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontFamily: F.sans, fontWeight: 400, fontSize: 12, color: '#7c6fae', whiteSpace: 'nowrap' }}>재고</span>
                    <NumInput value={d.stock} onChange={(v) => {
                      updateDesign(di, 'stock', v);
                      // initialStock follows if increasing
                      if (v > d.initialStock) updateDesign(di, 'initialStock', v);
                    }} />
                  </div>

                  {/* initialStock */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontFamily: F.sans, fontWeight: 400, fontSize: 12, color: '#7c6fae', whiteSpace: 'nowrap' }}>초기</span>
                    <NumInput value={d.initialStock} onChange={(v) => updateDesign(di, 'initialStock', v)} style={{ background: '#F8F5FF' }} />
                  </div>

                  {/* Progress */}
                  <div style={{ flex: 1, minWidth: 60 }}>
                    <ProgressBar value={d.stock} max={d.initialStock} color={grade.deep} />
                  </div>

                  {/* Delete design */}
                  <IconBtn onClick={() => removeDesign(di)} title="삭제" color="#E2557F">🗑</IconBtn>
                </div>
              ))}
            </div>
          </div>

          {/* helper text */}
          <div style={{ marginTop: 10, fontFamily: F.sans, fontWeight: 400, fontSize: 12, color: '#7c6fae', lineHeight: 1.5 }}>
            💡 확률 가중치는 상대값입니다. 낮을수록 희귀 (예: 1등=3, 6등=100). 랜덤 증정 ON이면 디자인 구분 없이 N개 지급.
          </div>
        </div>
      )}
    </div>
  );
}

const lbl = { fontFamily: F.sans, fontSize: 12, color: '#7c6fae', fontWeight: 600, letterSpacing: '.3px' };

/* 전체 수량 일괄 설정 버튼 */
function QuickSetAll({ onSet, color }) {
  const [show, setShow] = useState(false);
  const [val, setVal] = useState(10);
  if (!show) return (
    <button onClick={() => setShow(true)} style={{
      padding: '5px 12px', borderRadius: 10, border: '2px solid #E9DEFA',
      background: '#fff', color: '#7c6fae', fontFamily: F.bold, fontWeight: 600, fontSize: 12, cursor: 'pointer',
    }}>일괄 설정</button>
  );
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      <NumInput value={val} onChange={setVal} style={{ width: 54 }} />
      <button onClick={() => { onSet(val); setShow(false); }} style={{
        padding: '5px 12px', borderRadius: 10, border: `2px solid ${color}`,
        background: color, color: '#fff', fontFamily: F.bold, fontWeight: 600, fontSize: 12, cursor: 'pointer',
      }}>적용</button>
      <button onClick={() => setShow(false)} style={{
        padding: '5px 10px', borderRadius: 10, border: '2px solid #E9DEFA',
        background: '#fff', color: '#7c6fae', fontFamily: F.bold, fontWeight: 600, fontSize: 12, cursor: 'pointer',
      }}>취소</button>
    </div>
  );
}

/* ─── Main AdminPage ─────────────────────────────────────────────── */
export default function AdminPage() {
  // Admin page needs scrolling — override kiosk's overflow:hidden on html/body/#root
  useEffect(() => {
    const root = document.getElementById('root');
    const targets = [document.documentElement, document.body, root];
    const prevStyles = targets.map(el => el ? el.style.cssText : '');
    targets.forEach(el => {
      if (!el) return;
      el.style.overflow = 'auto';
      el.style.height = 'auto';
      el.style.position = 'static';
    });
    return () => {
      targets.forEach((el, i) => {
        if (!el) return;
        el.style.cssText = prevStyles[i];
      });
    };
  }, []);

  const [adminPin, setAdminPin]     = useState(() => loadSession());
  const authed = !!adminPin;
  const [tab, setTab]               = useState('products');

  // ── 이벤트 관련 state ──
  const [events, setEvents]         = useState([]);
  const [currentEventId, setCurrentEventId] = useState(() => localStorage.getItem('lucky_event_id') || '');
  const [currentEvent, setCurrentEvent]     = useState(null);
  const [showNewEvent, setShowNewEvent]     = useState(false);
  const [newEventName, setNewEventName]     = useState('');
  const [evLoading, setEvLoading]   = useState(false);

  // ── 상품·재고 state ──
  const [grades, setGrades]         = useState(() => freshGrades());
  const [unsaved, setUnsaved]       = useState(false);

  // ── 로그·설정 state ──
  const [log, setLog]               = useState([]);
  const [shareText, setShareText]   = useState('');
  const [coinMethod, setCoinMethod] = useState('direct');
  const [autoCoins, setAutoCoins]   = useState(1);

  // ── Supabase 초기 로드 ──
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    listEvents().then(setEvents).catch(console.error);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !currentEventId) return;
    loadEventData(currentEventId);
  }, [currentEventId]);

  // grades 변경 시 unsaved 표시 — 단, 초기 마운트/데이터 로드로 인한 변경은 제외
  const firstGradesRun = useRef(true);
  const suppressUnsaved = useRef(false);
  useEffect(() => {
    if (firstGradesRun.current) { firstGradesRun.current = false; return; }
    if (suppressUnsaved.current) { suppressUnsaved.current = false; return; }
    setUnsaved(true);
  }, [grades]);

  async function loadEventData(eventId) {
    setEvLoading(true);
    try {
      const [stockGrades, logs, evList] = await Promise.all([
        loadStock(eventId),
        fetchDrawLog(eventId),
        listEvents(),
      ]);
      suppressUnsaved.current = true;
      setGrades(stockGrades.length > 0 ? stockGrades : freshGrades());
      setLog(logs);
      setEvents(evList);
      const ev = evList.find(e => e.id === eventId);
      if (ev) {
        setCurrentEvent(ev);
        setShareText(ev.share_text || '');
        setCoinMethod(ev.coin_method || 'direct');
        setAutoCoins(ev.auto_coins ?? 1);
        localStorage.setItem('lucky_event_id', eventId);
        localStorage.setItem('lucky_event_name', ev.name);
        localStorage.setItem(COIN_METHOD_KEY, ev.coin_method || 'direct');
        localStorage.setItem(AUTO_COINS_KEY, String(ev.auto_coins ?? 1));
      }
    } catch (e) { alert('데이터 로드 실패: ' + e.message); }
    finally { setEvLoading(false); setUnsaved(false); }
  }

  async function handleCreateEvent() {
    if (!newEventName.trim()) return;
    setEvLoading(true);
    try {
      const id = generateEventId();
      await createEvent({ id, name: newEventName.trim() }, adminPin);
      const fresh = freshGrades();
      await saveStock(id, fresh, adminPin);
      setNewEventName(''); setShowNewEvent(false);
      setCurrentEventId(id);
    } catch (e) { alert('이벤트 생성 실패: ' + e.message); }
    finally { setEvLoading(false); }
  }

  async function handleDeleteEvent(id) {
    if (!window.confirm('이 이벤트의 모든 데이터(재고·로그)가 삭제됩니다. 계속할까요?')) return;
    try {
      await deleteEvent(id, adminPin);
      const newList = events.filter(e => e.id !== id);
      setEvents(newList);
      if (currentEventId === id) {
        const next = newList[0]?.id || '';
        setCurrentEventId(next);
        if (!next) { setCurrentEvent(null); setGrades(freshGrades()); setLog([]); }
      }
    } catch (e) { alert('삭제 실패: ' + e.message); }
  }

  if (!authed) return <PinScreen onUnlock={(pin) => setAdminPin(pin)} />;

  const remaining = grades.reduce((s, g) => s + g.designs.reduce((a, d) => a + d.stock, 0), 0);
  const initTotal = grades.reduce((s, g) => s + g.designs.reduce((a, d) => a + d.initialStock, 0), 0);

  /* ── Save ── */
  async function saveProducts() {
    if (isSupabaseConfigured && currentEventId) {
      try { await saveStock(currentEventId, grades, adminPin); } catch (e) { alert('저장 실패: ' + e.message); return; }
    }
    try { localStorage.setItem(STOCK_KEY, JSON.stringify(grades)); } catch {}
    setUnsaved(false);
    const el = document.getElementById('save-toast');
    if (el) { el.style.opacity = '1'; setTimeout(() => { el.style.opacity = '0'; }, 1800); }
  }

  /* ── Grade CRUD ── */
  function updateGrade(gi, newGrade) { setGrades((prev) => prev.map((g, i) => i === gi ? newGrade : g)); }
  function deleteGrade(gi) {
    if (grades.length <= 1) { alert('등급은 최소 1개 이상 필요합니다.'); return; }
    if (!window.confirm(`${grades[gi].name} 등급을 삭제하시겠습니까?`)) return;
    setGrades((prev) => prev.filter((_, i) => i !== gi).map((g, i) => ({ ...g, grade: i + 1 })));
  }
  function addGrade() {
    setGrades((prev) => [...prev, {
      grade: prev.length + 1, name: '새 상품', short: 'NEW',
      weight: 10, rewardCount: 1, randomGift: false,
      tint: '#D7CDF0', deep: '#6B5BA8', icon: 'card',
      designs: [{ id: uid(), label: '디자인 A', stock: 10, initialStock: 10 }],
    }]);
  }
  function moveGrade(gi, dir) {
    const arr = [...grades], si = gi + dir;
    if (si < 0 || si >= arr.length) return;
    [arr[gi], arr[si]] = [arr[si], arr[gi]];
    setGrades(arr.map((g, i) => ({ ...g, grade: i + 1 })));
  }

  /* ── Reset ── */
  function resetStockOnly() {
    if (!window.confirm('재고만 초기화하시겠습니까?')) return;
    setGrades((prev) => prev.map((g) => ({ ...g, designs: g.designs.map((d) => ({ ...d, stock: d.initialStock })) })));
  }
  async function resetFull() {
    if (!window.confirm('이벤트의 모든 데이터를 초기화하시겠습니까?')) return;
    if (!window.confirm('정말로요? 되돌릴 수 없습니다.')) return;
    const fresh = freshGrades();
    setGrades(fresh);
    setLog([]);
    if (isSupabaseConfigured && currentEventId) {
      await saveStock(currentEventId, fresh, adminPin).catch(console.error);
    }
  }

  /* ── CSV export ── */
  function exportCSV() {
    const rows = [['시각','등급','등급명','디자인']];
    log.forEach((r) => rows.push([new Date(r.created_at).toLocaleString('ko-KR'), r.grade, r.grade_name, r.design]));
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob(['﻿'+csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement('a'), { href: url, download: `lucky-log-${currentEventId || 'export'}.csv` }).click();
    URL.revokeObjectURL(url);
  }

  /* ── Coin / Event config 저장 ── */
  async function saveCoinMethod(m) {
    setCoinMethod(m); localStorage.setItem(COIN_METHOD_KEY, m);
    if (isSupabaseConfigured && currentEventId) await updateEvent(currentEventId, { name: currentEvent?.name || '', shareText, coinMethod: m, autoCoins }, adminPin).catch(console.error);
  }
  async function saveAutoCoins(n) {
    setAutoCoins(n); localStorage.setItem(AUTO_COINS_KEY, String(n));
    if (isSupabaseConfigured && currentEventId) await updateEvent(currentEventId, { name: currentEvent?.name || '', shareText, coinMethod, autoCoins: n }, adminPin).catch(console.error);
  }
  async function saveEventSettings() {
    localStorage.setItem(SHARE_TEXT_KEY, shareText);
    if (isSupabaseConfigured && currentEventId) {
      await updateEvent(currentEventId, { name: currentEvent?.name || '', shareText, coinMethod, autoCoins }, adminPin).catch(console.error);
    }
    alert('저장되었습니다.');
  }

  const TABS = [
    { id: 'products', label: '🎁 상품 구성' },
    { id: 'stock',    label: '📦 재고 현황' },
    { id: 'coin',     label: '💰 코인 방식' },
    { id: 'log',      label: '📋 뽑기 로그' },
    { id: 'setting',  label: '⚙️ 설정' },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#F0EDF8',
      paddingBottom: 60,
      fontFamily: F.sans, fontWeight: 400,
      fontSize: 15,
      color: '#1a1340',
      lineHeight: 1.6,
    }}>
      {/* Header */}
      <div style={{
        background: '#2C1E5C', color: '#fff',
        padding: '14px 28px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 2px 12px rgba(44,30,92,.35)',
        position: 'sticky', top: 0, zIndex: 20,
      }}>
        <div>
          <div style={{ fontFamily: F.bold, fontWeight: 600, fontSize: 18, letterSpacing: '.5px' }}>🎀 Lucky Gacha 관리자</div>
          <div style={{ fontSize: 13, opacity: .75, marginTop: 2, fontFamily: F.sans, fontWeight: 400 }}>남은 굿즈 {remaining} / {initTotal}개</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {unsaved && tab === 'products' && (
            <button onClick={saveProducts} style={{
              padding: '8px 20px', borderRadius: 10,
              background: '#22c55e', color: '#fff',
              border: 'none', cursor: 'pointer', fontFamily: F.bold, fontWeight: 600, fontSize: 14,
            }}>💾 저장</button>
          )}
          <a href="/" style={{ padding: '8px 16px', borderRadius: 10, background: 'rgba(255,255,255,.15)', color: '#fff', textDecoration: 'none', fontFamily: F.bold, fontWeight: 600, fontSize: 14 }}>← 키오스크</a>
          <button onClick={() => { sessionStorage.removeItem(SESSION_KEY); setAdminPin(''); }} style={{ padding: '8px 16px', borderRadius: 10, background: 'rgba(255,255,255,.15)', color: '#fff', border: 'none', cursor: 'pointer', fontFamily: F.bold, fontWeight: 600, fontSize: 14 }}>로그아웃</button>
        </div>
      </div>

      {/* ── 이벤트 선택 배너 ── */}
      {isSupabaseConfigured && (
        <div style={{
          background: '#fff', borderBottom: '1px solid #E5DFF7',
          padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
        }}>
          <span style={{ fontFamily: F.bold, fontWeight: 600, fontSize: 14, color: '#6B5BA8', whiteSpace: 'nowrap' }}>🗂 이벤트</span>
          <select
            value={currentEventId}
            onChange={(e) => setCurrentEventId(e.target.value)}
            style={{
              padding: '6px 12px', borderRadius: 8, border: '1.5px solid #C4B5F4',
              fontFamily: F.sans, fontSize: 14, background: '#FAF8FF', color: '#2C1E5C',
              cursor: 'pointer', flex: 1, minWidth: 160, maxWidth: 320,
            }}
          >
            {events.length === 0 && <option value="">— 이벤트 없음 —</option>}
            {events.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          {currentEventId && (
            <button
              onClick={() => handleDeleteEvent(currentEventId)}
              style={{ padding: '5px 12px', borderRadius: 8, border: '1.5px solid #fca5a5', background: '#fff5f5', color: '#dc2626', fontFamily: F.sans, fontSize: 13, cursor: 'pointer' }}
            >🗑 삭제</button>
          )}
          <button
            onClick={() => setShowNewEvent(true)}
            style={{ padding: '6px 16px', borderRadius: 8, border: 'none', background: 'var(--deep)', color: '#fff', fontFamily: F.bold, fontWeight: 600, fontSize: 14, cursor: 'pointer', whiteSpace: 'nowrap' }}
          >+ 새 이벤트</button>
          {evLoading && <span style={{ fontSize: 13, color: '#9CA3AF', marginLeft: 4 }}>⏳ 로딩 중…</span>}
        </div>
      )}

      {/* 새 이벤트 모달 */}
      {showNewEvent && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ background: '#fff', borderRadius: 18, padding: '32px 36px', width: 360, boxShadow: '0 16px 48px rgba(44,30,92,.35)' }}>
            <div style={{ fontFamily: F.bold, fontWeight: 700, fontSize: 18, color: '#2C1E5C', marginBottom: 16 }}>✨ 새 이벤트 만들기</div>
            <input
              autoFocus
              placeholder="이벤트 이름 (예: 강아지 생일 카페 25.06)"
              value={newEventName}
              onChange={(e) => setNewEventName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateEvent()}
              style={{
                width: '100%', boxSizing: 'border-box',
                padding: '10px 14px', borderRadius: 10, border: '1.5px solid #C4B5F4',
                fontFamily: F.sans, fontSize: 15, outline: 'none',
              }}
            />
            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <button onClick={() => { setShowNewEvent(false); setNewEventName(''); }} style={{ padding: '8px 20px', borderRadius: 10, border: '1.5px solid #C4B5F4', background: '#fff', cursor: 'pointer', fontFamily: F.sans, fontSize: 14 }}>취소</button>
              <button onClick={handleCreateEvent} disabled={!newEventName.trim() || evLoading} style={{ padding: '8px 24px', borderRadius: 10, border: 'none', background: 'var(--deep)', color: '#fff', fontFamily: F.bold, fontWeight: 600, fontSize: 14, cursor: 'pointer', opacity: newEventName.trim() ? 1 : .5 }}>만들기</button>
            </div>
          </div>
        </div>
      )}

      {/* Save toast */}
      <div id="save-toast" style={{
        position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
        background: '#2C1E5C', color: '#fff', padding: '12px 28px', borderRadius: 999,
        fontFamily: F.bold, fontWeight: 600, fontSize: 15, zIndex: 100,
        opacity: 0, transition: 'opacity .3s', pointerEvents: 'none',
        boxShadow: '0 6px 24px rgba(44,30,92,.4)',
      }}>✅ 저장되었습니다</div>

      {/* Tab nav */}
      <div style={{ display: 'flex', gap: 8, padding: '16px 24px 0', overflowX: 'auto' }}>
        {TABS.map((t) => <Pill key={t.id} active={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</Pill>)}
      </div>

      <div style={{ maxWidth: 920, margin: '16px auto 0', padding: '0 20px' }}>

        {/* ── PRODUCTS TAB ── */}
        {tab === 'products' && (
          <>
            <Section
              title={`상품 구성 (${grades.length}개 등급)`}
              action={
                <button onClick={addGrade} style={{
                  padding: '7px 18px', borderRadius: 12,
                  background: 'var(--deep)', color: '#fff',
                  border: 'none', cursor: 'pointer', fontFamily: F.bold, fontWeight: 600, fontSize: 14,
                }}>+ 등급 추가</button>
              }
            >
              {grades.map((g, gi) => (
                <GradeEditor
                  key={g.grade + '-' + gi}
                  grade={g}
                  gradeIndex={gi}
                  onChange={(newG) => updateGrade(gi, newG)}
                  onDelete={() => deleteGrade(gi)}
                  onMoveUp={() => moveGrade(gi, -1)}
                  onMoveDown={() => moveGrade(gi, 1)}
                  isFirst={gi === 0}
                  isLast={gi === grades.length - 1}
                />
              ))}
            </Section>

            <div style={{ background: '#fff', borderRadius: 20, padding: '18px 22px', boxShadow: '0 4px 16px -8px rgba(44,30,92,.18)', marginBottom: 16 }}>
              <div style={{ fontFamily: F.bold, fontWeight: 600, fontSize: 16, color: '#2C1E5C', marginBottom: 12 }}>확률 미리보기</div>
              {(() => {
                const total = grades.reduce((s, g) => s + g.weight, 0);
                return grades.map((g, gi) => (
                  <div key={gi} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: g.deep, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.bold, fontWeight: 600, fontSize: 12, flexShrink: 0 }}>{gi+1}등</div>
                    <span style={{ fontFamily: F.sans, fontWeight: 400, fontSize: 14, color: '#1a1340', minWidth: 80 }}>{g.name}</span>
                    <div style={{ flex: 1, height: 8, background: '#E9DEFA', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ width: (g.weight/total*100)+'%', height: '100%', background: g.deep, borderRadius: 4 }} />
                    </div>
                    <span style={{ fontFamily: F.bold, fontWeight: 600, fontSize: 13, color: g.deep, minWidth: 44, textAlign: 'right' }}>{(g.weight/total*100).toFixed(1)}%</span>
                  </div>
                ));
              })()}
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button onClick={saveProducts} style={{
                padding: '12px 28px', borderRadius: 16, border: 'none', cursor: 'pointer',
                background: 'linear-gradient(160deg, #4ade80, #16a34a)', color: '#fff',
                fontFamily: F.bold, fontWeight: 600, fontSize: 16, boxShadow: '0 4px 0 #14532d',
              }}>💾 저장하기</button>
              <button className="gbtn" onClick={resetStockOnly} style={{ padding: '12px 22px', fontSize: 15, background: 'linear-gradient(160deg, var(--deep-3), var(--deep))', color: '#fff', boxShadow: '0 4px 0 rgba(44,30,92,.4)' }}>재고만 초기화</button>
              <button className="gbtn" onClick={resetFull} style={{ padding: '12px 22px', fontSize: 15, background: 'linear-gradient(160deg, #E2557F, #C23060)', color: '#fff', boxShadow: '0 4px 0 rgba(180,30,60,.4)' }}>전체 초기화</button>
            </div>
          </>
        )}

        {/* ── STOCK TAB ── */}
        {tab === 'stock' && (
          <Section title="재고 현황">
            {grades.map((g, gi) => (
              <div key={gi} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: g.deep, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.bold, fontWeight: 600, fontSize: 12, flexShrink: 0 }}>{gi+1}등</div>
                  <span style={{ fontFamily: F.bold, fontWeight: 600, fontSize: 15, color: g.deep }}>{g.name}</span>
                </div>
                <ProgressBar
                  value={g.designs.reduce((s,d)=>s+d.stock,0)}
                  max={g.designs.reduce((s,d)=>s+d.initialStock,0)}
                  color={g.deep}
                />
                {g.designs.length > 1 && (
                  <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {g.designs.map((d) => (
                      <div key={d.id} style={{ background: g.tint + '55', border: `1.5px solid ${g.tint}`, borderRadius: 10, padding: '4px 10px', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontFamily: F.sans, fontWeight: 400, fontSize: 12, color: g.deep }}>{d.label}</span>
                        <span style={{ fontFamily: F.bold, fontWeight: 600, fontSize: 12, color: d.stock === 0 ? '#E2557F' : g.deep }}>{d.stock}</span>
                        {d.stock === 0 && <span style={{ fontSize: 10, color: '#E2557F', fontFamily: F.bold, fontWeight: 600 }}>SOLD</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div style={{ marginTop: 8 }}>
              <button className="gbtn" onClick={resetStockOnly} style={{ padding: '10px 22px', fontSize: 15, background: 'linear-gradient(160deg, var(--deep-3), var(--deep))', color: '#fff', boxShadow: '0 4px 0 rgba(44,30,92,.4)' }}>재고 초기화 (상품 유지)</button>
            </div>
          </Section>
        )}

        {/* ── COIN TAB ── */}
        {tab === 'coin' && (
          <Section title="코인 지급 방식">
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
              {[
                { id: 'direct', label: '직접 충전',  desc: '관리자가 AdminModal에서 직접 지급' },
                { id: 'auto',   label: '자동 지급',  desc: '페이지 로드 시 N코인 자동 지급' },
                { id: 'qr',     label: 'QR 코드',    desc: '1회용 QR → 결제 확인 후 지급 (준비중)' },
                { id: 'receipt',label: '영수증 번호', desc: '사전 등록 번호 입력 시 지급 (준비중)' },
              ].map((m) => (
                <div key={m.id} onClick={() => saveCoinMethod(m.id)} style={{
                  flex: '1 1 180px', padding: '14px 18px', borderRadius: 16, cursor: 'pointer',
                  border: `2.5px solid ${coinMethod === m.id ? 'var(--deep)' : '#E9DEFA'}`,
                  background: coinMethod === m.id ? 'var(--lav-100)' : '#fff', transition: 'all .15s',
                }}>
                  <div style={{ fontFamily: F.bold, fontWeight: 600, fontSize: 15, color: '#2C1E5C', marginBottom: 4 }}>{m.label}</div>
                  <div style={{ fontFamily: F.sans, fontWeight: 400, fontSize: 13, color: '#7c6fae' }}>{m.desc}</div>
                </div>
              ))}
            </div>
            {coinMethod === 'auto' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#F4EFFD', borderRadius: 14, padding: '14px 18px' }}>
                <span style={{ fontFamily: F.sans, fontWeight: 400, fontSize: 14, color: '#2C1E5C' }}>로드 시 지급 코인</span>
                <NumInput value={autoCoins} onChange={saveAutoCoins} min={1} max={99} />
                <span style={{ fontFamily: F.sans, fontWeight: 400, fontSize: 13, color: '#7c6fae' }}>코인</span>
              </div>
            )}
            {(coinMethod === 'qr' || coinMethod === 'receipt') && (
              <div style={{ background: '#FFF3CD', border: '2px solid #FBE7B2', borderRadius: 14, padding: '14px 18px', fontFamily: F.sans, fontWeight: 400, fontSize: 14, color: '#856404' }}>
                ⚠️ 이 방식은 준비 중입니다. Supabase 연동 후 활성화됩니다.
              </div>
            )}
          </Section>
        )}

        {/* ── LOG TAB ── */}
        {tab === 'log' && (
          <Section title={`뽑기 로그 (${log.length}건)`}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
              <button className="gbtn" onClick={exportCSV} style={{ padding: '8px 20px', fontSize: 14, background: 'linear-gradient(160deg,var(--deep-3),var(--deep))', color: '#fff', boxShadow: '0 3px 0 rgba(44,30,92,.4)' }}>📥 CSV 내보내기</button>
            </div>
            {log.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#7c6fae', fontFamily: F.sans, fontWeight: 400, padding: '20px 0' }}>아직 뽑기 기록이 없습니다.</div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: F.sans, fontWeight: 400, fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: '#F4EFFD' }}>
                      {['시각','등급','등급명','디자인'].map((h) => (
                        <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: '#2C1E5C', fontFamily: F.bold, fontWeight: 'normal', borderBottom: '2px solid #E9DEFA' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {log.map((r, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #F4EFFD' }}>
                        <td style={{ padding: '7px 12px', color: '#7c6fae' }}>
                          {r.created_at ? new Date(r.created_at).toLocaleString('ko-KR') : r.ts || '—'}
                        </td>
                        <td style={{ padding: '7px 12px', fontFamily: F.bold, fontWeight: 600, color: '#2C1E5C' }}>{r.grade}등</td>
                        <td style={{ padding: '7px 12px' }}>{r.grade_name || r.gradeName}</td>
                        <td style={{ padding: '7px 12px', color: '#7c6fae' }}>{r.design}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>
        )}

        {/* ── SETTINGS TAB ── */}
        {tab === 'setting' && (
          <>
            <Section title="이벤트 이름">
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <TextInput value={eventName} onChange={(v) => setEventName(v.slice(0,24))} placeholder="예: 홍길동 생일카페 2026" style={{ flex: 1, minWidth: 200 }} />
                <button className="gbtn" onClick={() => { localStorage.setItem(EVENT_KEY, eventName); alert('저장되었습니다.'); }} style={{ padding: '10px 22px', fontSize: 15, background: 'linear-gradient(160deg,var(--deep-3),var(--deep))', color: '#fff', boxShadow: '0 4px 0 rgba(44,30,92,.4)' }}>저장</button>
                <button onClick={() => setEventName('')} style={{ padding: '10px 18px', borderRadius: 16, border: '2px solid #E9DEFA', background: '#fff', fontFamily: F.sans, fontWeight: 400, fontSize: 14, color: '#7c6fae', cursor: 'pointer' }}>비우기</button>
              </div>
              {eventName && <div style={{ marginTop: 10, fontFamily: F.sans, fontWeight: 400, fontSize: 15, color: 'var(--deep-2)' }}>미리보기: {eventName}</div>}
            </Section>
            <Section title="공유 문구 템플릿">
              <textarea value={shareText} onChange={(e) => setShareText(e.target.value)}
                placeholder={`예: ${eventName || 'LUCKY GACHA'}에서 당첨! 🎉 #생일카페 #럭키드로우`} rows={3}
                style={{ width: '100%', border: '1.5px solid #C3A9ED', borderRadius: 12, padding: '10px 14px', fontFamily: F.sans, fontWeight: 400, fontSize: 14, color: '#1a1340', resize: 'vertical' }}
              />
              <button className="gbtn" onClick={() => { localStorage.setItem(SHARE_TEXT_KEY, shareText); alert('저장되었습니다.'); }}
                style={{ marginTop: 10, padding: '10px 22px', fontSize: 15, background: 'linear-gradient(160deg,var(--deep-3),var(--deep))', color: '#fff', boxShadow: '0 4px 0 rgba(44,30,92,.4)' }}>저장</button>
            </Section>
          </>
        )}
      </div>
    </div>
  );
}
