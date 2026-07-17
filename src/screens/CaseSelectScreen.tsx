import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { ALL_CASES } from '../data/cases';
import { getRankForXP } from '../data/progression';
import type { Case } from '../types/game';
import '../styles/caseselect.css';

const CRIME_ICONS: Record<string, string> = {
  theft: '🔓',
  missing_person: '🔎',
  robbery: '💰',
  murder: '💀',
  fraud: '📊',
  cybercrime: '💻',
  drug_crime: '💊',
  arson: '🔥',
  kidnapping: '🚨',
  corruption: '⚖️',
  money_laundering: '💸',
  espionage: '🕵️',
  organized_crime: '🕳️',
  traffic: '🚗',
  vandalism: '🔨',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'var(--green)',
  medium: 'var(--gold)',
  high: 'var(--red)',
  critical: 'var(--red-light)',
};

export default function CaseSelectScreen() {
  const navigate = useNavigate();
  const { player, startInvestigation, logout } = useGame();

  const rankInfo = getRankForXP(player.xp);
  const solvedIds = new Set(player.solvedCases.map(s => s.caseId));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSelectCase = (c: Case) => {
    if (c.unlockRequirement > player.xp) return;
    startInvestigation(c.id);
    navigate(`/investigate/${c.id}`);
  };

  const beginnerCases = ALL_CASES.filter(c => c.difficulty === 'beginner');
  const intermediateCases = ALL_CASES.filter(c => c.difficulty === 'intermediate');
  const advancedCases = ALL_CASES.filter(c => c.difficulty === 'advanced');

  return (
    <div className="caseselect-screen">
      {/* Header */}
      <header className="cs-header">
        <div className="cs-header-inner">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
            ← Back
          </button>
          <div className="cs-header-title">
            <span className="cs-logo">🔍</span>
            <h2>Case Files</h2>
          </div>
          <div className="cs-player-info">
            <span className="cs-rank-badge">{rankInfo.badge}</span>
            <div>
              <div className="cs-player-name">{player.name}</div>
              <div className="cs-player-rank">{player.rank}</div>
            </div>
            <div className="cs-xp-info">
              <span className="cs-xp-number">{player.xp.toLocaleString()} XP</span>
              <div className="xp-bar" style={{ width: 80 }}>
                <div className="xp-fill" style={{ width: `${Math.min(100, ((player.xp - rankInfo.minXP) / (rankInfo.maxXP - rankInfo.minXP)) * 100)}%` }} />
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/profile')}>
              Profile
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/city')}>
              🗺️ City Map
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/academy')} style={{ color: 'var(--accent)' }} id="btn-academy">
              🎓 SQL Academy
            </button>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout} style={{ color: 'var(--red-light)' }} id="btn-logout">
              🚪 Logout
            </button>
          </div>
        </div>
      </header>

      {/* Stats Row */}
      <div className="cs-stats-row">
        <div className="cs-stat">
          <span className="cs-stat-num">{solvedIds.size}</span>
          <span className="cs-stat-lbl">Cases Solved</span>
        </div>
        <div className="cs-stat">
          <span className="cs-stat-num">{ALL_CASES.length}</span>
          <span className="cs-stat-lbl">Total Cases</span>
        </div>
        <div className="cs-stat">
          <span className="cs-stat-num">{player.totalQueriesRun}</span>
          <span className="cs-stat-lbl">Queries Run</span>
        </div>
        <div className="cs-stat">
          <span className="cs-stat-num" style={{ color: 'var(--gold)' }}>{player.coins.toLocaleString()}</span>
          <span className="cs-stat-lbl">🪙 Coins</span>
        </div>
      </div>

      {/* Case Sections */}
      <div className="cs-content">
        <CaseDifficultySection
          title="Beginner Investigations"
          subtitle="SQL Basics: SELECT, WHERE, ORDER BY, LIMIT, LIKE, BETWEEN, DISTINCT"
          cases={beginnerCases}
          solvedIds={solvedIds}
          playerXP={player.xp}
          onSelect={handleSelectCase}
          color="var(--green)"
          icon="🟢"
        />
        <CaseDifficultySection
          title="Intermediate Investigations"
          subtitle="SQL Intermediate: JOINs, GROUP BY, HAVING, Aggregates"
          cases={intermediateCases}
          solvedIds={solvedIds}
          playerXP={player.xp}
          onSelect={handleSelectCase}
          color="var(--gold)"
          icon="🟡"
        />
        <CaseDifficultySection
          title="Advanced Investigations"
          subtitle="SQL Advanced: CTEs, Window Functions, Subqueries, UNION, Recursive"
          cases={advancedCases}
          solvedIds={solvedIds}
          playerXP={player.xp}
          onSelect={handleSelectCase}
          color="var(--red)"
          icon="🔴"
        />
      </div>
    </div>
  );
}

interface CaseSectionProps {
  title: string;
  subtitle: string;
  cases: Case[];
  solvedIds: Set<string>;
  playerXP: number;
  onSelect: (c: Case) => void;
  color: string;
  icon: string;
}

function CaseDifficultySection({ title, subtitle, cases, solvedIds, playerXP, onSelect, color, icon }: CaseSectionProps) {
  if (cases.length === 0) return null;
  return (
    <section className="cs-section">
      <div className="cs-section-header">
        <div>
          <h3 className="cs-section-title" style={{ color }}>
            {icon} {title}
          </h3>
          <p className="cs-section-sub">{subtitle}</p>
        </div>
        <span className="cs-section-count">
          {cases.filter(c => solvedIds.has(c.id)).length}/{cases.length} solved
        </span>
      </div>
      <div className="cs-grid">
        {cases.map((c, i) => (
          <CaseCard
            key={c.id}
            case_={c}
            isSolved={solvedIds.has(c.id)}
            isLocked={c.unlockRequirement > playerXP}
            onSelect={onSelect}
            animDelay={i * 50}
          />
        ))}
      </div>
    </section>
  );
}

interface CaseCardProps {
  case_: Case;
  isSolved: boolean;
  isLocked: boolean;
  onSelect: (c: Case) => void;
  animDelay: number;
}

function CaseCard({ case_: c, isSolved, isLocked, onSelect, animDelay }: CaseCardProps) {
  return (
    <div
      className={`cs-card ${isSolved ? 'cs-card-solved' : ''} ${isLocked ? 'cs-card-locked' : ''}`}
      onClick={() => !isLocked && onSelect(c)}
      style={{ animationDelay: `${animDelay}ms` }}
      id={`case-card-${c.id}`}
    >
      {isLocked && <div className="cs-lock-overlay">🔒</div>}
      <div className="cs-card-header">
        <div className="cs-card-number">{c.caseNumber}</div>
        <div className="cs-card-priority" style={{ background: PRIORITY_COLORS[c.priority] }} />
      </div>
      <div className="cs-card-icon">{CRIME_ICONS[c.crimeType] ?? '🔍'}</div>
      <h4 className="cs-card-title">{c.title}</h4>
      <p className="cs-card-subtitle">{c.subtitle}</p>
      <div className="cs-card-meta">
        <span className={`badge badge-${c.difficulty}`}>{c.difficulty}</span>
        <span className="cs-card-district">📍 {c.district}</span>
      </div>
      <div className="cs-card-sql">
        {c.sqlFocus.map(s => (
          <span key={s} className="chip">{s.replace(/_/g, ' ')}</span>
        ))}
      </div>
      <div className="cs-card-footer">
        {isSolved ? (
          <span className="badge badge-solved">✓ Solved</span>
        ) : isLocked ? (
          <span className="text-muted" style={{ fontSize: '0.78rem' }}>
            Requires {c.unlockRequirement} XP
          </span>
        ) : (
          <div className="cs-card-reward">
            <span>+{c.xpReward} XP</span>
            <span>🪙 {c.coinsReward}</span>
          </div>
        )}
      </div>
    </div>
  );
}
