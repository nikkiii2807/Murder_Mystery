import type { Case, InvestigationState } from '../types/game';

interface Props {
  investigation: InvestigationState;
  case_: Case;
}

export default function DetectiveNotes({ investigation, case_: c }: Props) {
  return (
    <div style={{ height: '100%', display: 'flex', overflow: 'hidden' }}>
      {/* Notebook pages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', background: '#f5f0e8', position: 'relative' }}>
        {/* Notebook lines */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, rgba(0,0,0,0.06) 31px, rgba(0,0,0,0.06) 32px)',
          backgroundSize: '100% 32px',
          backgroundPositionY: '8px',
          pointerEvents: 'none',
        }} />
        {/* Red margin line */}
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: 72, width: 1, background: 'rgba(204,51,51,0.25)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', paddingLeft: '3rem', maxWidth: 620 }}>
          <div style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 900, color: '#2a1a0a', marginBottom: '0.5rem', borderBottom: '2px solid rgba(0,0,0,0.15)', paddingBottom: '0.5rem' }}>
            🗒️ Detective's Notebook
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#7a6a5a', marginBottom: '1.5rem' }}>
            Case: {c.caseNumber} — {c.title}
          </div>

          {investigation.notebookEntries.length === 0 ? (
            <p style={{ color: '#9a8a7a', fontStyle: 'italic', fontSize: '0.9rem' }}>
              No entries yet. Run SQL queries to unlock clues.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {investigation.notebookEntries.map((entry, i) => (
                <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '1rem', flexShrink: 0, marginTop: 2 }}>{entry.icon}</span>
                  <div>
                    <div style={{ fontFamily: 'Georgia, serif', fontSize: '0.9rem', color: '#2a1a0a', lineHeight: 1.8 }}>
                      {entry.text}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: '#9a8a7a', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Clues checklist */}
          <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px dashed rgba(0,0,0,0.15)' }}>
            <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '0.9rem', fontWeight: 700, color: '#2a1a0a', marginBottom: '0.75rem' }}>
              Key Facts:
            </div>
            {c.narrative.detectiveNotes.map((note, i) => {
              const isDone = investigation.completedSteps.length > i;
              return (
                <div key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '0.375rem' }}>
                  <span style={{ color: isDone ? '#2d9e5f' : '#9a8a7a', fontWeight: 700, flexShrink: 0 }}>
                    {isDone ? '✓' : '○'}
                  </span>
                  <span style={{ fontFamily: 'Georgia, serif', fontSize: '0.85rem', color: isDone ? '#2a1a0a' : '#7a6a5a', textDecoration: isDone ? 'none' : 'none', lineHeight: 1.6 }}>
                    {note}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Query History Sidebar */}
      <div style={{ width: 260, flexShrink: 0, borderLeft: '1px solid var(--border)', background: 'var(--bg-secondary)', overflowY: 'auto', padding: '1rem' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
          Query History ({investigation.queryHistory.length})
        </div>
        {investigation.queryHistory.length === 0 ? (
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No queries run yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
            {investigation.queryHistory.map((h, i) => (
              <div key={i} style={{
                padding: '0.5rem',
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${h.success ? 'var(--border)' : 'rgba(204,51,51,0.2)'}`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                  <span style={{ fontSize: '0.65rem', color: h.success ? 'var(--terminal-green)' : 'var(--terminal-red)' }}>
                    {h.success ? '✓' : '✗'} {h.rowCount} rows
                  </span>
                  <span style={{ fontSize: '0.62rem', color: 'var(--text-hint)' }}>
                    {new Date(h.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <code style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {h.query.slice(0, 50)}{h.query.length > 50 ? '...' : ''}
                </code>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
