import { useState } from 'react';
import confetti from 'canvas-confetti';
import { CoinIcon, Keypad, PinDots, Star, LockGlyph } from './atoms';
import { Sound } from '../lib/sound';

function MenuTile({ icon, title, desc, onClick }) {
  return (
    <button className="gbtn" onClick={onClick} style={{
      width: '100%', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left',
      padding: '16px 18px', borderRadius: 20, background: '#fff',
      border: '2.5px solid var(--deep)', boxShadow: '0 5px 0 rgba(44,30,92,.2)',
    }}>
      <div style={{ width: 46, height: 46, flexShrink: 0, borderRadius: 14, background: 'var(--lav-100)', border: '2px solid var(--deep)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--deep-2)', whiteSpace: 'nowrap' }}>{title}</div>
        <div style={{ fontFamily: 'var(--font-ui)', fontSize: 13, color: 'var(--ink-soft)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{desc}</div>
      </div>
      <span style={{ marginLeft: 'auto', fontSize: 22, color: 'var(--deep-3)' }}>›</span>
    </button>
  );
}

// PIN is "0607" by default (demo). In production this will be server-verified.
const DEMO_PIN = '0607';

export function AdminModal({ currentCoins, eventName = '', onAdd, onSetEvent, onClose, muted }) {
  const [step, setStep] = useState('pin');
  const [entry, setEntry] = useState('');
  const [error, setError] = useState(false);
  const [amount, setAmount] = useState(5);
  const [name, setName] = useState(eventName || '');

  function pushKey(k) {
    if (error) return;
    setEntry((e) => {
      const next = (e + k).slice(0, 4);
      if (next.length === 4) {
        if (next === DEMO_PIN) {
          Sound.pop(muted);
          setTimeout(() => setStep('menu'), 180);
        } else {
          Sound.blip(muted);
          setError(true);
          setTimeout(() => { setError(false); setEntry(''); }, 600);
        }
      }
      return next;
    });
  }
  function del() { if (!error) setEntry((e) => e.slice(0, -1)); }

  function confirmAmount() {
    const n = Math.max(0, Math.min(99, Math.floor(Number(amount) || 0)));
    if (n <= 0) { onClose(); return; }
    Sound.fanfare(muted);
    confetti({ particleCount: 60, spread: 70, startVelocity: 32, origin: { y: 0.6 }, colors: ['#FBE7B2', '#E0B84E', '#B79BEE', '#8FB8F2'] });
    onAdd(n);
    onClose();
  }

  function confirmEvent() {
    Sound.pop(muted);
    onSetEvent((name || '').trim());
    onClose();
  }

  const width = step === 'pin' ? 360 : 400;

  return (
    <div onClick={onClose} style={{
      position: 'absolute', inset: 0, zIndex: 60,
      background: 'rgba(44,30,92,.42)', backdropFilter: 'blur(3px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      animation: 'popOverlay .25s ease both', padding: 30,
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        position: 'relative', width,
        background: 'linear-gradient(165deg,#fff,var(--lav-50))',
        borderRadius: 30, border: '3px solid var(--deep)',
        boxShadow: '0 30px 60px -20px rgba(44,30,92,.6)',
        padding: '26px 28px 28px', textAlign: 'center',
      }}>
        <button onClick={onClose} aria-label="닫기" style={{
          position: 'absolute', top: 14, right: 14, width: 34, height: 34, borderRadius: '50%',
          border: '2px solid var(--deep)', background: '#fff', color: 'var(--deep)',
          cursor: 'pointer', fontSize: 16, lineHeight: 1, zIndex: 2,
        }}>✕</button>
        {(step === 'coin' || step === 'event') && (
          <button onClick={() => setStep('menu')} aria-label="뒤로" style={{
            position: 'absolute', top: 14, left: 14, width: 34, height: 34, borderRadius: '50%',
            border: '2px solid var(--deep)', background: '#fff', color: 'var(--deep)',
            cursor: 'pointer', fontSize: 18, lineHeight: 1, zIndex: 2,
          }}>‹</button>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--lav-100)', border: '2.5px solid var(--deep)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {step === 'event' ? <Star size={32} color="#C9B6F2" stroke="var(--deep-soft)" /> : <CoinIcon size={34} />}
          </div>
        </div>

        {step === 'pin' && (
          <>
            <div className="grad-text" style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>관리자 메뉴</div>
            <p style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)', fontSize: 14, margin: '4px 0 12px' }}>
              스태프 PIN 4자리를 입력해 주세요
            </p>
            <PinDots len={entry.length} error={error} />
            <div style={{ height: 18, fontFamily: 'var(--font-hand)', fontSize: 15, color: '#E2557F' }}>
              {error ? 'PIN이 올바르지 않아요!' : ''}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 6 }}>
              <Keypad onKey={pushKey} onDelete={del} />
            </div>
          </>
        )}

        {step === 'menu' && (
          <>
            <div className="grad-text" style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>관리자 메뉴</div>
            <p style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)', fontSize: 14, margin: '4px 0 16px' }}>원하는 작업을 선택하세요</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <MenuTile icon={<CoinIcon size={26} />} title="코인 충전" desc={`현재 보유 코인 ${currentCoins}개`} onClick={() => setStep('coin')} />
              <MenuTile icon={<Star size={24} color="#C9B6F2" stroke="var(--deep-soft)" />} title="이벤트 이름 설정" desc={(eventName && eventName.trim()) ? `현재: ${eventName}` : '현재: 설정 안 됨 (범용)'} onClick={() => setStep('event')} />
            </div>
          </>
        )}

        {step === 'coin' && (
          <>
            <div className="grad-text" style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>충전할 코인</div>
            <p style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)', fontSize: 14, margin: '4px 0 14px' }}>
              추가할 코인 개수를 입력하세요 <span style={{ color: 'var(--deep-3)' }}>(현재 {currentCoins}개)</span>
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 14 }}>
              <button className="gbtn" onClick={() => setAmount((a) => Math.max(0, (Number(a) || 0) - 1))}
                style={{ width: 46, height: 46, borderRadius: 14, fontSize: 24, color: 'var(--deep)', background: '#fff', border: '2.5px solid var(--deep)', boxShadow: '0 4px 0 rgba(44,30,92,.22)' }}>−</button>
              <input type="number" min="0" max="99" value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{ width: 110, height: 64, textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: 34, color: 'var(--deep)', border: '3px solid var(--deep)', borderRadius: 18, background: '#fff', outline: 'none' }} />
              <button className="gbtn" onClick={() => setAmount((a) => Math.min(99, (Number(a) || 0) + 1))}
                style={{ width: 46, height: 46, borderRadius: 14, fontSize: 24, color: 'var(--deep)', background: '#fff', border: '2.5px solid var(--deep)', boxShadow: '0 4px 0 rgba(44,30,92,.22)' }}>+</button>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 18 }}>
              {[5, 10, 20].map((q) => (
                <button key={q} className="gbtn" onClick={() => setAmount(q)} style={{
                  padding: '8px 16px', borderRadius: 999, fontSize: 16, fontFamily: 'var(--font-display)',
                  color: Number(amount) === q ? '#fff' : 'var(--deep-2)',
                  background: Number(amount) === q ? 'linear-gradient(160deg,var(--deep-3),var(--deep))' : 'var(--lav-100)',
                  border: 'none', boxShadow: '0 3px 0 rgba(110,86,184,.25)',
                }}>+{q}</button>
              ))}
            </div>
            <button className="gbtn" onClick={confirmAmount} style={{
              width: '100%', padding: '15px 0', fontSize: 22, color: '#fff', whiteSpace: 'nowrap',
              background: 'linear-gradient(160deg,#C3A9ED,#A98BE0)',
              border: '4px solid #fff', boxShadow: '0 6px 0 var(--deep-soft)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}>
              충전하기
            </button>
          </>
        )}

        {step === 'event' && (
          <>
            <div className="grad-text" style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>이벤트 이름</div>
            <p style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)', fontSize: 14, margin: '4px 0 16px' }}>
              로고와 굿즈 카드에 표시할 이름을 입력하세요<br />
              <span style={{ color: 'var(--deep-3)', fontSize: 12 }}>비우면 범용 버전(LUCKY GACHA)으로 표시됩니다</span>
            </p>
            <input type="text" value={name} maxLength={24} autoFocus
              placeholder="예: 이리오 생일 카페 / OO 팬미팅"
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') confirmEvent(); }}
              style={{ width: '100%', height: 56, textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--deep)', border: '3px solid var(--deep)', borderRadius: 18, background: '#fff', outline: 'none', marginBottom: 12, padding: '0 14px' }} />
            <div style={{ marginBottom: 16, padding: '10px 12px', borderRadius: 14, background: 'var(--lav-50)', border: '2px dashed rgba(76,50,160,.3)' }}>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--ink-soft)', marginBottom: 4 }}>미리보기</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--deep-2)' }}>
                {(name && name.trim()) ? name.trim() : '행운을 뽑아보세요!'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="gbtn" onClick={() => setName('')} style={{
                flex: '0 0 auto', padding: '14px 18px', fontSize: 16, color: 'var(--deep-2)',
                background: 'var(--lav-100)', boxShadow: '0 4px 0 rgba(110,86,184,.25)', whiteSpace: 'nowrap',
              }}>비우기</button>
              <button className="gbtn" onClick={confirmEvent} style={{
                flex: 1, padding: '14px 0', fontSize: 20, color: '#fff', whiteSpace: 'nowrap',
                background: 'linear-gradient(160deg,var(--deep-3),var(--deep))',
                border: '4px solid #fff', boxShadow: '0 6px 0 #1c1340',
              }}>저장</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
