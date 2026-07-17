import { useState } from 'react';
import type { Case, InvestigationState } from '../types/game';
import '../styles/crimescene.css';

interface Props {
  case_: Case;
  investigation: InvestigationState;
}

interface SceneObject {
  id: string;
  label: string;
  icon: string;
  x: string;
  y: string;
  type: string;
  description: string;
  details?: string;
  isEvidence?: boolean;
}

export default function CrimeScene({ case_: c, investigation }: Props) {
  const [selectedObjectId, setSelectedObjectId] = useState<string>('cib_brief');

  // Core static terminals/notes always present
  const staticObjects: SceneObject[] = [
    {
      id: 'cib_brief',
      label: 'CIB Dossier',
      icon: '📂',
      x: '50%',
      y: '22%',
      type: 'Case File',
      description: 'Official Crime Investigation Bureau briefing and incident notes.',
      details: c.narrative.briefing,
    },
    {
      id: 'cctv_term',
      label: 'CCTV Terminal',
      icon: '📹',
      x: '80%',
      y: '30%',
      type: 'Terminal',
      description: 'Connected to the local CCTV archives. Queries can be written in the SQL Terminal tab to pull logs.',
      details: 'Timestamp logs and movement records are seeded into the database.',
    },
    {
      id: 'scene_notes',
      label: 'Forensic Clipboard',
      icon: '📋',
      x: '50%',
      y: '72%',
      type: 'Notes',
      description: 'Initial notes taken by the lead officer at the scene of the crime.',
      details: c.narrative.sceneDescription,
    },
  ];

  // Distribute unlocked evidence dynamically on the blueprint grid
  const evidencePositions = [
    { x: '20%', y: '40%' },
    { x: '35%', y: '65%' },
    { x: '65%', y: '45%' },
    { x: '82%', y: '70%' },
    { x: '18%', y: '75%' },
  ];

  const unlockedEvidence = c.evidence.filter(e =>
    investigation.unlockedEvidence.includes(e.id)
  );

  const evidenceObjects: SceneObject[] = unlockedEvidence.map((ev, index) => {
    const pos = evidencePositions[index % evidencePositions.length];
    return {
      id: ev.id,
      label: ev.name,
      icon: ev.icon,
      x: pos.x,
      y: pos.y,
      type: `${ev.type.toUpperCase()} EVIDENCE`,
      description: ev.description,
      details: ev.details || 'Awaiting further laboratory examination.',
      isEvidence: true,
    };
  });

  const allObjects = [...staticObjects, ...evidenceObjects];
  const selectedObject = allObjects.find(obj => obj.id === selectedObjectId) || staticObjects[0];

  const handleSelectObject = (id: string) => {
    setSelectedObjectId(id);
  };

  return (
    <div className="crimescene-container animate-fade-in">
      {/* Left Column: Officer Dossier Panel */}
      <aside className="crimescene-sidebar">
        {/* Officer Header Info */}
        <div style={{ background: 'rgba(201, 168, 76, 0.04)', border: '1px solid rgba(201, 168, 76, 0.15)', borderRadius: 'var(--radius-md)', padding: '0.75rem', fontSize: '0.78rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ color: 'var(--text-muted)' }}>Assigned Officer:</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{c.assignedOfficer}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Priority Level:</span>
            <span style={{ color: c.priority === 'critical' || c.priority === 'high' ? 'var(--red-light)' : 'var(--gold)', fontWeight: 600, textTransform: 'uppercase' }}>
              {c.priority}
            </span>
          </div>
        </div>

        {/* Officer To-Do List */}
        <div>
          <div className="crimescene-section-title">
            <span>📋</span> Active Objectives
          </div>
          <div className="officer-todo-list">
            {c.steps.map((step, idx) => {
              const isCompleted = investigation.completedSteps.includes(idx);
              const isActive = idx === investigation.currentStepIndex;
              const isLocked = idx > investigation.currentStepIndex;

              let statusClass = 'locked';
              if (isCompleted) statusClass = 'completed';
              else if (isActive) statusClass = 'active';

              return (
                <div key={step.id} className={`todo-item ${statusClass}`}>
                  <div className="todo-checkbox">
                    {isCompleted ? '✓' : isLocked ? '🔒' : '▶'}
                  </div>
                  <div>
                    <div className="todo-title">
                      {idx + 1}. {step.title}
                    </div>
                    {!isLocked && <div className="todo-desc">{step.description}</div>}
                    {isLocked && <div className="todo-desc" style={{ fontStyle: 'italic' }}>Objective Classified</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Forensics Inspector Panel */}
        <div>
          <div className="crimescene-section-title">
            <span>🔬</span> Forensic Inspector
          </div>
          <div className="forensics-inspector">
            {selectedObject ? (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                <div className="inspector-header">
                  <div className="inspector-icon-box">
                    {selectedObject.icon}
                  </div>
                  <div>
                    <span className="inspector-label">{selectedObject.type}</span>
                    <h4 className="inspector-name">{selectedObject.label}</h4>
                  </div>
                </div>
                <div className="inspector-details">
                  <div style={{ fontWeight: 600, fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '3px' }}>SUMMARY:</div>
                  {selectedObject.description}
                </div>
                {selectedObject.details && (
                  <div className="inspector-details" style={{ background: 'rgba(0,0,0,0.2)', padding: '0.625rem', border: '1px solid rgba(255, 255, 255, 0.02)', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.72rem', color: 'var(--gold)', marginBottom: '3px' }}>ANALYSIS/LOGS:</div>
                    {selectedObject.details}
                  </div>
                )}
              </div>
            ) : (
              <div className="inspector-empty">
                <span>🔍</span>
                <p>Click a sonar radar ping on the blueprint to inspect evidence.</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Right Column: Blueprint Main View */}
      <main className="crimescene-blueprint-area">
        <div className="blueprint-canvas">
          <div className="blueprint-grid" />

          {/* Technical drafting lines and background rooms */}
          <div className="room-boundary" style={{ left: '10%', top: '15%', width: '35%', height: '35%' }}>
            <span className="room-label">Exhibit Gallery</span>
          </div>
          <div className="room-boundary" style={{ left: '55%', top: '15%', width: '35%', height: '40%' }}>
            <span className="room-label">Access Corridor</span>
          </div>
          <div className="room-boundary" style={{ left: '10%', top: '60%', width: '40%', height: '30%' }}>
            <span className="room-label">Security Station</span>
          </div>

          {/* Blueprint Title overlay */}
          <div style={{
            position: 'absolute', top: '1.25rem', left: '1.5rem',
            fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
            color: 'rgba(30, 144, 255, 0.5)', pointerEvents: 'none',
          }}>
            <div>PROJECT: {c.caseNumber} - SCENE LAYOUT</div>
            <div>LOCATION: {c.location.toUpperCase()}</div>
            <div>SCALE: 1:50 | DEPT: CIB FORENSICS</div>
          </div>

          {/* Render hot-spots */}
          {allObjects.map(obj => {
            const isSelected = obj.id === selectedObjectId;
            return (
              <button
                key={obj.id}
                className={`blueprint-hotspot ${isSelected ? 'active' : ''}`}
                style={{ left: obj.x, top: obj.y }}
                onClick={() => handleSelectObject(obj.id)}
                title={obj.label}
                id={`blueprint-spot-${obj.id}`}
              >
                <div className="radar-ring" />
                <div className="radar-crosshair">
                  {obj.icon}
                </div>
              </button>
            );
          })}

          {/* Blueprint Legend */}
          <div className="blueprint-legend">
            <div className="legend-item">
              <span className="legend-dot" style={{ background: 'var(--gold)' }} />
              <span>Static Marker</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot" style={{ background: 'var(--blue)' }} />
              <span>Active Evidence ({unlockedEvidence.length})</span>
            </div>
          </div>

          {/* Technical Stamp */}
          <div className="technical-stamp">
            RAVENWOOD CRIME INVESTIGATION BUREAU<br />
            FORENSIC SURVEY DEPT • CERTIFIED SCENE BLUEPRINT<br />
            STATUS: ACTIVE INVESTIGATION
          </div>
        </div>

        {/* Top Floating Badge */}
        <div style={{
          position: 'absolute', top: '2rem', right: '2rem',
          background: 'rgba(5, 11, 20, 0.85)', backdropFilter: 'blur(8px)',
          border: '1px solid rgba(30, 144, 255, 0.2)', borderRadius: 'var(--radius-md)',
          padding: '0.5rem 0.875rem', fontSize: '0.78rem', color: 'var(--text-secondary)',
          display: 'flex', alignItems: 'center', gap: '0.5rem', zIndex: 5,
        }}>
          <span>🔦</span>
          <span>Interactive Scene Blueprint. Click radar rings to investigate.</span>
        </div>
      </main>
    </div>
  );
}
