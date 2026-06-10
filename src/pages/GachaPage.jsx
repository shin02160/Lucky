import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { BgDeco, Logo } from '../components/atoms';
import { Cabinet, ControlDeck, ActionButtons } from '../components/Machine';
import { TopBar, OrientToggle } from '../components/TopBar';
import { EntryGate, LockButton } from '../components/EntryGate';
import { AdminModal } from '../components/AdminModal';
import { ResultPopup } from '../components/ResultPopup';
import { freshGrades, drawMany, totalStock, INITIAL_TOTAL, CAP_PALETTES } from '../lib/products';
import { Sound } from '../lib/sound';
import { isSupabaseConfigured, loadStock, drawGacha } from '../lib/supabase';

function SoldOut({ onReset }) {
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'rgba(44,30,92,.4)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', border: '3px solid var(--deep)', borderRadius: 28, padding: '32px 40px', textAlign: 'center', boxShadow: '0 24px 50px -18px rgba(44,30,92,.5)' }}>
        <div className="grad-text" style={{ fontFamily: 'var(--font-display)', fontSize: 32 }}>SOLD OUT</div>
        <p style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)', margin: '8px 0 18px' }}>모든 굿즈가 소진되었어요! 다음 기회에 또 만나요 💜</p>
        <button className="gbtn" onClick={onReset} style={{ fontSize: 18, padding: '12px 28px', color: '#fff', background: 'linear-gradient(160deg,var(--deep-3),var(--deep))', boxShadow: '0 4px 0 rgba(44,30,92,.4)' }}>다시 채우기</button>
      </div>
    </div>
  );
}

export default function GachaPage() {
  const [grades, setGrades] = useState(() => freshGrades());
  const [coins, setCoins] = useState(0);
  const [phase, setPhase] = useState('idle');
  const [results, setResults] = useState(null);
  const [drawCount, setDrawCount] = useState(1);
  const [dropTint, setDropTint] = useState('#C3A9ED');
  const [spinning, setSpinning] = useState(false);
  const [charging, setCharging] = useState(false);
  const [muted, setMuted] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [unlocked, setUnlocked] = useState(() => {
    try { return sessionStorage.getItem('lucky_unlocked') === '1'; } catch { return false; }
  });
  const [eventName, setEventName] = useState(() => {
    try { return localStorage.getItem('lucky_event_name') || ''; } catch { return ''; }
  });
  const [stockLoading, setStockLoading] = useState(false);
  const eventIdRef = useRef(null);

  const timers = useRef([]);
  const doDrawRef = useRef(null);
  const navigate = useNavigate();

  // Hidden admin button: long-press 3s on bottom-left corner
  const adminPressTimer = useRef(null);
  const [adminHoldPct, setAdminHoldPct] = useState(0);
  const adminRafRef = useRef(null);

  const startAdminHold = useCallback(() => {
    const start = Date.now();
    const HOLD_MS = 3000;
    const tick = () => {
      const pct = Math.min(100, ((Date.now() - start) / HOLD_MS) * 100);
      setAdminHoldPct(pct);
      if (pct < 100) {
        adminRafRef.current = requestAnimationFrame(tick);
      } else {
        navigate('/admin');
      }
    };
    adminRafRef.current = requestAnimationFrame(tick);
  }, [navigate]);

  const cancelAdminHold = useCallback(() => {
    if (adminRafRef.current) cancelAnimationFrame(adminRafRef.current);
    setAdminHoldPct(0);
  }, []);

  // Supabase: load stock for current event on mount
  useEffect(() => {
    const evId = localStorage.getItem('lucky_event_id') || '';
    eventIdRef.current = evId;
    if (!isSupabaseConfigured || !evId) return;
    setStockLoading(true);
    loadStock(evId).then((g) => {
      if (g.length > 0) setGrades(g);
    }).catch(console.error).finally(() => setStockLoading(false));
  }, []);

  // Auto-coin: grant coins on mount if method is 'auto'
  useEffect(() => {
    try {
      if (localStorage.getItem('lucky_coin_method') === 'auto') {
        const n = parseInt(localStorage.getItem('lucky_auto_coins') || '1', 10);
        if (n > 0) setCoins((c) => c + n);
      }
    } catch {}
  }, []);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const wait = (fn, ms) => { const id = setTimeout(fn, ms); timers.current.push(id); return id; };

  const remaining = useMemo(() => totalStock(grades), [grades]);
  const palette = CAP_PALETTES.dreamy;

  function unlock() {
    setUnlocked(true);
    try { sessionStorage.setItem('lucky_unlocked', '1'); } catch {}
  }
  function lock() {
    setUnlocked(false);
    try { sessionStorage.removeItem('lucky_unlocked'); } catch {}
  }
  function saveEventName(v) {
    setEventName(v);
    try { v ? localStorage.setItem('lucky_event_name', v) : localStorage.removeItem('lucky_event_name'); } catch {}
  }

  async function doDraw(n) {
    if (phase !== 'idle' || results) return;
    if (coins < n || remaining <= 0) return;
    setCoins((c) => c - n);
    setSpinning(true);
    setPhase('shaking');
    Sound.tick(muted);
    setDrawCount(n);

    const evId = eventIdRef.current;
    const useServer = isSupabaseConfigured && evId;
    let drawn;
    const next = grades.map((g) => ({ ...g, designs: g.designs.map((d) => ({ ...d })) }));
    try {
      if (useServer) {
        // 서버 권위 추첨 (가중치·재고차감·로그를 서버가 원자적으로 처리)
        drawn = await drawGacha(evId, n);
        // 로컬 재고 표시 동기화: 반환된 디자인 id 기준 차감
        drawn.forEach((r) => r.designs.forEach((rd) => {
          for (const g of next) {
            const d = g.designs.find((x) => x.id === rd.id);
            if (d && d.stock > 0) { d.stock -= 1; break; }
          }
        }));
      } else {
        // 데모/오프라인: 로컬 추첨
        drawn = drawMany(next, n);
      }
    } catch (e) {
      console.error('Draw failed:', e);
      setCoins((c) => c + n);   // 실패 시 코인 환불
      setSpinning(false);
      setPhase('idle');
      return;
    }

    if (!drawn || drawn.length === 0) {  // 품절 등으로 결과 없음
      setCoins((c) => c + n);
      setSpinning(false);
      setPhase('idle');
      return;
    }

    wait(() => setSpinning(false), 700);
    wait(() => {
      const best = drawn.reduce((a, b) => (b.grade < a.grade ? b : a), drawn[0]);
      setDropTint(best.tint);
      setPhase('dropping');
      Sound.blip(muted);
    }, 1100);
    wait(() => {
      setGrades(next);
      setResults(drawn);
      setPhase('result');
      // 서버 경로는 서버가 로그 기록. 데모/오프라인만 localStorage 로그.
      if (!useServer) {
        try {
          const LOG_KEY = 'lucky_draw_log';
          const existing = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
          const ts = new Date().toLocaleString('ko-KR');
          drawn.forEach((r) => {
            existing.push({ ts, grade: r.grade, gradeName: r.gradeName, design: r.designs.map((d) => d.label).join(', ') });
          });
          if (existing.length > 2000) existing.splice(0, existing.length - 2000);
          localStorage.setItem(LOG_KEY, JSON.stringify(existing));
        } catch {}
      }
    }, 1800);
  }

  doDrawRef.current = doDraw;

  function closeResult() { setResults(null); setPhase('idle'); }
  function againFromPopup() {
    const n = drawCount;
    setResults(null);
    setPhase('idle');
    wait(() => doDrawRef.current(n), 60);
  }

  function resetMachine() {
    timers.current.forEach(clearTimeout);
    setGrades(freshGrades());
    setResults(null);
    setSpinning(false);
    setPhase('idle');
  }

  async function handleShare(cardArea) {
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(cardArea, { backgroundColor: null, scale: 2 });
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
      const file = new File([blob], '결과저장.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        const shareText = localStorage.getItem('lucky_share_text') || `${eventName || 'LUCKY GACHA'}에서 당첨! 🎉 #생일카페 #럭키드로우`;
        await navigator.share({ text: shareText, files: [file] });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = '결과저장.png'; a.click();
        URL.revokeObjectURL(url);
      }
    } catch (e) {
      console.error('Share failed:', e);
    }
  }

  const canAgain = coins >= drawCount && remaining > 0;
  const port = portrait;
  const cabinetW = port ? Math.min(520, window.innerWidth - 60) : Math.min(440, window.innerWidth - 40);
  const vh = window.innerHeight;
  const globeSize = port
    ? Math.min(320, vh * 0.24)
    : Math.min(190, vh * 0.23);

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'linear-gradient(160deg, var(--lav-50) 0%, var(--sky-100) 100%)',
    }}>
      <BgDeco />
      <TopBar remaining={remaining} total={INITIAL_TOTAL} />
      <OrientToggle portrait={portrait} onToggle={() => setPortrait((p) => !p)} />
      {unlocked && <LockButton onClick={lock} />}

      {/* Hidden admin entry — long-press 3s bottom-left corner */}
      <div
        onMouseDown={startAdminHold}
        onMouseUp={cancelAdminHold}
        onMouseLeave={cancelAdminHold}
        onTouchStart={(e) => { e.preventDefault(); startAdminHold(); }}
        onTouchEnd={cancelAdminHold}
        onTouchCancel={cancelAdminHold}
        style={{
          position: 'absolute', bottom: 0, left: 0, zIndex: 50,
          width: 60, height: 60, cursor: 'default',
          display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-start',
          padding: 10,
        }}
      >
        {adminHoldPct > 0 && (
          <svg width={32} height={32} viewBox="0 0 32 32" style={{ opacity: .55 }}>
            <circle cx="16" cy="16" r="13" fill="none" stroke="var(--lav-200)" strokeWidth="3" />
            <circle cx="16" cy="16" r="13" fill="none"
              stroke="var(--deep)" strokeWidth="3"
              strokeDasharray={`${2 * Math.PI * 13}`}
              strokeDashoffset={`${2 * Math.PI * 13 * (1 - adminHoldPct / 100)}`}
              strokeLinecap="round"
              transform="rotate(-90 16 16)"
              style={{ transition: 'none' }}
            />
          </svg>
        )}
      </div>

      {/* Mute button */}
      <button onClick={() => setMuted((m) => !m)} style={{
        position: 'absolute', bottom: 18, right: 18, zIndex: 30,
        padding: '8px 14px', borderRadius: 999, cursor: 'pointer',
        background: 'rgba(255,255,255,.7)', backdropFilter: 'blur(6px)',
        border: '2px solid var(--deep)', boxShadow: '0 4px 0 rgba(44,30,92,.18)',
        fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--deep)',
      }}>{muted ? '🔇' : '🔊'}</button>

      {/* ClassicLayout */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: port ? 18 : 8,
        padding: port ? '88px 30px 36px' : '68px 24px 12px',
        overflowY: 'auto',
      }}>
        <Logo scale={port ? 0.76 : 0.52} eventName={eventName} />
        <Cabinet w={cabinetW} shaking={phase === 'shaking'} style={{ padding: port ? 18 : 13 }}>
          <ControlDeck
            coins={coins}
            onCoinSlot={() => setCharging(true)}
            phase={phase}
            spinning={spinning}
            onDraw1={() => doDraw(1)}
            dropTint={dropTint}
            globeSize={globeSize}
            palette={palette}
            density={26}
            compact={!port}
          />
        </Cabinet>
        <div style={{ width: cabinetW }}>
          <ActionButtons
            onDraw1={() => doDraw(1)}
            onDraw5={() => doDraw(5)}
            busy={phase !== 'idle'}
            coins={coins}
            compact={!port}
          />
        </div>
      </div>

      {remaining <= 0 && phase === 'idle' && !results && <SoldOut onReset={resetMachine} />}

      {results && (
        <ResultPopup
          results={results}
          onClose={closeResult}
          onAgain={againFromPopup}
          canAgain={canAgain}
          muted={muted}
          eventName={eventName}
          onShare={handleShare}
        />
      )}

      {charging && (
        <AdminModal
          currentCoins={coins}
          eventName={eventName}
          muted={muted}
          onAdd={(n) => setCoins((c) => c + n)}
          onSetEvent={saveEventName}
          onClose={() => setCharging(false)}
        />
      )}

      {!unlocked && <EntryGate onUnlock={unlock} muted={muted} />}
    </div>
  );
}
