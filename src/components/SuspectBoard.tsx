import { useState } from 'react';
import type { Case, InvestigationState } from '../types/game';
import Interrogation from './Interrogation';

interface Props {
  case_: Case;
  investigation: InvestigationState;
}

export default function SuspectBoard({ case_: c, investigation }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [interrogating, setInterrogating] = useState(false);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setInterrogating(false);
  };

  const selected = c.suspects.find(s => s.id === selectedId);
  const isDialogueUnlocked = selected
    ? investigation.unlockedDialogues.includes(selected.id) ||
      selected.dialogues.some(d => investigation.completedSteps.includes(parseInt(d.triggeredBy.replace('step_', '')) - 1))
    : false;

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Suspect List */}
      <div style={{
        width: 220,
        flexShrink: 0,
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
        overflowY: 'auto',
        padding: '0.75rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
      }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.25rem' }}>
          {c.suspects.length} Suspects
        </div>
        {c.suspects.map(s => (
          <button
            key={s.id}
            onClick={() => handleSelect(s.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.625rem',
              padding: '0.625rem',
              background: selectedId === s.id ? 'rgba(201,168,76,0.08)' : 'var(--bg-card)',
              border: `1px solid ${selectedId === s.id ? 'var(--border-gold)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all var(--transition-fast)',
            }}
            id={`suspect-btn-${s.id}`}
          >
            <span style={{ fontSize: '1.5rem' }}>{s.avatar}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.occupation}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Suspect Detail */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
        {!selected ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '3rem' }}>👤</span>
            <p>Select a suspect to view their profile</p>
          </div>
        ) : interrogating ? (
          <Interrogation
            suspect={selected}
            investigation={investigation}
            onBack={() => setInterrogating(false)}
          />
        ) : (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 640 }}>
            {/* Profile Header */}
            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
              <div style={{
                width: 80, height: 80, background: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-lg)', border: '2px solid var(--border-gold)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2.5rem', flexShrink: 0,
              }}>
                {selected.avatar}
              </div>
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif)', marginBottom: '0.25rem' }}>{selected.name}</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{selected.occupation}</div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Age: {selected.age}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Financial: {selected.financialStatus}</span>
                  {selected.vehicle && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>🚗 {selected.vehicle}</span>}
                </div>
              </div>
            </div>

            {/* Info Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <InfoCard icon="📝" title="Description" text={selected.description} />
              <InfoCard icon="🛡️" title="Alibi" text={selected.alibi} />
            </div>

            {selected.criminalHistory.length > 0 && (
              <div style={{ background: 'rgba(204,51,51,0.06)', border: '1px solid rgba(204,51,51,0.2)', borderRadius: 'var(--radius-md)', padding: '0.875rem' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--red-light)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>
                  ⚠️ Criminal History
                </div>
                {selected.criminalHistory.map((h, i) => (
                  <div key={i} style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>• {h}</div>
                ))}
              </div>
            )}

            {selected.relationships.length > 0 && (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.875rem' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>
                  🔗 Relationships
                </div>
                {selected.relationships.map((r, i) => (
                  <div key={i} style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{r.person}</span> — {r.type}
                  </div>
                ))}
              </div>
            )}

            {/* Interrogation button */}
            {isDialogueUnlocked ? (
              <button
                className="btn btn-primary"
                onClick={() => setInterrogating(true)}
                id={`btn-interrogate-${selected.id}`}
              >
                💬 Interrogate {selected.name.split(' ')[0]}
              </button>
            ) : (
              <div style={{
                padding: '0.875rem',
                background: 'var(--bg-card)',
                border: '1px dashed var(--border)',
                borderRadius: 'var(--radius-md)',
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: '0.82rem',
              }}>
                🔒 Interrogation unlocks after completing relevant SQL steps
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoCard({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.875rem' }}>
      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
        {icon} {title}
      </div>
      <p style={{ fontSize: '0.82rem', lineHeight: 1.6 }}>{text}</p>
    </div>
  );
}
