import { useState, useEffect, useRef } from 'react';
import '../styles/interrogation.css';
import type { Suspect, InvestigationState, DialogueLine } from '../types/game';

interface Props {
  suspect: Suspect;
  investigation: InvestigationState;
  onBack: () => void;
}

export default function Interrogation({ suspect, investigation, onBack }: Props) {
  // Find the most relevant dialogue (last unlocked step)
  const availableDialogue = suspect.dialogues.find(d => {
    const stepNum = parseInt(d.triggeredBy.replace('step_', '')) - 1;
    return investigation.completedSteps.includes(stepNum) || investigation.completedSteps.length > 0;
  }) ?? suspect.dialogues[0];

  const lines = availableDialogue?.lines ?? [];

  const [currentLine, setCurrentLine] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const charRef = useRef(0);

  const TYPING_SPEED = 22; // ms per char

  const typeCurrentLine = (line: DialogueLine) => {
    const text = line.text;
    charRef.current = 0;
    setDisplayedText('');
    setIsTyping(true);

    const type = () => {
      if (charRef.current < text.length) {
        setDisplayedText(text.slice(0, charRef.current + 1));
        charRef.current++;
        timeoutRef.current = setTimeout(type, TYPING_SPEED);
      } else {
        setIsTyping(false);
      }
    };
    type();
  };

  useEffect(() => {
    if (lines.length > 0 && currentLine < lines.length) {
      typeCurrentLine(lines[currentLine]);
    }
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, [currentLine]);

  const handleNext = () => {
    if (isTyping) {
      // Skip typing — show full text immediately
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setDisplayedText(lines[currentLine]?.text ?? '');
      setIsTyping(false);
      return;
    }
    if (currentLine + 1 < lines.length) {
      setCurrentLine(i => i + 1);
    } else {
      setIsComplete(true);
    }
  };

  const getEmotionStyle = (emotion?: DialogueLine['emotion']): string => {
    const map: Record<string, string> = {
      neutral: '',
      angry: 'interrogation-angry',
      nervous: 'interrogation-nervous',
      confident: 'interrogation-confident',
      sad: 'interrogation-sad',
      lying: 'interrogation-lying',
    };
    return map[emotion ?? 'neutral'] ?? '';
  };

  const currentLineData = lines[currentLine];

  return (
    <div className="interrogation-wrapper">
      <div className="interrogation-header">
        <button className="btn btn-ghost btn-sm" onClick={onBack}>← Back to Profile</button>
        <div className="interrogation-title">
          <span>💬</span>
          <span>Interrogating: {suspect.name}</span>
        </div>
        <div className="interrogation-progress">{currentLine + 1}/{lines.length}</div>
      </div>

      {/* Scene */}
      <div className="interrogation-scene">
        <div className="interrogation-room">
          <div className="room-table" />
          <div className="room-light" />
        </div>

        {/* Characters */}
        <div className="interrogation-characters">
          {/* Detective (left) */}
          <div className={`char-block detective-block ${currentLineData?.speaker === 'detective' ? 'speaking' : 'silent'}`}>
            <div className="char-avatar detective-avatar">🕵️</div>
            <div className="char-name">You (Detective)</div>
          </div>

          {/* VS divider */}
          <div className="char-vs">VS</div>

          {/* Suspect (right) */}
          <div className={`char-block suspect-block ${currentLineData?.speaker === 'suspect' ? 'speaking' : 'silent'}`}>
            <div className="char-avatar suspect-avatar">{suspect.avatar}</div>
            <div className="char-name">{suspect.name}</div>
          </div>
        </div>

        {/* Dialogue Box */}
        {!isComplete ? (
          <div
            className={`dialogue-box ${currentLineData ? getEmotionStyle(currentLineData.emotion) : ''}`}
            onClick={handleNext}
            id="dialogue-box"
          >
            <div className="dialogue-speaker">
              {currentLineData?.speaker === 'detective' ? '🕵️ Detective' : `${suspect.avatar} ${suspect.name}`}
              {currentLineData?.emotion && currentLineData.emotion !== 'neutral' && (
                <span className="dialogue-emotion">[{currentLineData.emotion}]</span>
              )}
            </div>
            <div className="dialogue-text">
              {displayedText}
              {isTyping && <span className="dialogue-cursor">|</span>}
            </div>
            <div className="dialogue-advance">
              {isTyping ? 'Click to skip...' : currentLine + 1 < lines.length ? 'Click to continue ▶' : 'Click to finish ▶'}
            </div>
          </div>
        ) : (
          <div className="interrogation-complete animate-fade-in-scale">
            <div className="ic-icon">✅</div>
            <div className="ic-title">Interrogation Complete</div>
            <div className="ic-subtitle">
              {suspect.isGuilty
                ? 'Their answers are suspicious. The evidence points to them.'
                : 'Their alibi seems credible. Continue investigating others.'}
            </div>
            <button className="btn btn-primary" onClick={onBack}>
              Return to Suspect Files
            </button>
          </div>
        )}

        {/* Timeline bar */}
        <div className="dialogue-progress-bar">
          {lines.map((_, i) => (
            <div
              key={i}
              className={`dialogue-progress-segment ${i < currentLine ? 'done' : i === currentLine ? 'active' : ''}`}
            />
          ))}
        </div>
      </div>

      {/* Keyboard hint */}
      <div className="interrogation-hint-bar">
        Press <kbd>Space</kbd> or click dialogue box to advance
      </div>
    </div>
  );
}
