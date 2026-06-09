import { Star } from './atoms';

export function TopBar({ remaining, total }) {
  const pct = Math.max(0, Math.min(100, Math.round((remaining / total) * 100)));
  return (
    <div style={{ position: 'absolute', top: 18, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 5 }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 14, padding: '8px 18px',
        background: 'rgba(255,255,255,.7)', borderRadius: 999,
        border: '2px solid rgba(76,50,160,.18)', backdropFilter: 'blur(6px)',
      }}>
        <Star size={18} color="#C9B6F2" stroke="#fff" />
        <span style={{ fontFamily: 'var(--font-ui)', fontSize: 14, color: 'var(--deep-2)' }}>남은 굿즈</span>
        <div style={{ width: 130, height: 10, borderRadius: 999, background: 'rgba(76,50,160,.14)', overflow: 'hidden' }}>
          <div style={{ width: `${pct}%`, height: '100%', borderRadius: 999, background: 'linear-gradient(90deg,var(--grad-a),var(--grad-b))', transition: 'width .5s ease' }} />
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--deep-3)' }}>{remaining}개</span>
      </div>
    </div>
  );
}

export function OrientToggle({ portrait, onToggle }) {
  return (
    <button
      onClick={onToggle}
      aria-label={portrait ? '가로 화면으로 전환' : '세로 화면으로 전환'}
      style={{
        position: 'absolute', top: 16, right: 16, zIndex: 30,
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '8px 14px 8px 10px', borderRadius: 999, cursor: 'pointer',
        background: 'rgba(255,255,255,.78)', backdropFilter: 'blur(6px)',
        border: '2px solid var(--deep)',
        boxShadow: '0 4px 0 rgba(44,30,92,.18)',
        fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--deep-2)',
        whiteSpace: 'nowrap', transition: 'transform .12s ease',
      }}
      onMouseDown={(e) => (e.currentTarget.style.transform = 'translateY(2px)')}
      onMouseUp={(e) => (e.currentTarget.style.transform = '')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = '')}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
        <rect x={portrait ? 7 : 3} y={portrait ? 3 : 7} width={portrait ? 10 : 18} height={portrait ? 18 : 10}
          rx="2.5" stroke="var(--deep)" strokeWidth="2" />
        <path d="M20 5a6 6 0 0 1 1 4" stroke="var(--deep-3)" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M21 9l-1.6-.6M21 9l.5-1.6" stroke="var(--deep-3)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {portrait ? '가로로' : '세로로'}
    </button>
  );
}
