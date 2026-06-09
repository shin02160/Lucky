import { Heart, Star, Sparkle, Globe, CoinIcon, CoinDisplay } from './atoms';

/* ---------- Lever ---------- */
export function Lever({ onPull, spinning, disabled, compact = false }) {
  const sz = compact ? 88 : 106;
  const inner = compact ? 48 : 58;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: compact ? 8 : 12 }}>
      <button
        onClick={() => { if (!disabled && !spinning) onPull(); }}
        disabled={disabled}
        aria-label="레버 돌리기"
        style={{
          width: sz, height: sz, borderRadius: '50%', padding: 0,
          cursor: disabled ? 'not-allowed' : 'pointer', position: 'relative',
          border: '6px solid #fff',
          background: `radial-gradient(38% 34% at 34% 28%, rgba(255,255,255,.55), transparent 58%), conic-gradient(from 0deg, var(--deep), var(--deep-soft), var(--deep), var(--deep-3), var(--deep))`,
          boxShadow: '0 9px 0 rgba(44,30,92,.45), 0 16px 26px -8px rgba(44,30,92,.5), inset 0 0 0 3px rgba(255,255,255,.22)',
          opacity: disabled ? 0.55 : 1,
          transition: 'transform .12s ease',
        }}>
        <div style={{ position: 'absolute', inset: 8, borderRadius: '50%', border: '3px dashed rgba(255,255,255,.5)' }} />
        <div className={spinning ? 'lever-spin' : ''} style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            width: inner, height: inner, borderRadius: '50%',
            background: 'radial-gradient(circle at 38% 30%, #fff, #F6C9E6 72%, #E79BD0)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'inset 0 -3px 6px rgba(200,90,160,.4), 0 2px 4px rgba(44,30,92,.3)',
          }}>
            <Heart size={compact ? 24 : 30} color="#E2557F" stroke="#fff" />
          </div>
        </div>
        {!disabled && !spinning && (
          <svg width={sz} height={sz} viewBox="0 0 122 122"
            style={{ position: 'absolute', inset: -6, animation: 'wobble 1.6s ease-in-out infinite', transformOrigin: 'center' }}>
            <path d="M61 12 a49 49 0 0 1 42 24" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="4" strokeLinecap="round" />
            <path d="M99 32l5 5-7 2z" fill="rgba(255,255,255,.7)" />
          </svg>
        )}
      </button>
      <div style={{ fontFamily: 'var(--font-hand)', fontSize: compact ? 16 : 20, color: 'var(--deep-2)', display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}>
        <Sparkle size={12} color="var(--lav-300)" />레버를 돌려주세요!<Sparkle size={12} color="var(--lav-300)" />
      </div>
    </div>
  );
}

/* ---------- Tray ---------- */
export function Tray({ dropped, tint, compact = false }) {
  const h = compact ? 50 : 62;
  const w = compact ? 190 : 230;
  return (
    <div style={{
      position: 'relative', width: w, height: h, margin: '0 auto',
      borderRadius: '14px 14px 20px 20px',
      background: 'linear-gradient(180deg, rgba(44,30,92,.12), rgba(44,30,92,.22))',
      border: '3px solid var(--deep)', borderTop: 'none',
      boxShadow: 'inset 0 6px 14px rgba(44,30,92,.3)',
      overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: 5, left: '50%', transform: 'translateX(-50%)', width: 100, height: 11, borderRadius: 7, background: 'rgba(44,30,92,.5)' }} />
      {dropped && (
        <div className="drop-in" style={{
          position: 'absolute', bottom: 6, left: '50%', marginLeft: compact ? -22 : -28,
          width: compact ? 44 : 56, height: compact ? 44 : 56, borderRadius: '50%',
          background: `radial-gradient(38% 32% at 32% 26%, rgba(255,255,255,.95), transparent 60%), linear-gradient(160deg, #fff, ${tint || '#C3A9ED'})`,
          boxShadow: `inset 0 -4px 8px rgba(80,60,140,.3), 0 3px 6px rgba(44,30,92,.3)`,
        }}>
          <div style={{ position: 'absolute', left: '8%', right: '8%', top: '50%', height: 2, background: 'rgba(70,50,120,.2)', transform: 'translateY(-50%)' }} />
        </div>
      )}
    </div>
  );
}

/* ---------- Coin Slot ---------- */
export function CoinSlot({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="코인 투입구 — 코인 충전"
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
        background: 'transparent', border: 'none', padding: 4,
        cursor: 'pointer', borderRadius: 14, transition: 'transform .12s ease',
      }}
      onMouseDown={(e) => (e.currentTarget.style.transform = 'translateY(2px)')}
      onMouseUp={(e) => (e.currentTarget.style.transform = '')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = '')}
    >
      <div style={{
        width: 56, height: 13, borderRadius: 7, background: 'var(--deep)',
        boxShadow: 'inset 0 2px 4px rgba(0,0,0,.4), 0 0 0 3px rgba(123,86,201,.18)',
      }} />
      <span style={{ fontFamily: 'var(--font-hand)', fontSize: 15, color: 'var(--deep-3)', whiteSpace: 'nowrap' }}>
        코인 투입구 ›
      </span>
    </button>
  );
}

/* ---------- Action Buttons ---------- */
export function ActionButtons({ onDraw1, onDraw5, busy, coins, compact = false }) {
  const can1 = coins >= 1 && !busy;
  const can5 = coins >= 5 && !busy;
  const fs = compact ? 19 : 23;
  const py = compact ? '12px' : '15px';
  return (
    <div style={{ display: 'flex', flexDirection: 'row', gap: 14, width: '100%', justifyContent: 'center' }}>
      <button className="gbtn" disabled={!can1} onClick={onDraw1} style={{
        flex: 1, maxWidth: 280,
        padding: `${py} 18px`, fontSize: fs, color: '#fff', whiteSpace: 'nowrap',
        background: 'linear-gradient(165deg, #C3A9ED 0%, #A98BE0 100%)',
        border: '4px solid #fff',
        boxShadow: '0 6px 0 var(--deep-soft), 0 12px 20px -8px rgba(110,86,184,.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
      }}>
        <span>1회 뽑기</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 14, fontFamily: 'var(--font-display)', opacity: .92 }}>
          <CoinIcon size={16} />1
        </span>
      </button>
      <button className="gbtn" disabled={!can5} onClick={onDraw5} style={{
        flex: 1, maxWidth: 280, position: 'relative',
        padding: `${py} 18px`, fontSize: fs, color: '#A6C8F3', whiteSpace: 'nowrap',
        background: 'linear-gradient(165deg, var(--deep-3) 0%, var(--deep) 100%)',
        border: '4px solid #fff',
        boxShadow: '0 6px 0 #1c1340, 0 12px 20px -8px rgba(44,30,92,.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
      }}>
        <Heart size={22} color="#F6C9E6" stroke="#fff" style={{ position: 'absolute', top: -10, left: -8, transform: 'rotate(-18deg)' }} />
        <Star size={22} color="#FBE7B2" stroke="#fff" style={{ position: 'absolute', top: -11, right: -7, transform: 'rotate(16deg)' }} />
        <span>5회 연속 뽑기</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 14, fontFamily: 'var(--font-display)', color: '#C5DDF9' }}>
          <CoinIcon size={16} />5
        </span>
      </button>
    </div>
  );
}

/* ---------- Cabinet ---------- */
export function Cabinet({ children, w = 460, shaking, style }) {
  return (
    <div className={shaking ? 'shaking' : ''} style={{
      position: 'relative', width: w,
      background: 'linear-gradient(168deg, #fff 0%, var(--lav-50) 60%, var(--lav-100) 100%)',
      border: '5px solid var(--deep)', borderRadius: 40,
      boxShadow: '0 18px 40px -16px rgba(44,30,92,.45), inset 0 0 0 3px #fff, 0 8px 0 var(--deep)',
      padding: 22, ...style,
    }}>{children}</div>
  );
}

/* ---------- Control Deck (inside cabinet) ---------- */
export function ControlDeck({ coins, onCoinSlot, phase, spinning, onDraw1, dropTint, globeSize = 300, palette, density = 22, compact = false }) {
  const dropped = phase === 'dropping' || phase === 'result';
  return (
    <>
      <div className="globe-float" style={{ display: 'flex', justifyContent: 'center', marginBottom: compact ? 2 : 4 }}>
        <Globe size={globeSize} density={density} palette={palette} />
      </div>
      <div style={{
        marginTop: 2, borderRadius: 24, padding: compact ? '10px 14px 12px' : '12px 16px 14px',
        background: 'linear-gradient(180deg, rgba(255,255,255,.6), rgba(216,198,244,.35))',
        border: '2.5px solid rgba(76,50,160,.18)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: compact ? 6 : 8 }}>
          <CoinDisplay coins={coins} compact={compact} />
          <CoinSlot onClick={onCoinSlot} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Lever
            onPull={onDraw1}
            spinning={spinning}
            disabled={phase !== 'idle' || coins < 1}
            compact={compact}
          />
        </div>
        <div style={{ marginTop: compact ? 7 : 10 }}>
          <Tray dropped={dropped} tint={dropTint} compact={compact} />
        </div>
      </div>
    </>
  );
}
