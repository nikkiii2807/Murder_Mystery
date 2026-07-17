import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { AVATAR_CHOICES } from '../context/storage';
import type { AccountSummaryView } from '../types/game';
import '../styles/welcome.css';

const STORY_LINES = [
  'Welcome to Ravenwood City.',
  'Crime has risen dramatically over the last few years.',
  'The Police Investigation Bureau has recruited you.',
  'Every day, a new case lands on your desk.',
  'Some are simple thefts.',
  'Others are murders.',
  'Each solved investigation builds your reputation.',
  'The city needs a detective.',
  'That detective is you.',
];

type Phase = 'intro' | 'title' | 'auth';
type AuthMode = 'picker' | 'create';

export default function WelcomeScreen() {
  const navigate = useNavigate();
  const { player, isAuthenticated, listAccounts, login, register, deleteAccount } = useGame();

  const accountsExist = listAccounts().length > 0;

  // Returning, already-signed-in detectives skip the whole intro.
  const [phase, setPhase] = useState<Phase>(isAuthenticated ? 'title' : 'intro');
  const [storyIndex, setStoryIndex] = useState(0);
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [showCursor, setShowCursor] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Blinking cursor
  useEffect(() => {
    intervalRef.current = setInterval(() => setShowCursor(p => !p), 500);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  // Story typewriter
  useEffect(() => {
    if (phase !== 'intro') return;
    if (storyIndex >= STORY_LINES.length) {
      timeoutRef.current = setTimeout(() => setPhase('title'), 1200);
      return;
    }
    timeoutRef.current = setTimeout(() => {
      setDisplayedLines(prev => [...prev, STORY_LINES[storyIndex]]);
      setStoryIndex(i => i + 1);
    }, storyIndex === 0 ? 600 : 1000);
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, [phase, storyIndex]);

  const handleSkip = () => {
    if (phase === 'intro') {
      setDisplayedLines(STORY_LINES);
      setPhase('title');
    }
  };

  return (
    <div className="welcome-screen">
      {/* Animated city background */}
      <div className="welcome-bg">
        <div className="city-skyline">
          {[...Array(18)].map((_, i) => (
            <div key={i} className={`building building-${i % 5}`} style={{ '--i': i } as React.CSSProperties} />
          ))}
        </div>
        <div className="rain-overlay">
          {[...Array(30)].map((_, i) => (
            <div key={i} className="raindrop" style={{ '--rd': i } as React.CSSProperties} />
          ))}
        </div>
        <div className="fog-layer" />
      </div>

      {/* Intro Story Phase */}
      {phase === 'intro' && (
        <div className="intro-container animate-fade-in">
          <div className="cib-logo">
            <span className="cib-badge">🔍</span>
            <span className="cib-text">Crime Investigation Bureau</span>
          </div>
          <div className="story-text">
            {displayedLines.map((line, i) => (
              <p key={i} className="story-line animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                {line}
              </p>
            ))}
            {storyIndex < STORY_LINES.length && (
              <span className="terminal-cursor">{showCursor ? '█' : ' '}</span>
            )}
          </div>
          <button className="btn btn-ghost btn-sm skip-btn" onClick={handleSkip}>
            Skip Intro →
          </button>
        </div>
      )}

      {/* Title Phase */}
      {phase === 'title' && (
        <div className="title-container animate-fade-in">
          <div className="title-badge animate-float">🕵️</div>
          <div className="title-eyebrow">Ravenwood City Investigation Bureau presents</div>
          <h1 className="title-main glow-text-gold">
            SQL Detective<br />
            <span className="title-accent">Academy</span>
          </h1>
          <p className="title-subtitle">
            Master SQL through real criminal investigations.<br />
            Every query brings you closer to the truth.
          </p>
          <div className="title-stats">
            <div className="stat">
              <span className="stat-number">50+</span>
              <span className="stat-label">Unique Cases</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-number">8</span>
              <span className="stat-label">Detective Ranks</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-number">100%</span>
              <span className="stat-label">Real SQL</span>
            </div>
          </div>
          <div className="title-actions">
            {isAuthenticated ? (
              <>
                <button className="btn btn-primary btn-lg animate-pulse-gold" onClick={() => navigate('/cases')} id="btn-continue">
                  📁 Continue as {player.name}
                </button>
                <button className="btn btn-ghost" onClick={() => setPhase('auth')} id="btn-switch-detective">
                  🔄 Switch Detective
                </button>
              </>
            ) : (
              <button className="btn btn-primary btn-lg animate-pulse-gold" onClick={() => setPhase('auth')} id="btn-begin-investigation">
                {accountsExist ? '🔓 Sign In' : '🔍 Begin Investigation'}
              </button>
            )}
          </div>
          <div className="title-concept-badges">
            {['SELECT', 'WHERE', 'JOIN', 'GROUP BY', 'CTE', 'Window Functions'].map(concept => (
              <span key={concept} className="chip">{concept}</span>
            ))}
          </div>
        </div>
      )}

      {/* Auth Phase (account picker + create) */}
      {phase === 'auth' && (
        <AuthPanel
          listAccounts={listAccounts}
          login={login}
          register={register}
          deleteAccount={deleteAccount}
          onDone={() => navigate('/cases')}
          onBack={() => setPhase('title')}
        />
      )}
    </div>
  );
}

// ============================================================
// Auth panel — sign into an existing badge or create a new one
// ============================================================

interface AuthPanelProps {
  listAccounts: () => AccountSummaryView[];
  login: (name: string, pin?: string) => { ok: boolean; error?: string };
  register: (name: string, pin?: string, avatar?: string) => { ok: boolean; error?: string };
  deleteAccount: (name: string) => void;
  onDone: () => void;
  onBack: () => void;
}

function AuthPanel({ listAccounts, login, register, deleteAccount, onDone, onBack }: AuthPanelProps) {
  const [accounts, setAccounts] = useState<AccountSummaryView[]>(() => listAccounts());
  const [mode, setMode] = useState<AuthMode>(accounts.length > 0 ? 'picker' : 'create');

  // Sign-in state
  const [pinForName, setPinForName] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [signInError, setSignInError] = useState('');

  // Create state
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATAR_CHOICES[0]);
  const [usePin, setUsePin] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [createError, setCreateError] = useState('');

  const refresh = () => setAccounts(listAccounts());

  const attemptLogin = (accName: string, pin?: string) => {
    const res = login(accName, pin);
    if (res.ok) { onDone(); return; }
    setSignInError(res.error ?? 'Could not sign in.');
  };

  const handlePickAccount = (acc: AccountSummaryView) => {
    setSignInError('');
    if (acc.hasPin) {
      setPinForName(acc.name);
      setPinInput('');
    } else {
      attemptLogin(acc.name);
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinForName) attemptLogin(pinForName, pinInput);
  };

  const handleDelete = (accName: string) => {
    if (!window.confirm(`Permanently delete detective "${accName}" and all their progress? This cannot be undone.`)) return;
    deleteAccount(accName);
    if (pinForName === accName) setPinForName(null);
    const remaining = listAccounts();
    setAccounts(remaining);
    if (remaining.length === 0) setMode('create');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = register(name, usePin ? newPin : undefined, avatar);
    if (res.ok) { onDone(); return; }
    setCreateError(res.error ?? 'Could not create detective.');
  };

  return (
    <div className="name-container animate-fade-in-scale">
      <div className="name-card" style={{ maxWidth: 460 }}>
        {mode === 'picker' && !pinForName && (
          <>
            <div className="name-icon">🗂️</div>
            <h2>Select Your Badge</h2>
            <p className="name-desc">Choose a detective to continue their case files.</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', margin: '1.25rem 0', maxHeight: 300, overflowY: 'auto' }}>
              {accounts.map(acc => (
                <div
                  key={acc.name}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.875rem',
                    padding: '0.75rem 0.9rem',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                  onClick={() => handlePickAccount(acc)}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--gold)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                  id={`account-${acc.name}`}
                >
                  <span style={{ fontSize: '1.75rem' }}>{acc.avatar}</span>
                  <div style={{ flex: 1, textAlign: 'left' }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      {acc.name} {acc.hasPin && <span title="PIN protected" style={{ fontSize: '0.8rem' }}>🔒</span>}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {acc.rank} • {acc.xp} XP • {acc.solvedCount} solved
                    </div>
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--red-light)', padding: '0.25rem 0.5rem' }}
                    onClick={e => { e.stopPropagation(); handleDelete(acc.name); }}
                    title="Delete detective"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>

            {signInError && <span className="name-error">{signInError}</span>}

            <button className="btn btn-primary btn-lg w-full" onClick={() => { setMode('create'); setCreateError(''); }} id="btn-new-detective">
              ＋ New Detective
            </button>
            <button className="btn btn-ghost w-full" style={{ marginTop: '0.5rem' }} onClick={onBack}>← Back</button>
          </>
        )}

        {mode === 'picker' && pinForName && (
          <>
            <div className="name-icon">🔒</div>
            <h2>Enter PIN</h2>
            <p className="name-desc">Detective <strong>{pinForName}</strong>'s badge is PIN-protected.</p>
            <form onSubmit={handlePinSubmit} className="name-form">
              <div className="name-input-wrapper">
                <label className="name-label">4-digit PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  className="name-input"
                  placeholder="••••"
                  value={pinInput}
                  maxLength={4}
                  autoFocus
                  onChange={e => { setPinInput(e.target.value.replace(/\D/g, '')); setSignInError(''); }}
                  id="input-pin"
                />
                {signInError && <span className="name-error">{signInError}</span>}
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-full" id="btn-pin-submit">🔓 Unlock</button>
              <button type="button" className="btn btn-ghost w-full" style={{ marginTop: '0.5rem' }} onClick={() => { setPinForName(null); setSignInError(''); }}>← Back</button>
            </form>
          </>
        )}

        {mode === 'create' && (
          <>
            <div className="name-icon">🪪</div>
            <h2>New Detective ID</h2>
            <p className="name-desc">Enter your name to receive your badge. Your progress saves automatically.</p>
            <form onSubmit={handleCreate} className="name-form">
              <div className="name-input-wrapper">
                <label className="name-label">Detective Name</label>
                <input
                  type="text"
                  className="name-input"
                  placeholder="e.g. Kira Zhao"
                  value={name}
                  onChange={e => { setName(e.target.value); setCreateError(''); }}
                  autoFocus
                  maxLength={24}
                  id="input-detective-name"
                />
              </div>

              <div className="name-input-wrapper">
                <label className="name-label">Badge Avatar</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {AVATAR_CHOICES.map(a => (
                    <button
                      type="button"
                      key={a}
                      onClick={() => setAvatar(a)}
                      style={{
                        fontSize: '1.3rem', lineHeight: 1,
                        padding: '0.35rem 0.45rem',
                        background: avatar === a ? 'rgba(201,168,76,0.15)' : 'var(--bg-secondary)',
                        border: `2px solid ${avatar === a ? 'var(--gold)' : 'var(--border)'}`,
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                      }}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              <div className="name-input-wrapper">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <input type="checkbox" checked={usePin} onChange={e => { setUsePin(e.target.checked); setCreateError(''); }} />
                  Protect this badge with a 4-digit PIN (optional)
                </label>
                {usePin && (
                  <input
                    type="password"
                    inputMode="numeric"
                    className="name-input"
                    placeholder="4-digit PIN"
                    value={newPin}
                    maxLength={4}
                    style={{ marginTop: '0.5rem' }}
                    onChange={e => { setNewPin(e.target.value.replace(/\D/g, '')); setCreateError(''); }}
                    id="input-new-pin"
                  />
                )}
              </div>

              {createError && <span className="name-error">{createError}</span>}

              <button type="submit" className="btn btn-primary btn-lg w-full" id="btn-confirm-name">🔍 Receive My Badge</button>
              {accounts.length > 0 && (
                <button type="button" className="btn btn-ghost w-full" style={{ marginTop: '0.5rem' }} onClick={() => { setMode('picker'); refresh(); }}>
                  ← Back to badges
                </button>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  );
}
