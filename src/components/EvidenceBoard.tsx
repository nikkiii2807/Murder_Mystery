import { useState, useRef, useCallback, useEffect } from 'react';
import type { Case, InvestigationState, EvidenceBoardItem } from '../types/game';

interface Props {
  case_: Case;
  investigation: InvestigationState;
}

const BOARD_COLORS = ['#c9a84c', '#cc3333', '#3a7bd5', '#2d9e5f', '#7c3aed'];

export default function EvidenceBoard({ case_: c, investigation }: Props) {
  const [items, setItems] = useState<EvidenceBoardItem[]>(investigation.evidenceBoardItems);
  const [connections, setConnections] = useState<{ from: string; to: string; color: string }[]>([]);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [selectedColor, setSelectedColor] = useState(BOARD_COLORS[0]);
  const boardRef = useRef<HTMLDivElement>(null);

  // Pre-populate with unlocked evidence
  useEffect(() => {
    if (items.length > 0) return;
    const unlockedEvidence = c.evidence.filter(e => investigation.unlockedEvidence.includes(e.id));
    const initialItems: EvidenceBoardItem[] = unlockedEvidence.slice(0, 8).map((ev, i) => ({
      id: ev.id,
      type: 'photo',
      label: ev.name,
      x: 80 + (i % 4) * 200,
      y: 80 + Math.floor(i / 4) * 180,
    }));
    // Add suspects
    c.suspects.forEach((s, i) => {
      initialItems.push({
        id: `suspect_${s.id}`,
        type: 'photo',
        label: `${s.avatar} ${s.name}`,
        x: 80 + (i % 3) * 200,
        y: 340 + Math.floor(i / 3) * 180,
        color: '#cc3333',
      });
    });
    setItems(initialItems);
  }, [investigation.unlockedEvidence]);

  const handleMouseDown = useCallback((e: React.MouseEvent, id: string) => {
    if (e.button !== 0) return;
    const board = boardRef.current;
    if (!board) return;
    const item = items.find(i => i.id === id);
    if (!item) return;
    const rect = board.getBoundingClientRect();
    setDragging(id);
    setDragOffset({
      x: e.clientX - rect.left - item.x,
      y: e.clientY - rect.top - item.y,
    });
    e.stopPropagation();
  }, [items]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left - dragOffset.x, rect.width - 140));
    const y = Math.max(0, Math.min(e.clientY - rect.top - dragOffset.y, rect.height - 80));
    setItems(prev => prev.map(it => it.id === dragging ? { ...it, x, y } : it));
  }, [dragging, dragOffset]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  const handleConnectClick = (id: string) => {
    if (!connecting) {
      setConnecting(id);
    } else if (connecting !== id) {
      setConnections(prev => {
        const exists = prev.some(c => (c.from === connecting && c.to === id) || (c.from === id && c.to === connecting));
        if (exists) return prev.filter(c => !(c.from === connecting && c.to === id) && !(c.from === id && c.to === connecting));
        return [...prev, { from: connecting, to: id, color: selectedColor }];
      });
      setConnecting(null);
    } else {
      setConnecting(null);
    }
  };

  const addNote = () => {
    const newItem: EvidenceBoardItem = {
      id: `note_${Date.now()}`,
      type: 'note',
      label: 'New note — double-click to edit',
      x: 50 + Math.random() * 300,
      y: 50 + Math.random() * 200,
      color: selectedColor,
    };
    setItems(prev => [...prev, newItem]);
  };

  const getItemColor = (item: EvidenceBoardItem): string => {
    if (item.color) return item.color;
    if (item.type === 'note') return '#c9a84c';
    if (item.id.startsWith('suspect_')) return '#cc3333';
    return 'var(--border-gold)';
  };

  const getItemBg = (item: EvidenceBoardItem): string => {
    if (item.id.startsWith('suspect_')) return 'rgba(204,51,51,0.08)';
    if (item.type === 'note') return 'rgba(201,168,76,0.08)';
    return 'var(--bg-card)';
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 1rem', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>📌 Evidence Board</span>
        <button className="btn btn-secondary btn-sm" onClick={addNote}>
          + Add Note
        </button>
        {connecting && (
          <span style={{ fontSize: '0.78rem', color: 'var(--gold)', fontStyle: 'italic' }}>
            🔗 Click another item to connect with red string...
          </span>
        )}
        <div style={{ display: 'flex', gap: '4px', marginLeft: 'auto' }}>
          {BOARD_COLORS.map(color => (
            <button
              key={color}
              onClick={() => setSelectedColor(color)}
              style={{
                width: 20, height: 20, borderRadius: '50%',
                background: color,
                border: selectedColor === color ? '2px solid white' : '2px solid transparent',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          Drag items • Right-click to connect • Colored string shows connections
        </span>
      </div>

      {/* Cork Board */}
      <div
        ref={boardRef}
        style={{
          flex: 1,
          position: 'relative',
          background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.01) 0px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, rgba(255,255,255,0.01) 0px, transparent 1px, transparent 40px), var(--bg-secondary)',
          overflow: 'hidden',
          cursor: dragging ? 'grabbing' : 'default',
        }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Connection Lines (SVG) */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
          {connections.map((conn, i) => {
            const from = items.find(it => it.id === conn.from);
            const to = items.find(it => it.id === conn.to);
            if (!from || !to) return null;
            return (
              <line
                key={i}
                x1={from.x + 70} y1={from.y + 30}
                x2={to.x + 70} y2={to.y + 30}
                stroke={conn.color}
                strokeWidth="2"
                strokeDasharray="6,4"
                opacity="0.7"
              />
            );
          })}
        </svg>

        {/* Items */}
        {items.map(item => (
          <div
            key={item.id}
            style={{
              position: 'absolute',
              left: item.x,
              top: item.y,
              width: 140,
              background: getItemBg(item),
              border: `2px solid ${getItemColor(item)}`,
              borderRadius: 'var(--radius-md)',
              padding: '0.5rem 0.625rem',
              cursor: dragging === item.id ? 'grabbing' : 'grab',
              userSelect: 'none',
              boxShadow: connecting === item.id ? `0 0 0 3px ${selectedColor}` : 'var(--shadow-sm)',
              zIndex: dragging === item.id ? 100 : 1,
              transition: dragging === item.id ? 'none' : 'box-shadow 0.2s ease',
            }}
            onMouseDown={e => handleMouseDown(e, item.id)}
            onClick={() => handleConnectClick(item.id)}
            id={`board-item-${item.id}`}
          >
            {/* Pin */}
            <div style={{
              position: 'absolute',
              top: -8, left: '50%', transform: 'translateX(-50%)',
              width: 12, height: 12, borderRadius: '50%',
              background: getItemColor(item),
              boxShadow: `0 0 6px ${getItemColor(item)}`,
            }} />
            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.4, wordBreak: 'break-word' }}>
              {item.label}
            </div>
            <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', marginTop: '3px', textTransform: 'capitalize' }}>
              {item.type}
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '0.75rem' }}>
            <span style={{ fontSize: '3rem' }}>📌</span>
            <p style={{ fontSize: '0.875rem' }}>Complete SQL steps to populate the evidence board</p>
          </div>
        )}
      </div>
    </div>
  );
}
