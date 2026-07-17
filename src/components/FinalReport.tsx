import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Case, InvestigationState } from '../types/game';
import { useGame } from '../context/GameContext';

interface Props {
  case_: Case;
  investigation: InvestigationState;
  onNavigateCases: () => void;
}

export default function FinalReport({ case_: c, investigation, onNavigateCases }: Props) {
  const { solveCase } = useGame();
  const navigate = useNavigate();
  const [selectedCulprit, setSelectedCulprit] = useState<string | null>(null);
  const [motive, setMotive] = useState('');
  const [selectedEvidence, setSelectedEvidence] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null);
  const [showResolution, setShowResolution] = useState(false);

  const allStepsDone = investigation.completedSteps.length >= c.steps.length;
  const unlockedEvidence = c.evidence.filter(e => investigation.unlockedEvidence.includes(e.id));

  const toggleEvidence = (id: string) => {
    setSelectedEvidence(prev =>
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    if (!selectedCulprit) return;
    setSubmitted(true);
    const correct = solveCase(selectedCulprit);
    setResult(correct ? 'correct' : 'wrong');
    if (correct) {
      setTimeout(() => setShowResolution(true), 1500);
    }
  };

  if (showResolution) {
    return (
      <div style={{ height: '100%', overflowY: 'auto', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
        <div className="animate-fade-in-scale" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '0.5rem' }}>🏆</div>
          <h2 style={{ fontFamily: 'var(--font-serif)', color: 'var(--gold)' }}>Case Solved!</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>+{c.xpReward} XP • 🪙 {c.coinsReward} Coins</p>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, rgba(201,168,76,0.08), rgba(201,168,76,0.02))',
          border: '1px solid var(--border-gold)',
          borderRadius: 'var(--radius-xl)',
          padding: '1.5rem',
          maxWidth: 600, width: '100%',
        }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.875rem' }}>
            📋 Case Resolution
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.8, fontStyle: 'italic' }}>
            {c.narrative.resolution}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn btn-primary btn-lg" onClick={onNavigateCases}>
            📁 Back to Cases
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/profile')}>
            👤 View Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: '1.5rem' }}>
      <div style={{ maxWidth: 700 }}>
        {/* Header */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', marginBottom: '0.375rem' }}>📋 Final Investigation Report</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Case {c.caseNumber}: {c.title}
          </p>
        </div>

        {/* Warning if not all steps done */}
        {!allStepsDone && (
          <div style={{
            background: 'rgba(204,51,51,0.08)', border: '1px solid rgba(204,51,51,0.3)',
            borderRadius: 'var(--radius-md)', padding: '0.875rem 1rem',
            marginBottom: '1.25rem', display: 'flex', gap: '0.625rem',
            fontSize: '0.85rem', color: 'var(--red-light)',
          }}>
            <span>⚠️</span>
            <span>You haven't completed all SQL steps yet. Complete them first for the best results.</span>
          </div>
        )}

        {/* Culprit Selection */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.875rem' }}>
            Step 1: Identify the Culprit *
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {c.suspects.map(s => (
              <button
                key={s.id}
                onClick={() => !submitted && setSelectedCulprit(s.id)}
                disabled={submitted}
                id={`report-culprit-${s.id}`}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.875rem',
                  padding: '0.875rem 1rem',
                  background: selectedCulprit === s.id ? 'rgba(201,168,76,0.08)' : 'var(--bg-secondary)',
                  border: `2px solid ${selectedCulprit === s.id ? 'var(--gold)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-md)',
                  cursor: submitted ? 'not-allowed' : 'pointer',
                  textAlign: 'left',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <span style={{ fontSize: '1.5rem' }}>{s.avatar}</span>
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{s.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{s.occupation}</div>
                </div>
                {selectedCulprit === s.id && (
                  <span style={{ marginLeft: 'auto', color: 'var(--gold)' }}>✓</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Motive */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.875rem' }}>
            Step 2: Explain the Motive (Optional)
          </div>
          <textarea
            disabled={submitted}
            value={motive}
            onChange={e => setMotive(e.target.value)}
            placeholder="Why did the suspect commit this crime? What was their motive?"
            style={{
              width: '100%', minHeight: 100,
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.875rem',
              padding: '0.75rem',
              resize: 'vertical',
              lineHeight: 1.6,
            }}
          />
        </div>

        {/* Evidence Selection */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.875rem' }}>
            Step 3: Select Key Evidence
          </div>
          {unlockedEvidence.length === 0 ? (
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
              No evidence unlocked yet. Complete SQL steps to unlock evidence.
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {unlockedEvidence.map(ev => (
                <button
                  key={ev.id}
                  disabled={submitted}
                  onClick={() => toggleEvidence(ev.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.375rem',
                    padding: '0.375rem 0.75rem',
                    background: selectedEvidence.includes(ev.id) ? 'rgba(201,168,76,0.1)' : 'var(--bg-secondary)',
                    border: `1px solid ${selectedEvidence.includes(ev.id) ? 'var(--border-gold)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-full)',
                    cursor: submitted ? 'default' : 'pointer',
                    fontSize: '0.78rem',
                    color: selectedEvidence.includes(ev.id) ? 'var(--gold)' : 'var(--text-secondary)',
                    transition: 'all var(--transition-fast)',
                  }}
                  id={`report-evidence-${ev.id}`}
                >
                  <span>{ev.icon}</span>
                  <span>{ev.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        {result === 'correct' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', background: 'rgba(45,158,95,0.1)', border: '1px solid rgba(45,158,95,0.3)', borderRadius: 'var(--radius-lg)', marginBottom: '1rem', color: 'var(--green-light)' }}>
            <span style={{ fontSize: '1.5rem' }}>✅</span>
            <div>
              <div style={{ fontWeight: 700 }}>Correct! The case is solved.</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.8 }}>+{c.xpReward} XP and 🪙 {c.coinsReward} coins earned!</div>
            </div>
          </div>
        )}

        {result === 'wrong' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', background: 'rgba(204,51,51,0.08)', border: '1px solid rgba(204,51,51,0.3)', borderRadius: 'var(--radius-lg)', marginBottom: '1rem', color: 'var(--red-light)' }}>
            <span style={{ fontSize: '1.5rem' }}>❌</span>
            <div>
              <div style={{ fontWeight: 700 }}>Incorrect. The evidence points elsewhere.</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.8 }}>Review the SQL results and try again.</div>
            </div>
          </div>
        )}

        <button
          className="btn btn-primary btn-lg w-full"
          disabled={!selectedCulprit || submitted}
          onClick={handleSubmit}
          id="btn-submit-report"
        >
          {submitted && result === 'correct' ? '✅ Report Submitted' : submitted && result === 'wrong' ? '❌ Incorrect — Try Again' : '🔒 Submit Final Report'}
        </button>
        {submitted && result === 'wrong' && (
          <button className="btn btn-ghost w-full" style={{ marginTop: '0.5rem' }} onClick={() => { setSubmitted(false); setResult(null); setSelectedCulprit(null); }}>
            Reconsider Findings
          </button>
        )}
      </div>
    </div>
  );
}
