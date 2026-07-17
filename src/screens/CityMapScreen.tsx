import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { getCasesByDistrict } from '../data/cases';

const DISTRICTS = [
  { id: 'downtown', name: 'Downtown', icon: '🏙️', x: 45, y: 48, description: 'The heart of Ravenwood. Museums, banks, and businesses.' },
  { id: 'harbor', name: 'Harbor', icon: '⚓', x: 22, y: 68, description: 'Cargo docks, smugglers, and maritime crime.' },
  { id: 'university', name: 'University', icon: '🎓', x: 65, y: 28, description: 'Campus theft, research fraud, academic crimes.' },
  { id: 'hospital', name: 'Hospital District', icon: '🏥', x: 72, y: 55, description: 'Medical fraud, missing patients, pharmaceutical crimes.' },
  { id: 'airport', name: 'Airport', icon: '✈️', x: 18, y: 32, description: 'Smuggling, identity fraud, international crime.' },
  { id: 'industrial', name: 'Industrial Zone', icon: '🏭', x: 28, y: 55, description: 'Arson, labor crimes, organized theft.' },
  { id: 'luxury', name: 'Luxury District', icon: '💎', x: 58, y: 70, description: 'High-value theft, extortion, white-collar crime.' },
  { id: 'forest', name: 'Forest District', icon: '🌲', x: 82, y: 35, description: 'Isolated crimes, hidden bodies, smuggling routes.' },
  { id: 'underground', name: 'Underground Network', icon: '🕳️', x: 50, y: 85, description: 'Organized crime, dark web, syndicate operations.' },
] as const;

export default function CityMapScreen() {
  const navigate = useNavigate();
  const { player, startInvestigation } = useGame();
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);

  const unlockedDistricts = new Set(player.unlockedDistricts);

  const districtCases = selectedDistrict ? getCasesByDistrict(selectedDistrict as any) : [];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      <header style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', padding: '0.875rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/cases')}>← Back</button>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>🗺️ Ravenwood City Map</h2>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
          {unlockedDistricts.size}/{DISTRICTS.length} districts unlocked
        </span>
      </header>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Map */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden', background: 'linear-gradient(180deg, #080810 0%, #0d0d18 50%, #121220 100%)' }}>
          {/* Grid lines */}
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
            pointerEvents: 'none',
          }} />

          {/* City Title */}
          <div style={{
            position: 'absolute', top: '1.5rem', left: '50%', transform: 'translateX(-50%)',
            textAlign: 'center',
          }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 900, color: 'var(--gold)', textShadow: '0 0 20px rgba(201,168,76,0.3)' }}>
              RAVENWOOD CITY
            </div>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.3em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Crime Investigation Bureau
            </div>
          </div>

          {/* Districts */}
          {DISTRICTS.map(d => {
            const isUnlocked = unlockedDistricts.has(d.id as any);
            const cases = getCasesByDistrict(d.id as any);
            const solvedCount = cases.filter(c => player.solvedCases.some(s => s.caseId === c.id)).length;
            const isSelected = selectedDistrict === d.id;

            return (
              <button
                key={d.id}
                onClick={() => setSelectedDistrict(isSelected ? null : d.id)}
                style={{
                  position: 'absolute',
                  left: `${d.x}%`,
                  top: `${d.y}%`,
                  transform: 'translate(-50%, -50%)',
                  background: isSelected ? 'rgba(201,168,76,0.15)' : isUnlocked ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.5)',
                  border: `2px solid ${isSelected ? 'var(--gold)' : isUnlocked ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.06)'}`,
                  borderRadius: 'var(--radius-xl)',
                  padding: '0.625rem 0.875rem',
                  cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px',
                  opacity: isUnlocked ? 1 : 0.4,
                  transition: 'all var(--transition-base)',
                  backdropFilter: 'blur(8px)',
                  boxShadow: isSelected ? 'var(--shadow-gold)' : 'none',
                  minWidth: 90,
                }}
                id={`district-${d.id}`}
              >
                <span style={{ fontSize: '1.5rem' }}>{isUnlocked ? d.icon : '🔒'}</span>
                <span style={{ fontSize: '0.7rem', fontWeight: 600, color: isUnlocked ? 'var(--text-primary)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  {d.name}
                </span>
                {isUnlocked && cases.length > 0 && (
                  <span style={{ fontSize: '0.6rem', color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>
                    {solvedCount}/{cases.length} cases
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* District Panel */}
        {selectedDistrict && (() => {
          const district = DISTRICTS.find(d => d.id === selectedDistrict);
          if (!district) return null;
          const isUnlocked = unlockedDistricts.has(district.id as any);
          return (
            <div style={{
              width: 300, flexShrink: 0,
              background: 'var(--bg-secondary)',
              borderLeft: '1px solid var(--border)',
              padding: '1.25rem',
              overflowY: 'auto',
              display: 'flex', flexDirection: 'column', gap: '1rem',
            }}>
              <div>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{district.icon}</div>
                <h3 style={{ fontFamily: 'var(--font-serif)', marginBottom: '0.375rem' }}>{district.name}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{district.description}</p>
              </div>

              {!isUnlocked ? (
                <div style={{ background: 'rgba(204,51,51,0.08)', border: '1px solid rgba(204,51,51,0.2)', borderRadius: 'var(--radius-md)', padding: '0.875rem', fontSize: '0.82rem', color: 'var(--red-light)', textAlign: 'center' }}>
                  🔒 Unlock by earning more XP and increasing your rank
                </div>
              ) : districtCases.length === 0 ? (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No cases in this district yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {districtCases.length} Cases
                  </div>
                  {districtCases.map(c => {
                    const isSolved = player.solvedCases.some(s => s.caseId === c.id);
                    const isAvailable = c.unlockRequirement <= player.xp;
                    return (
                      <div
                        key={c.id}
                        style={{
                          padding: '0.75rem',
                          background: 'var(--bg-card)', border: `1px solid ${isSolved ? 'rgba(45,158,95,0.3)' : 'var(--border)'}`,
                          borderRadius: 'var(--radius-md)',
                          opacity: isAvailable ? 1 : 0.5,
                        }}
                      >
                        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '3px' }}>{c.title}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{c.crimeType.replace(/_/g, ' ')}</div>
                        {isAvailable && !isSolved && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => { startInvestigation(c.id); navigate(`/investigate/${c.id}`); }}
                          >
                            Investigate
                          </button>
                        )}
                        {isSolved && <span className="badge badge-solved">✓ Solved</span>}
                        {!isAvailable && <span style={{ fontSize: '0.68rem', color: 'var(--text-hint)' }}>Requires {c.unlockRequirement} XP</span>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}

