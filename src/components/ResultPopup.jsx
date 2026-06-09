import { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { BgDeco, Heart, Star, Sparkle } from './atoms';
import { Sound } from '../lib/sound';

function PrizeIcon({ kind, color = '#6B57B8', size = 64 }) {
  const s = { width: size, height: size };
  const sw = 3.2;
  const common = { fill: 'none', stroke: color, strokeWidth: sw, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (kind) {
    case 'frame': return <svg viewBox="0 0 48 48" style={s}><rect x="9" y="7" width="30" height="34" rx="3" {...common} /><circle cx="24" cy="20" r="6" {...common} /><path d="M14 37l8-8 5 5 4-4 3 3" {...common} /></svg>;
    case 'slogan': return <svg viewBox="0 0 48 48" style={s}><rect x="6" y="14" width="36" height="14" rx="3" {...common} /><path d="M11 14V9M37 28v6" {...common} /><path d="M14 21h20" {...common} /></svg>;
    case 'cup': return <svg viewBox="0 0 48 48" style={s}><path d="M13 12h22l-2 26a4 4 0 0 1-4 3.6H19A4 4 0 0 1 15 38L13 12z" {...common} /><path d="M16 21h16" {...common} /></svg>;
    case 'keyring': return <svg viewBox="0 0 48 48" style={s}><circle cx="18" cy="18" r="9" {...common} /><circle cx="18" cy="18" r="2.4" fill={color} stroke="none" /><path d="M24 24l12 12M33 33l4-1-1 4" {...common} /></svg>;
    case 'sticker': return <svg viewBox="0 0 48 48" style={s}><path d="M24 8l4.2 9 9.8 1-7.4 6.6 2 9.7L24 38.5 15.4 43.3l2-9.7L10 27l9.8-1L24 8z" {...common} /></svg>;
    default: return <svg viewBox="0 0 48 48" style={s}><rect x="11" y="8" width="26" height="32" rx="3" {...common} /><circle cx="24" cy="19" r="5" {...common} /><path d="M17 33h14" {...common} /></svg>;
  }
}

function ResultCard({ card, w = 232, flipDelay = 0, brand = 'LUCKY GACHA' }) {
  const h = w * 1.42;
  return (
    <div className="flip-in" style={{ width: w, height: h, animationDelay: `${flipDelay}s` }}>
      <div style={{
        width: '100%', height: '100%', borderRadius: 22,
        background: `linear-gradient(165deg, #fff 0%, ${card.tint}55 100%)`,
        border: '4px solid var(--deep)',
        boxShadow: '0 16px 30px -12px rgba(44,30,92,.5), inset 0 0 0 2px #fff',
        position: 'relative', overflow: 'hidden',
        display: 'flex', flexDirection: 'column', padding: 14,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{
            fontFamily: 'var(--font-bold)', fontSize: 22, color: '#fff',
            background: 'var(--deep)', borderRadius: 999, padding: '4px 16px',
            boxShadow: '0 3px 0 rgba(44,30,92,.3)',
          }}>{card.grade}등</div>
          <Star size={22} color={card.tint} stroke="var(--deep-soft)" />
        </div>
        <div style={{
          flex: 1, minHeight: 0, margin: '12px 2px', borderRadius: 16,
          border: `2.5px dashed ${card.deep}77`, background: `${card.tint}3a`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
          overflow: 'hidden',
        }}>
          {card.imageUrl ? (
            <img src={card.imageUrl} alt={card.label} style={{ width: '80%', height: '80%', objectFit: 'contain', borderRadius: 8 }} />
          ) : (
            <>
              <PrizeIcon kind={card.icon} color={card.deep} size={w * 0.34} />
              <span style={{ fontFamily: 'var(--font-ui)', fontSize: 12, color: card.deep, opacity: .85, whiteSpace: 'nowrap' }}>상품 이미지</span>
            </>
          )}
        </div>
        <div style={{ textAlign: 'center', flexShrink: 0 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: Math.max(13, w * 0.105), color: 'var(--deep-2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{card.label}</div>
          <div style={{ fontFamily: 'var(--font-logo)', fontWeight: 600, fontSize: Math.max(8.5, w * 0.058), letterSpacing: 0.5, color: 'var(--ink-soft)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{brand}</div>
        </div>
        <Sparkle size={16} color="#fff" style={{ position: 'absolute', top: 44, left: 10, opacity: .9 }} />
        <Sparkle size={12} color="#fff" style={{ position: 'absolute', bottom: 60, right: 14, opacity: .8 }} />
      </div>
    </div>
  );
}

function CapsuleOpen({ tint, bot }) {
  return (
    <div style={{ position: 'relative', width: 180, height: 180 }}>
      <div style={{ position: 'absolute', inset: 0, top: 0, height: '50%', overflow: 'hidden', animation: 'capOpenL .6s ease .15s forwards' }}>
        <div style={{ width: 180, height: 180, borderRadius: '50%', background: `radial-gradient(38% 32% at 32% 26%, rgba(255,255,255,.95), transparent 60%), linear-gradient(160deg,#fff,${tint})` }} />
      </div>
      <div style={{ position: 'absolute', inset: 0, top: '50%', height: '50%', overflow: 'hidden', animation: 'capOpenR .6s ease .15s forwards' }}>
        <div style={{ width: 180, height: 180, marginTop: -90, borderRadius: '50%', background: `linear-gradient(160deg,${tint},${bot})` }} />
      </div>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Sparkle size={90} color="#fff" style={{ animation: 'twinkle 1s ease infinite' }} />
      </div>
    </div>
  );
}

function fireConfetti(grade) {
  const colors = ['#B79BEE', '#8FB8F2', '#F6C9E6', '#BEE6D8', '#FBE7B2', '#4C32A0'];
  if (grade === 1) {
    const end = Date.now() + 1200;
    (function frame() {
      confetti({ particleCount: 6, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors });
      confetti({ particleCount: 6, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
    confetti({ particleCount: 140, spread: 100, startVelocity: 45, origin: { y: 0.55 }, colors });
  } else if (grade === 2) {
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 }, colors });
  }
}

export function ResultPopup({ results, onClose, onAgain, canAgain, muted, eventName, onShare }) {
  const [opening, setOpening] = useState(true);
  const cards = results.flatMap((r) =>
    r.designs.map((d) => ({ grade: r.grade, gradeName: r.gradeName, tint: r.tint, deep: r.deep, icon: r.icon, label: d.label, imageUrl: d.imageUrl }))
  );
  const best = Math.min(...results.map((r) => r.grade));
  const multi = results.length > 1;
  const cardAreaRef = useRef(null);

  useEffect(() => {
    Sound.pop(muted);
    const t = setTimeout(() => {
      setOpening(false);
      fireConfetti(best);
      if (best <= 2) Sound.fanfare(muted); else Sound.blip(muted);
    }, 720);
    return () => clearTimeout(t);
  }, []);

  const cardW = multi ? (cards.length > 6 ? 150 : 178) : (cards.length > 1 ? 220 : 260);
  const brand = (eventName && eventName.trim()) ? eventName.trim() : 'LUCKY GACHA';

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 50,
      background: 'rgba(44,30,92,.42)', backdropFilter: 'blur(3px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      animation: 'popOverlay .3s ease both', padding: 30,
    }}>
      {opening ? (
        <CapsuleOpen tint={cards[0]?.tint || '#C3A9ED'} bot={cards[0]?.deep || '#7A53C9'} />
      ) : (
        <div style={{
          width: 'min(94%, 1080px)', maxHeight: '92%',
          background: 'linear-gradient(165deg,#fff,var(--lav-50))',
          borderRadius: 32, border: '3px solid var(--deep)',
          boxShadow: '0 30px 60px -20px rgba(44,30,92,.6)',
          padding: '26px 26px 22px', position: 'relative',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}>
          <BgDeco seed={best + 3} />
          <div style={{ position: 'relative', textAlign: 'center', marginBottom: 16 }}>
            <div className="grad-text" style={{ fontFamily: 'var(--font-display)', fontSize: 38, whiteSpace: 'nowrap' }}>
              {best === 1 ? '🎉 1등 당첨! 🎉' : multi ? '5연속 뽑기 결과!' : '당첨!'}
            </div>
            <div style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)', fontSize: 15, marginTop: 2 }}>
              {multi
                ? `총 ${cards.length}개의 굿즈를 획득했어요`
                : `${cards.length > 1 ? cards.length + (results[0].randomGift ? '개 ' : '종 ') : ''}${results[0].gradeName} 획득!`}
            </div>
          </div>
          <div ref={cardAreaRef} className="no-scrollbar" style={{
            position: 'relative', display: 'flex', flexWrap: 'wrap', gap: 16,
            justifyContent: 'center', overflowY: 'auto', padding: '4px 2px 8px', maxWidth: '100%',
          }}>
            {cards.map((c, i) => <ResultCard key={i} card={c} w={cardW} flipDelay={i * 0.08} brand={brand} />)}
          </div>
          <div style={{ position: 'relative', display: 'flex', gap: 14, marginTop: 22 }}>
            <button className="gbtn" onClick={() => { Sound.blip(muted); onClose(); }} style={{
              fontSize: 19, padding: '13px 30px', color: 'var(--deep)', whiteSpace: 'nowrap',
              background: '#fff', border: '3px solid var(--deep)', boxShadow: '0 4px 0 rgba(44,30,92,.25)',
            }}>확인</button>
            <button className="gbtn" disabled={!canAgain} onClick={() => { Sound.blip(muted); onAgain(); }} style={{
              fontSize: 19, padding: '13px 30px', color: '#fff', whiteSpace: 'nowrap',
              background: 'linear-gradient(160deg,var(--deep-3),var(--deep))', boxShadow: '0 4px 0 rgba(44,30,92,.4)',
            }}>한 번 더</button>
            <button className="gbtn" onClick={() => { Sound.blip(muted); onShare(cardAreaRef.current); }} style={{
              fontSize: 19, padding: '13px 26px', color: 'var(--deep-2)', whiteSpace: 'nowrap',
              background: 'var(--lav-100)', boxShadow: '0 4px 0 rgba(110,86,184,.25)',
            }}>공유하기</button>
          </div>
        </div>
      )}
    </div>
  );
}
