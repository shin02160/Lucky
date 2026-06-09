import { useMemo } from 'react';

/* ---------- Icons ---------- */
export function Heart({ size = 24, color = '#F6C9E6', stroke = '#fff', style, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={style} className={className}>
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={color} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round"
      />
    </svg>
  );
}

export function Star({ size = 24, color = '#C9B6F2', stroke = '#fff', style, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={style} className={className}>
      <path
        d="M12 2.4l2.74 5.86 6.36.76-4.7 4.36 1.24 6.28L12 16.9 6.36 19.66l1.24-6.28-4.7-4.36 6.36-.76L12 2.4z"
        fill={color} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sparkle({ size = 18, color = '#fff', style, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={style} className={className}>
      <path
        d="M12 0c1.1 7 5 10.9 12 12-7 1.1-10.9 5-12 12-1.1-7-5-10.9-12-12C7 10.9 10.9 7 12 0z"
        fill={color}
      />
    </svg>
  );
}

export function LockGlyph({ size = 34, color = 'var(--deep)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4.5" y="10.5" width="15" height="10.5" rx="3" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.4" fill={color} stroke="none" />
    </svg>
  );
}

/* ---------- Logo ---------- */
export function Logo({ scale = 1, eventName = '' }) {
  const letters = 'LUCKY'.split('');
  const letters2 = 'GACHA'.split('');
  const cols = ['#B79BEE', '#8FB8F2', '#E79BD0', '#7FCBB6', '#C3A9ED'];
  const cols2 = ['#8FB8F2', '#E79BD0', '#B79BEE', '#7FCBB6', '#8FB8F2'];
  const fs = 86 * scale;
  const sub = 23 * scale;
  const Letter = (ch, c, i) => (
    <span key={i} style={{
      color: c,
      WebkitTextStroke: `${2.5 * scale}px #fff`,
      paintOrder: 'stroke fill',
      textShadow: '0 3px 0 rgba(110,86,184,.22), 2px 2px 0 #fff',
      display: 'inline-block',
      transform: `rotate(${(i % 2 ? 1 : -1) * (3 + (i % 3))}deg)`,
    }}>{ch}</span>
  );
  const subtitle = (eventName && eventName.trim()) ? eventName.trim() : '행운을 뽑아보세요!';
  return (
    <div style={{ textAlign: 'center', lineHeight: 1 }}>
      <div style={{ fontFamily: 'var(--font-logo)', fontWeight: 700, fontSize: fs, display: 'flex', gap: 2 * scale, justifyContent: 'center' }}>
        {letters.map((ch, i) => Letter(ch, cols[i], i))}
        <span style={{ width: 22 * scale }} />
        {letters2.map((ch, i) => Letter(ch, cols2[i], i + 7))}
      </div>
      <div style={{ marginTop: 8 * scale, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, whiteSpace: 'nowrap' }}>
        <span style={{ height: 2, width: 36, background: 'linear-gradient(90deg,transparent,var(--lav-300))', borderRadius: 2 }} />
        <span style={{ fontFamily: 'var(--font-display)', fontSize: sub, color: 'var(--deep-2)', letterSpacing: 1 }}>
          {subtitle}
        </span>
        <span style={{ height: 2, width: 36, background: 'linear-gradient(90deg,var(--lav-300),transparent)', borderRadius: 2 }} />
      </div>
    </div>
  );
}

/* ---------- Globe ---------- */
function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildCapsules(count, palette) {
  const out = [];
  let tries = 0;
  while (out.length < count && tries < count * 60) {
    tries++;
    const ang = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * 40;
    const x = 50 + Math.cos(ang) * rad;
    const y = 52 + Math.sin(ang) * rad * 0.94;
    const size = 12 + Math.random() * 7;
    if (out.some((c) => Math.hypot(c.x - x, c.y - y) < (c.size + size) * 0.42)) continue;
    const pal = palette[Math.floor(Math.random() * palette.length)];
    const stick = Math.random() < 0.34 ? (Math.random() < 0.5 ? 'heart' : 'star') : null;
    out.push({
      x, y, size, top: pal[0], bot: pal[1], stick,
      dx: (Math.random() * 10 - 5).toFixed(1) + 'px',
      dy: (-6 - Math.random() * 8).toFixed(1) + 'px',
      dur: (4 + Math.random() * 3).toFixed(1) + 's',
      r: (Math.random() * 30 - 15).toFixed(0) + 'deg',
      delay: (-Math.random() * 4).toFixed(1) + 's',
    });
  }
  return out;
}

export function Globe({ size = 360, density = 22, palette }) {
  const caps = useMemo(() => buildCapsules(density, palette), [density, palette]);
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <div style={{
        position: 'absolute', inset: 0, borderRadius: '50%',
        background: 'radial-gradient(42% 38% at 32% 26%, rgba(255,255,255,.85), rgba(255,255,255,.05) 55%), radial-gradient(circle at 50% 60%, rgba(214,224,250,.35), rgba(193,169,237,.18))',
        boxShadow: 'inset 0 -22px 50px rgba(110,86,184,.22), inset 0 14px 30px rgba(255,255,255,.6), 0 18px 40px -18px rgba(80,60,140,.4)',
        border: '3px solid rgba(255,255,255,.7)',
        overflow: 'hidden',
      }}>
        {caps.map((c, i) => (
          <div key={i} className="capsule" style={{
            left: `${c.x}%`, top: `${c.y}%`, width: `${c.size}%`, height: `${c.size}%`,
            transform: 'translate(-50%,-50%)',
            '--cap-top': c.top, '--cap-bot': c.bot,
            '--dx': c.dx, '--dy': c.dy, '--dur': c.dur, '--r': c.r,
            animationDelay: c.delay,
          }}>
            {c.stick === 'heart' && <Heart size="60%" color="#fff" stroke="rgba(120,90,180,.4)" style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)', width: '55%', height: '55%' }} />}
            {c.stick === 'star' && <Star size="60%" color="#fff" stroke="rgba(120,90,180,.4)" style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)', width: '55%', height: '55%' }} />}
          </div>
        ))}
        <div style={{ position: 'absolute', top: '8%', left: '16%', width: '34%', height: '26%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,.85), transparent 70%)', filter: 'blur(2px)' }} />
      </div>
    </div>
  );
}

/* ---------- Coin ---------- */
export function CoinIcon({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="14" fill="#FBE7B2" stroke="#E0B84E" strokeWidth="2.5" />
      <circle cx="16" cy="16" r="9.5" fill="none" stroke="#E0B84E" strokeWidth="2" opacity=".7" />
      <path d="M16 9.5l1.9 4 4.4.5-3.3 3 .9 4.3L16 19.2l-3.8 2.1.9-4.3-3.3-3 4.4-.5L16 9.5z" fill="#E0B84E" />
    </svg>
  );
}

export function CoinDisplay({ coins, compact = false }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 9,
      background: 'rgba(255,255,255,.78)', border: '2.5px solid var(--deep)',
      borderRadius: 999, padding: compact ? '8px 16px' : '10px 20px',
      boxShadow: '0 4px 0 rgba(44,30,92,.18), inset 0 1px 0 #fff', whiteSpace: 'nowrap',
    }}>
      <CoinIcon size={compact ? 22 : 26} />
      <span style={{ fontFamily: 'var(--font-display)', color: 'var(--deep)', fontSize: compact ? 18 : 21 }}>
        나의 코인 <span style={{ color: 'var(--deep-3)' }}>{coins}</span>개
      </span>
    </div>
  );
}

/* ---------- Background Decoration ---------- */
export function BgDeco({ seed = 1 }) {
  const items = useMemo(() => {
    const rnd = mulberry(seed * 999 + 7);
    const arr = [];
    const kinds = ['heart', 'star', 'sparkle'];
    for (let i = 0; i < 16; i++) {
      arr.push({
        kind: kinds[Math.floor(rnd() * kinds.length)],
        x: rnd() * 100, y: rnd() * 100,
        s: 14 + rnd() * 26,
        rot: rnd() * 60 - 30,
        op: 0.25 + rnd() * 0.4,
        col: ['#D8C6F4', '#C5DDF9', '#F6C9E6', '#BEE6D8'][Math.floor(rnd() * 4)],
        dur: (3 + rnd() * 3).toFixed(1),
        delay: (-rnd() * 3).toFixed(1),
      });
    }
    return arr;
  }, [seed]);
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {items.map((it, i) => (
        <div key={i} style={{
          position: 'absolute', left: `${it.x}%`, top: `${it.y}%`,
          opacity: it.op, transform: `rotate(${it.rot}deg)`,
          animation: `twinkle ${it.dur}s ease-in-out ${it.delay}s infinite`,
        }}>
          {it.kind === 'heart' && <Heart size={it.s} color={it.col} stroke="rgba(255,255,255,.7)" />}
          {it.kind === 'star' && <Star size={it.s} color={it.col} stroke="rgba(255,255,255,.7)" />}
          {it.kind === 'sparkle' && <Sparkle size={it.s} color={it.col} />}
        </div>
      ))}
    </div>
  );
}

/* ---------- Keypad & PinDots ---------- */
export function Keypad({ onKey, onDelete }) {
  const keys = ['1','2','3','4','5','6','7','8','9','','0','del'];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, width: 264 }}>
      {keys.map((k, i) => {
        if (k === '') return <span key={i} />;
        const del = k === 'del';
        return (
          <button key={i} className="gbtn"
            onClick={() => del ? onDelete() : onKey(k)}
            style={{
              height: 60, borderRadius: 18, fontSize: del ? 20 : 26,
              fontFamily: 'var(--font-display)',
              color: del ? 'var(--deep-2)' : 'var(--deep)',
              background: del ? 'var(--lav-100)' : '#fff',
              border: '2.5px solid var(--deep)',
              boxShadow: `0 4px 0 ${del ? 'rgba(110,86,184,.25)' : 'rgba(44,30,92,.22)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
            {del ? '⌫' : k}
          </button>
        );
      })}
    </div>
  );
}

export function PinDots({ len, total = 4, error }) {
  return (
    <div className={error ? 'shaking' : ''} style={{ display: 'flex', gap: 16, justifyContent: 'center', margin: '6px 0 4px' }}>
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} style={{
          width: 18, height: 18, borderRadius: '50%',
          background: error ? '#E2557F' : (i < len ? 'var(--deep-3)' : 'transparent'),
          border: `2.5px solid ${error ? '#E2557F' : 'var(--deep)'}`,
          transition: 'background .15s ease',
        }} />
      ))}
    </div>
  );
}
