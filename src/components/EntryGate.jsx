import { useState } from 'react';
import confetti from 'canvas-confetti';
import { BgDeco, Logo, LockGlyph, Keypad, PinDots } from './atoms';
import { Sound } from '../lib/sound';
import { verifyAdminPin } from '../lib/supabase';

export function EntryGate({ onUnlock, muted }) {
  const [entry, setEntry] = useState('');
  const [error, setError] = useState(false);

  async function pushKey(k) {
    if (error) return;
    const next = (entry + k).slice(0, 4);
    setEntry(next);
    if (next.length === 4) {
      let ok = false;
      try { ok = await verifyAdminPin(next); } catch { ok = false; }
      if (ok) {
        Sound.pop(muted);
        confetti({ particleCount: 50, spread: 65, startVelocity: 30, origin: { y: 0.55 }, colors: ['#B79BEE', '#8FB8F2', '#F6C9E6', '#BEE6D8', '#FBE7B2'] });
        setTimeout(onUnlock, 220);
      } else {
        Sound.blip(muted);
        setError(true);
        setTimeout(() => { setError(false); setEntry(''); }, 600);
      }
    }
  }
  function del() { if (!error) setEntry((e) => e.slice(0, -1)); }

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 80,
      background: 'linear-gradient(165deg, rgba(244,239,253,.92), rgba(226,238,252,.92))',
      backdropFilter: 'blur(10px)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      animation: 'popOverlay .3s ease both', padding: 30, textAlign: 'center',
    }}>
      <BgDeco seed={9} />
      <div style={{ position: 'relative', marginBottom: 18 }}><Logo scale={0.72} /></div>
      <div style={{
        position: 'relative', width: 'min(92%, 380px)',
        background: 'linear-gradient(165deg,#fff,var(--lav-50))',
        borderRadius: 30, border: '3px solid var(--deep)',
        boxShadow: '0 30px 60px -20px rgba(44,30,92,.6)',
        padding: '26px 28px 28px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
          <div className={error ? 'shaking' : ''} style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--lav-100)', border: '2.5px solid var(--deep)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <LockGlyph size={32} />
          </div>
        </div>
        <div className="grad-text" style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>관리자 전용</div>
        <p style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)', fontSize: 14, margin: '4px 0 12px' }}>
          매장 스태프 PIN 4자리를 입력하면 시작됩니다
        </p>
        <PinDots len={entry.length} error={error} />
        <div style={{ height: 18, fontFamily: 'var(--font-hand)', fontSize: 15, color: '#E2557F' }}>
          {error ? 'PIN이 올바르지 않아요!' : ''}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 6 }}>
          <Keypad onKey={pushKey} onDelete={del} />
        </div>
      </div>
    </div>
  );
}

export function LockButton({ onClick }) {
  return (
    <button onClick={onClick} aria-label="화면 잠금" style={{
      position: 'absolute', top: 18, left: 18, zIndex: 30,
      display: 'flex', alignItems: 'center', gap: 7,
      padding: '8px 14px 8px 11px', borderRadius: 999,
      background: 'rgba(255,255,255,.7)', backdropFilter: 'blur(6px)',
      border: '2px solid var(--deep)', boxShadow: '0 4px 0 rgba(44,30,92,.18)',
      cursor: 'pointer', fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--deep)',
    }}>
      <LockGlyph size={18} />잠금
    </button>
  );
}
