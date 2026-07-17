import { useState } from 'react';
import type { Case, InvestigationState } from '../types/game';
import '../styles/interrogation.css';

interface Props {
  case_: Case;
  investigation: InvestigationState;
}

export default function EvidenceLocker({ case_: c, investigation }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  const unlockedIds = new Set(investigation.unlockedEvidence);
  const allEvidence = c.evidence;
  const selectedItem = allEvidence.find(e => e.id === selected);

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Evidence Grid */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h4 style={{ fontFamily: 'var(--font-serif)' }}>Evidence Locker</h4>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {unlockedIds.size}/{allEvidence.length} items unlocked
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.875rem' }}>
          {allEvidence.map(ev => {
            const isUnlocked = unlockedIds.has(ev.id);
            return (
              <div
                key={ev.id}
                onClick={() => isUnlocked && setSelected(ev.id)}
                id={`evidence-${ev.id}`}
                style={{
                  background: selected === ev.id ? 'rgba(201,168,76,0.08)' : 'var(--bg-card)',
                  border: `1px solid ${selected === ev.id ? 'var(--border-gold)' : isUnlocked ? 'var(--border)' : 'rgba(255,255,255,0.03)'}`,
                  borderRadius: 'var(--radius-lg)',
                  padding: '1rem',
                  cursor: isUnlocked ? 'pointer' : 'not-allowed',
                  opacity: isUnlocked ? 1 : 0.35,
                  transition: 'all var(--transition-base)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  textAlign: 'center',
                  transform: selected === ev.id ? 'translateY(-2px)' : 'none',
                }}
              >
                <span style={{ fontSize: '2.2rem' }}>{isUnlocked ? ev.icon : '🔒'}</span>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>{ev.name}</div>
                {isUnlocked && (
                  <span className={`badge ${getTypeBadge(ev.type)}`}>{ev.type}</span>
                )}
                {!isUnlocked && (
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-hint)' }}>Complete SQL steps to unlock</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Evidence Detail */}
      <div style={{ width: 280, flexShrink: 0, borderLeft: '1px solid var(--border)', background: 'var(--bg-secondary)', overflowY: 'auto', padding: '1.25rem' }}>
        {!selectedItem || !unlockedIds.has(selectedItem.id) ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            <span style={{ fontSize: '2rem' }}>📦</span>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>Select an unlocked evidence item to examine it</p>
          </div>
        ) : (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ fontSize: '3rem', textAlign: 'center' }}>{selectedItem.icon}</div>
            <h4 style={{ fontFamily: 'var(--font-serif)', textAlign: 'center' }}>{selectedItem.name}</h4>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Row label="Type" value={selectedItem.type} />
              <Row label="Found at" value={selectedItem.foundAt} />
            </div>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.875rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>Description</div>
              <p style={{ fontSize: '0.82rem', lineHeight: 1.7 }}>{selectedItem.description}</p>
            </div>
            {selectedItem.details && (
              <div style={{ background: 'rgba(201,168,76,0.05)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 'var(--radius-md)', padding: '0.875rem' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>🔑 Analysis</div>
                <p style={{ fontSize: '0.82rem', lineHeight: 1.7 }}>{selectedItem.details}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.35rem', gap: '0.5rem' }}>
      <span style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ color: 'var(--text-primary)', fontWeight: 500, textAlign: 'right', textTransform: 'capitalize' }}>{value}</span>
    </div>
  );
}

function getTypeBadge(type: string): string {
  const map: Record<string, string> = {
    weapon: 'badge-advanced',
    biological: 'badge-advanced',
    document: 'badge-beginner',
    digital: 'badge-intermediate',
    physical: 'badge-intermediate',
    financial: 'badge-intermediate',
  };
  return map[type] ?? '';
}
