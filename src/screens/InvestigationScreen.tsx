import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { getCaseById } from '../data/cases';
import SqlTerminal from '../components/SqlTerminal';
import SuspectBoard from '../components/SuspectBoard';
import EvidenceLocker from '../components/EvidenceLocker';
import DetectiveNotes from '../components/DetectiveNotes';
import EvidenceBoard from '../components/EvidenceBoard';
import FinalReport from '../components/FinalReport';
import CrimeScene from '../components/CrimeScene';
import '../styles/investigation.css';

type TabId = 'scene' | 'suspects' | 'evidence' | 'database' | 'notes' | 'board' | 'report';

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'scene', label: 'Crime Scene', icon: '🔦' },
  { id: 'suspects', label: 'Suspects', icon: '👤' },
  { id: 'evidence', label: 'Evidence', icon: '📦' },
  { id: 'database', label: 'SQL Terminal', icon: '💻' },
  { id: 'notes', label: 'My Notes', icon: '📓' },
  { id: 'board', label: 'Evidence Board', icon: '📌' },
  { id: 'report', label: 'File Report', icon: '📋' },
];

export default function InvestigationScreen() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const { investigation, activeCase, startInvestigation, exitInvestigation } = useGame();
  const [activeTab, setActiveTab] = useState<TabId>('scene');

  useEffect(() => {
    if (!caseId) return;
    if (!investigation || investigation.caseId !== caseId) {
      startInvestigation(caseId);
    }
  }, [caseId]);

  const c = activeCase || getCaseById(caseId ?? '');
  if (!c || !investigation) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ fontSize: '3rem' }}>🔍</div>
        <p style={{ color: 'var(--text-muted)' }}>Loading investigation...</p>
      </div>
    );
  }

  const currentStep = c.steps[investigation.currentStepIndex];
  const completedSteps = investigation.completedSteps;


  return (
    <div className="inv-screen">
      {/* Top Bar */}
      <header className="inv-header">
        <div className="inv-header-left">
          <button className="btn btn-ghost btn-sm" onClick={() => { exitInvestigation(); navigate('/cases'); }}>
            ← Cases
          </button>
          <div className="inv-case-info">
            <span className="inv-case-number">{c.caseNumber}</span>
            <span className="inv-case-title">{c.title}</span>
          </div>
          <span className={`badge badge-${c.difficulty}`}>{c.difficulty}</span>
          <span className="inv-district">📍 {c.district}</span>
        </div>
        <div className="inv-header-right">
          <div className="inv-step-tracker">
            {c.steps.map((step, i) => (
              <div
                key={step.id}
                className={`inv-step-dot ${completedSteps.includes(i) ? 'done' : i === investigation.currentStepIndex ? 'active' : ''}`}
                title={step.title}
              />
            ))}
          </div>
          <div className="inv-progress-text">
            Step {Math.min(investigation.currentStepIndex + 1, c.steps.length)}/{c.steps.length}
          </div>
          <div className="inv-hints-left">
            💡 {Math.max(0, 3 - investigation.hintsUsed)} hints left
          </div>
          <div className="inv-xp-badge">+{c.xpReward} XP</div>
        </div>
      </header>

      {/* Step Banner */}
      {currentStep && !completedSteps.includes(investigation.currentStepIndex) && (
        <div className="inv-step-banner">
          <span className="inv-step-icon">🎯</span>
          <div>
            <div className="inv-step-title">Step {investigation.currentStepIndex + 1}: {currentStep.title}</div>
            <div className="inv-step-desc">{currentStep.description}</div>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="inv-layout">
        {/* Sidebar: Briefing + Clues */}
        <aside className="inv-sidebar">
          <div className="inv-case-file">
            <div className="inv-file-header">
              <span>📁</span>
              <h4>Case File</h4>
            </div>
            <div className="inv-file-rows">
              <div className="inv-file-row">
                <span>Crime Type</span>
                <span>{c.crimeType.replace(/_/g, ' ')}</span>
              </div>
              <div className="inv-file-row">
                <span>Date</span>
                <span>{c.date}</span>
              </div>
              <div className="inv-file-row">
                <span>Location</span>
                <span>{c.location.split(',')[0]}</span>
              </div>
              <div className="inv-file-row">
                <span>Officer</span>
                <span>{c.assignedOfficer}</span>
              </div>
              <div className="inv-file-row">
                <span>Priority</span>
                <span className={`priority-${c.priority}`}>{c.priority.toUpperCase()}</span>
              </div>
              <div className="inv-file-row">
                <span>SQL Focus</span>
                <span>{c.sqlFocus.map(s => s.replace(/_/g, ' ')).join(', ')}</span>
              </div>
            </div>
          </div>

          <div className="inv-briefing">
            <div className="inv-briefing-label">📋 Briefing</div>
            <p>{c.narrative.briefing}</p>
          </div>

          <div className="inv-notes-sidebar">
            <div className="inv-notes-label">🗒️ Detective Notes</div>
            {c.narrative.detectiveNotes.map((note, i) => (
              <div key={i} className="inv-note-item">
                <span>•</span>
                <span>{note}</span>
              </div>
            ))}
          </div>

          {/* Witness List */}
          {c.witnesses.length > 0 && (
            <div className="inv-witnesses">
              <div className="inv-witnesses-label">🗣️ Witnesses</div>
              {c.witnesses.map(w => (
                <div key={w.id} className="inv-witness-card">
                  <div className="inv-witness-name">{w.name}</div>
                  <div className="inv-witness-role">{w.occupation}</div>
                  <div className="inv-witness-statement">"{w.statement.slice(0, 80)}..."</div>
                  <div className="inv-witness-reliability">
                    Reliability: {'★'.repeat(Math.round(w.reliabilityScore / 2))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Main Panel */}
        <main className="inv-main">
          {/* Tabs */}
          <div className="inv-tabs-wrapper">
            <div className="tabs inv-tabs">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                  id={`tab-${tab.id}`}
                >
                  <span>{tab.icon}</span>
                  <span className="tab-label">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="inv-tab-content">
            {activeTab === 'scene' && (
              <CrimeScene case_={c} investigation={investigation} />
            )}
            {activeTab === 'suspects' && (
              <SuspectBoard
                case_={c}
                investigation={investigation}
              />
            )}
            {activeTab === 'evidence' && (
              <EvidenceLocker case_={c} investigation={investigation} />
            )}
            {activeTab === 'database' && (
              <SqlTerminal
                case_={c}
                investigation={investigation}
                onSwitchTab={setActiveTab}
              />
            )}
            {activeTab === 'notes' && (
              <DetectiveNotes investigation={investigation} case_={c} />
            )}
            {activeTab === 'board' && (
              <EvidenceBoard investigation={investigation} case_={c} />
            )}
            {activeTab === 'report' && (
              <FinalReport case_={c} investigation={investigation} onNavigateCases={() => { exitInvestigation(); navigate('/cases'); }} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
