import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { RANKS, getRankForXP, getNextRank, ACHIEVEMENTS } from '../data/progression';
import { ALL_CASES } from '../data/cases';

export default function ProfileScreen() {
  const navigate = useNavigate();
  const { player, logout } = useGame();

  const rankInfo = getRankForXP(player.xp);
  const nextRank = getNextRank(player.rank);
  const xpForNext = nextRank ? nextRank.minXP - rankInfo.minXP : 0;
  const xpInRank = player.xp - rankInfo.minXP;
  const progress = nextRank ? Math.min(100, (xpInRank / xpForNext) * 100) : 100;
  const solvedCases = ALL_CASES.filter(c => player.solvedCases.some(s => s.caseId === c.id));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', padding: '0.875rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/cases')}>← Cases</button>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>🪪 Detective Profile</h2>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={handleLogout} style={{ color: 'var(--red-light)' }} id="btn-profile-logout">
          🚪 Logout
        </button>
      </header>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Profile Card */}
        <div style={{
          background: 'linear-gradient(135deg, var(--bg-card), var(--bg-tertiary))',
          border: '1px solid var(--border-gold)',
          borderRadius: 'var(--radius-xl)', padding: '2rem',
          display: 'flex', gap: '2rem', alignItems: 'flex-start',
          boxShadow: 'var(--shadow-gold)',
          flexWrap: 'wrap',
        }}>
          {/* Avatar */}
          <div style={{
            width: 100, height: 100, borderRadius: 'var(--radius-xl)',
            background: 'var(--bg-elevated)',
            border: `3px solid ${rankInfo.color}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '3.5rem', flexShrink: 0,
            boxShadow: `0 0 20px ${rankInfo.color}30`,
          }}>
            {rankInfo.badge}
          </div>

          <div style={{ flex: 1 }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', marginBottom: '4px' }}>
              Det. {player.name}
            </h2>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: rankInfo.color, marginBottom: '0.5rem' }}>
              {player.rank}
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              {rankInfo.description}
            </p>

            {/* XP Progress */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.375rem' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {player.xp.toLocaleString()} XP
              </span>
              {nextRank && (
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {nextRank.minXP.toLocaleString()} XP for {nextRank.rank}
                </span>
              )}
            </div>
            <div className="xp-bar" style={{ height: 10, marginBottom: '0.875rem' }}>
              <div className="xp-fill" style={{ width: `${progress}%` }} />
            </div>

            {/* Quick Stats */}
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              {[
                { label: 'Cases Solved', value: solvedCases.length },
                { label: 'Queries Run', value: player.totalQueriesRun },
                { label: 'Hints Used', value: player.totalHintsUsed },
                { label: 'Coins', value: `🪙 ${player.coins.toLocaleString()}` },
              ].map(s => (
                <div key={s.label}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)' }}>{s.value}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Rank Progression */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '1.5rem' }}>
          <h4 style={{ fontFamily: 'var(--font-serif)', marginBottom: '1.25rem' }}>⭐ Rank Progression</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {RANKS.map(r => {
              const isCurrent = r.rank === player.rank;
              const isPassed = player.xp >= r.minXP;
              return (
                <div key={r.rank} style={{
                  display: 'flex', alignItems: 'center', gap: '1rem',
                  padding: '0.75rem 1rem',
                  background: isCurrent ? 'rgba(201,168,76,0.08)' : 'transparent',
                  border: `1px solid ${isCurrent ? 'var(--border-gold)' : 'transparent'}`,
                  borderRadius: 'var(--radius-md)',
                  opacity: isPassed ? 1 : 0.4,
                }}>
                  <span style={{ fontSize: '1.4rem' }}>{r.badge}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: isCurrent ? 700 : 500, color: isCurrent ? r.color : 'var(--text-primary)' }}>
                      {r.rank}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {r.minXP.toLocaleString()} XP{r.maxXP !== Infinity ? ` – ${r.maxXP.toLocaleString()} XP` : '+'}
                    </div>
                  </div>
                  {isCurrent && <span className="badge badge-solved">Current</span>}
                  {isPassed && !isCurrent && <span style={{ fontSize: '0.8rem', color: 'var(--green-light)' }}>✓</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Achievements */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '1.5rem' }}>
          <h4 style={{ fontFamily: 'var(--font-serif)', marginBottom: '1.25rem' }}>
            🏅 Achievements ({player.achievements.length}/{ACHIEVEMENTS.length})
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.625rem' }}>
            {ACHIEVEMENTS.map(ach => {
              const unlocked = player.achievements.find(a => a.id === ach.id);
              return (
                <div key={ach.id} style={{
                  display: 'flex', gap: '0.625rem', padding: '0.75rem',
                  background: unlocked ? 'rgba(201,168,76,0.06)' : 'var(--bg-secondary)',
                  border: `1px solid ${unlocked ? 'rgba(201,168,76,0.25)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-md)',
                  opacity: unlocked ? 1 : 0.45,
                }}>
                  <span style={{ fontSize: '1.4rem' }}>{ach.icon}</span>
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: unlocked ? 'var(--gold)' : 'var(--text-primary)' }}>{ach.title}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{ach.description}</div>
                    {unlocked?.unlockedAt && (
                      <div style={{ fontSize: '0.62rem', color: 'var(--text-hint)', marginTop: '2px' }}>
                        Unlocked {new Date(unlocked.unlockedAt).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Solved Cases */}
        {solvedCases.length > 0 && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '1.5rem' }}>
            <h4 style={{ fontFamily: 'var(--font-serif)', marginBottom: '1.25rem' }}>
              📁 Solved Cases ({solvedCases.length})
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {solvedCases.map(c => {
                const record = player.solvedCases.find(s => s.caseId === c.id);
                return (
                  <div key={c.id} style={{
                    display: 'flex', alignItems: 'center', gap: '1rem',
                    padding: '0.625rem 0.875rem',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                  }}>
                    <span style={{ fontSize: '1.2rem' }}>✅</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>{c.title}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{c.caseNumber}</div>
                    </div>
                    {record && (
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>+{record.xpEarned} XP</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                          {record.hintsUsed} hints • {record.queriesRun} queries
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
