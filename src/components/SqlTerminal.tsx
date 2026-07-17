import { useState, useEffect, useCallback } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { sql } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import { useGame, gameDbRef } from '../context/GameContext';
import {
  createCaseDatabase,
  executeQuery,
  validateResult,
} from '../engine/SqlEngine';
import { isFindingSemanticallyAcceptable } from '../engine/findingMatch';
import type { Case, InvestigationState, QueryResult } from '../types/game';
import '../styles/terminal.css';

interface Props {
  case_: Case;
  investigation: InvestigationState;
  onSwitchTab?: (tabId: 'scene' | 'suspects' | 'evidence' | 'database' | 'notes' | 'board' | 'report') => void;
}

type HintLevel = 0 | 1 | 2 | 3;

export default function SqlTerminal({ case_: c, investigation, onSwitchTab }: Props) {
  const { completeStep, addNotebookEntry, unlockEvidence, addQueryToHistory, useHint } = useGame();

  const [query, setQuery] = useState('');
  const [result, setResult] = useState<QueryResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [validationMessage, setValidationMessage] = useState<{ text: string; passed: boolean } | null>(null);
  const [hintLevel, setHintLevel] = useState<HintLevel>(0);
  const [showHint, setShowHint] = useState(false);
  const [stepJustCompleted, setStepJustCompleted] = useState(false);
  const [selectedTable, setSelectedTable] = useState<string>(c.database.tables[0]?.name ?? '');
  const [schemaOpen, setSchemaOpen] = useState(true);

  // New Key Findings state variables
  const [sqlResultCorrect, setSqlResultCorrect] = useState(false);
  const [keyFindings, setKeyFindings] = useState('');
  const [findingsValidated, setFindingsValidated] = useState(false);
  const [findingsErrorMessage, setFindingsErrorMessage] = useState<string | null>(null);

  const currentStep = c.steps[investigation.currentStepIndex];
  const hintsRemaining = Math.max(0, 3 - investigation.hintsUsed);
  const isAllDone = investigation.completedSteps.length >= c.steps.length;

  // Ensure DB exists (fallback if context hasn't created it yet)
  useEffect(() => {
    if (!gameDbRef.current) {
      try {
        gameDbRef.current = createCaseDatabase(c.database.schema, c.database.seed);
      } catch (e) {
        console.warn('DB not ready yet:', e);
      }
    }
  }, [c]);

  // Reset state on step change
  useEffect(() => {
    setQuery('');
    setResult(null);
    setValidationMessage(null);
    setHintLevel(0);
    setShowHint(false);
    setStepJustCompleted(false);
    setSqlResultCorrect(false);
    setKeyFindings('');
    setFindingsValidated(false);
    setFindingsErrorMessage(null);
  }, [investigation.currentStepIndex]);

  const handleRun = useCallback(async () => {
    if (!query.trim() || !gameDbRef.current || isRunning) return;
    setIsRunning(true);
    setValidationMessage(null);

    await new Promise(r => setTimeout(r, 200)); // brief "loading" feel

    const res = executeQuery(gameDbRef.current, query);
    setResult(res);

    addQueryToHistory({
      query,
      success: !res.error,
      rowCount: res.rowCount,
    });

    if (!res.error && currentStep && !investigation.completedSteps.includes(investigation.currentStepIndex)) {
      const validation = validateResult(res, {
        type: currentStep.validationType,
        target: currentStep.validationTarget,
      });

      if (validation.passed) {
        setSqlResultCorrect(true);
        setValidationMessage({
          text: "SQL Query validated successfully! Now study the table output and enter your findings below.",
          passed: true,
        });
      } else {
        setSqlResultCorrect(false);
        setValidationMessage({ text: validation.message, passed: false });
      }
    }

    setIsRunning(false);
  }, [query, isRunning, currentStep, investigation, addQueryToHistory]);

  const handleVerifyFindings = () => {
    if (!currentStep) return;
    // One semantic rule for every case: accept the finding if it matches the
    // expected value, references real values from the result table, or captures
    // the meaning of the step's clue.
    const resultCells = result ? result.rows.flat() : [];
    const accepted = isFindingSemanticallyAcceptable(
      keyFindings,
      currentStep.validationTarget,
      resultCells,
      currentStep.revealedClue
    );

    if (accepted) {
      setFindingsValidated(true);
      setFindingsErrorMessage(null);
      setStepJustCompleted(true);

      // Perform locks and unlocks now
      if (currentStep.unlocksEvidence) {
        currentStep.unlocksEvidence.forEach(eid => unlockEvidence(eid));
      }
      addNotebookEntry({
        text: currentStep.revealedClue,
        icon: '🔑',
      });
      if (currentStep.unlocksDialogue) {
        addNotebookEntry({
          text: `New dialogue available with ${currentStep.unlocksDialogue.replace(/_/g, ' ')} — interrogate them!`,
          icon: '💬',
        });
      }
    } else {
      setFindingsErrorMessage("Incorrect findings. Take a closer look at the query results table above.");
    }
  };

  const handleAutoReveal = () => {
    if (!currentStep) return;
    setKeyFindings(currentStep.validationTarget);
    setFindingsValidated(true);
    setFindingsErrorMessage(null);
    setStepJustCompleted(true);

    if (currentStep.unlocksEvidence) {
      currentStep.unlocksEvidence.forEach(eid => unlockEvidence(eid));
    }
    addNotebookEntry({
      text: currentStep.revealedClue,
      icon: '🔑',
    });
    if (currentStep.unlocksDialogue) {
      addNotebookEntry({
        text: `New dialogue available with ${currentStep.unlocksDialogue.replace(/_/g, ' ')} — interrogate them!`,
        icon: '💬',
      });
    }
  };

  const handleProceed = () => {
    if (!currentStep) return;
    completeStep(investigation.currentStepIndex);
    // Reset all state for the next step
    setSqlResultCorrect(false);
    setKeyFindings('');
    setFindingsValidated(false);
    setStepJustCompleted(false);
    setResult(null);
    setValidationMessage(null);
  };

  const handleHint = () => {
    if (hintsRemaining <= 0 || !currentStep) return;
    useHint();
    const nextLevel = Math.min(3, hintLevel + 1) as HintLevel;
    setHintLevel(nextLevel);
    setShowHint(true);
  };

  const getHintText = (): string => {
    if (!currentStep) return '';
    if (hintLevel === 1) return currentStep.hint1;
    if (hintLevel === 2) return currentStep.hint2;
    return currentStep.hint3;
  };

  const selectedTableInfo = c.database.tables.find(t => t.name === selectedTable);

  return (
    <div className="terminal-container">
      <div className="terminal-layout">
        {/* Left: Schema Browser */}
        <div className={`terminal-schema ${schemaOpen ? 'open' : 'collapsed'}`}>
          <div className="schema-header" onClick={() => setSchemaOpen(p => !p)}>
            <span>🗃️ Database Schema</span>
            <span className="schema-toggle">{schemaOpen ? '◀' : '▶'}</span>
          </div>
          {schemaOpen && (
            <div className="schema-body">
              <div className="schema-tables">
                {c.database.tables.map(t => (
                  <button
                    key={t.name}
                    className={`schema-table-btn ${selectedTable === t.name ? 'active' : ''}`}
                    onClick={() => setSelectedTable(t.name)}
                  >
                    📋 {t.name}
                  </button>
                ))}
              </div>
              {selectedTableInfo && (
                <div className="schema-columns">
                  <div className="schema-table-name">{selectedTableInfo.name}</div>
                  <div className="schema-desc">{selectedTableInfo.description}</div>
                  <div className="schema-col-list">
                    {selectedTableInfo.columns.map(col => (
                      <div key={col.name} className="schema-col">
                        <div className="schema-col-name">
                          <span className="schema-col-type">{col.type}</span>
                          {col.name}
                        </div>
                        <div className="schema-col-desc">{col.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Editor + Results */}
        <div className="terminal-main">
          {/* Step prompt */}
          {currentStep && !isAllDone && (
            <div className="terminal-prompt">
              <div className="terminal-prompt-label">
                🎯 Step {investigation.currentStepIndex + 1}: {currentStep.title}
              </div>
              <div className="terminal-prompt-text">{currentStep.queryPrompt}</div>
            </div>
          )}

          {isAllDone && (
            <div className="terminal-allsteps-done animate-fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem', background: 'rgba(46, 204, 113, 0.08)', border: '1px solid rgba(46, 204, 113, 0.25)', borderRadius: 'var(--radius-lg)', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <span style={{ fontSize: '2rem' }}>🎉</span>
                <div>
                  <div className="terminal-done-title" style={{ fontWeight: 800, color: 'var(--green-light)', fontSize: '1rem' }}>All SQL Objectives Completed!</div>
                  <div className="terminal-done-sub" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    You have unlocked all database clues. Now go to the suspects board to interrogate them and identify the culprit!
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  className="btn btn-primary"
                  onClick={() => onSwitchTab?.('suspects')}
                  style={{ whiteSpace: 'nowrap' }}
                  id="btn-go-to-suspects"
                >
                  👤 Interrogate Suspects
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => onSwitchTab?.('report')}
                  style={{ whiteSpace: 'nowrap', borderColor: 'var(--border)' }}
                  id="btn-go-to-report"
                >
                  📋 File Final Report
                </button>
              </div>
            </div>
          )}

          {/* Code Editor */}
          <div className="terminal-editor-wrapper">
            <div className="terminal-editor-label">
              <span>SQL Terminal</span>
              <span className="terminal-db-name">📁 {c.id.replace('_', ' ').toUpperCase()} Database</span>
            </div>
            <CodeMirror
              value={query}
              height="200px"
              theme={oneDark}
              extensions={[sql()]}
              onChange={v => setQuery(v)}
              className="terminal-editor"
              basicSetup={{
                lineNumbers: true,
                highlightActiveLine: true,
                autocompletion: true,
                foldGutter: false,
              }}
              placeholder="-- Write your SQL query here..."
            />
            <div className="terminal-actions">
              <button
                className="btn btn-primary terminal-run-btn"
                onClick={handleRun}
                disabled={!query.trim() || isRunning}
                id="btn-run-query"
              >
                {isRunning ? (
                  <span className="terminal-spinner">⟳</span>
                ) : (
                  <>▶ Run Query</>
                )}
              </button>
              {currentStep && !isAllDone && (
                <button
                  className={`btn btn-secondary hint-btn ${hintsRemaining === 0 ? 'disabled' : ''}`}
                  onClick={handleHint}
                  disabled={hintsRemaining === 0 || !currentStep}
                  id="btn-hint"
                >
                  💡 Hint ({hintsRemaining} left)
                </button>
              )}
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => { setQuery(''); setResult(null); setValidationMessage(null); }}
                id="btn-clear-query"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Hint Box */}
          {showHint && hintLevel > 0 && currentStep && (
            <div className="terminal-hint animate-fade-in">
              <div className="hint-icon">💡</div>
              <div>
                <div className="hint-level">Hint #{hintLevel}</div>
                <div className="hint-text">{getHintText()}</div>
              </div>
            </div>
          )}

          {/* Validation Message */}
          {validationMessage && (
            <div className={`terminal-validation animate-fade-in ${validationMessage.passed ? 'passed' : 'failed'}`}>
              <span className="validation-icon">{validationMessage.passed ? '✅' : '❌'}</span>
              <span>{validationMessage.text}</span>
            </div>
          )}

          {/* Step Complete Banner */}
          {stepJustCompleted && (
            <div className="terminal-step-complete animate-fade-in-scale" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div className="step-complete-icon">🔑</div>
                <div>
                  <div className="step-complete-title">Clue Unlocked!</div>
                  <div className="step-complete-clue">{currentStep?.revealedClue}</div>
                </div>
              </div>
              <button
                className="btn btn-primary"
                onClick={handleProceed}
                style={{ whiteSpace: 'nowrap', alignSelf: 'center' }}
                id="btn-proceed-step"
              >
                Proceed to Next Step ▶
              </button>
            </div>
          )}

          {/* Results Table */}
          {result && (
            <div className="terminal-results animate-fade-in">
              {result.error ? (
                <div className="terminal-error">
                  <span>⚠️</span>
                  <code>{result.error}</code>
                </div>
              ) : (
                <>
                  <div className="results-header">
                    <span className="results-label">Query Results</span>
                    <span className="results-count">{result.rowCount} row{result.rowCount !== 1 ? 's' : ''} returned</span>
                  </div>
                  {result.rowCount === 0 ? (
                    <div className="results-empty">No rows returned.</div>
                  ) : (
                    <div className="results-table-wrapper">
                      <table className="results-table">
                        <thead>
                          <tr>
                            {result.columns.map(col => (
                              <th key={col}>{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {result.rows.map((row, ri) => (
                            <tr key={ri}>
                              {row.map((cell, ci) => (
                                <td key={ci}>{cell === null ? <span className="null-value">NULL</span> : String(cell)}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Key Findings Submission Block */}
                  {sqlResultCorrect && !findingsValidated && (
                    <div className="animate-fade-in" style={{
                      marginTop: '1.25rem',
                      padding: '1.25rem',
                      background: 'rgba(201, 168, 76, 0.05)',
                      border: '1px solid var(--border-gold)',
                      borderRadius: 'var(--radius-lg)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '1.2rem' }}>📝</span>
                        <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--gold)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                          Submit Key Findings
                        </span>
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                        Based on the database records above, enter the key finding (e.g. the specific name, code, tower, or value requested in the objective) to unlock the official clue.
                      </p>
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <input
                          type="text"
                          value={keyFindings}
                          onChange={e => setKeyFindings(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleVerifyFindings()}
                          placeholder="Type findings here (e.g. 'Marcus Holt')..."
                          style={{
                            flex: 1,
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-md)',
                            color: 'var(--text-primary)',
                            padding: '0.5rem 0.75rem',
                            fontSize: '0.875rem',
                          }}
                          id="input-key-findings"
                        />
                        <button
                          className="btn btn-primary"
                          onClick={handleVerifyFindings}
                          disabled={!keyFindings.trim()}
                          id="btn-verify-findings"
                        >
                          Submit Findings
                        </button>
                        <button
                          className="btn btn-secondary"
                          onClick={handleAutoReveal}
                          style={{ borderColor: 'var(--border-gold)', color: 'var(--gold)' }}
                          id="btn-auto-reveal-findings"
                          title="Stuck? Automatically solve this step based on the SQL table output."
                        >
                          💡 Auto Reveal
                        </button>
                      </div>
                      {findingsErrorMessage && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--red-light)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span>❌</span> {findingsErrorMessage}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Query History */}
          {investigation.queryHistory.length > 0 && (
            <div className="terminal-history">
              <div className="history-label">Query History</div>
              {investigation.queryHistory.slice(0, 5).map((h, i) => (
                <div key={i} className={`history-item ${h.success ? 'ok' : 'err'}`} onClick={() => setQuery(h.query)}>
                  <span className="history-icon">{h.success ? '✓' : '✗'}</span>
                  <code className="history-query">{h.query.slice(0, 60)}{h.query.length > 60 ? '...' : ''}</code>
                  <span className="history-rows">{h.rowCount} rows</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
