import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import type { ReactNode } from 'react';
import type {
  GameContextType,
  PlayerState,
  InvestigationState,
  Case,
  NotebookEntry,
  QueryHistoryEntry,
  Achievement,
  AuthResult,
  AccountSummaryView,
} from '../types/game';
import { getCaseById } from '../data/cases';
import { getRankForXP, ACHIEVEMENTS } from '../data/progression';
import { createCaseDatabase, initSqlJs } from '../engine/SqlEngine';
import {
  loadStore,
  saveStore,
  hashPin,
  summarize,
  type Store,
} from './storage';

const GameContext = createContext<GameContextType | null>(null);

const DEFAULT_PLAYER: PlayerState = {
  name: 'Detective',
  xp: 0,
  coins: 0,
  rank: 'Cadet Detective',
  solvedCases: [],
  unlockedDistricts: ['downtown'],
  achievements: [],
  totalQueriesRun: 0,
  totalHintsUsed: 0,
  createdAt: new Date().toISOString(),
  lastPlayedAt: new Date().toISOString(),
};

type SqlJsDatabase = ReturnType<typeof createCaseDatabase>;

export function GameProvider({ children }: { children: ReactNode }) {
  // The single source of truth for all persisted accounts. Held in a ref so
  // write-through saves don't trigger re-renders; React state below mirrors the
  // *currently signed-in* account for the live UI.
  const storeRef = useRef<Store>(loadStore());
  const initialUser = storeRef.current.currentUser;
  const initialAccount =
    initialUser && storeRef.current.accounts[initialUser]
      ? storeRef.current.accounts[initialUser]
      : null;

  const [currentUser, setCurrentUser] = useState<string | null>(
    initialAccount ? initialUser : null
  );
  const [player, setPlayer] = useState<PlayerState>(
    initialAccount?.player ?? DEFAULT_PLAYER
  );
  const [investigation, setInvestigation] = useState<InvestigationState | null>(
    initialAccount?.investigation ?? null
  );
  const [activeCase, setActiveCase] = useState<Case | null>(null);
  // Use module-level singleton so SqlTerminal can access the same DB instance
  const [sqlReady, setSqlReady] = useState(false);

  const isAuthenticated = currentUser !== null;

  // Initialize sql.js on mount
  useEffect(() => {
    initSqlJs()
      .then(() => setSqlReady(true))
      .catch(console.error);
  }, []);

  // Auto-save: write the signed-in account's live state back to the store on
  // every change. No-op when signed out, so the default placeholder never
  // pollutes saved data.
  useEffect(() => {
    if (!currentUser) return;
    const store = storeRef.current;
    const existing = store.accounts[currentUser];
    if (!existing) return;
    store.accounts[currentUser] = { ...existing, player, investigation };
    store.currentUser = currentUser;
    saveStore(store);
  }, [player, investigation, currentUser]);

  // When investigation changes, load the case and set up the DB
  useEffect(() => {
    if (!investigation || !sqlReady) return;
    const c = getCaseById(investigation.caseId);
    if (c) {
      setActiveCase(c);
      if (!gameDbRef.current) {
        gameDbRef.current = createCaseDatabase(c.database.schema, c.database.seed);
      }
    }
  }, [investigation?.caseId, sqlReady]);

  const updatePlayer = useCallback((updates: Partial<PlayerState>) => {
    setPlayer(prev => ({ ...prev, ...updates, lastPlayedAt: new Date().toISOString() }));
  }, []);

  const startInvestigation = useCallback(
    (caseId: string) => {
      const c = getCaseById(caseId);
      if (!c) return;
      // Close existing DB
      if (gameDbRef.current) {
        try { gameDbRef.current.close(); } catch {}
        gameDbRef.current = null;
      }
      const inv: InvestigationState = {
        caseId,
        currentStepIndex: 0,
        completedSteps: [],
        unlockedEvidence: c.evidence.filter(e => e.isUnlocked).map(e => e.id),
        unlockedDialogues: [],
        hintsUsed: 0,
        queriesRun: 0,
        startedAt: new Date().toISOString(),
        queryHistory: [],
        evidenceBoardItems: [],
        notebookEntries: [
          {
            text: `Case ${c.caseNumber} opened. "${c.title}". Location: ${c.location}.`,
            timestamp: new Date().toISOString(),
            icon: '📋',
          },
        ],
      };
      setInvestigation(inv);
      setActiveCase(c);
    },
    []
  );

  const completeStep = useCallback(
    (stepIndex: number) => {
      setInvestigation(prev => {
        if (!prev) return prev;
        const nextIndex = Math.min(stepIndex + 1, (activeCase?.steps.length ?? 1) - 1);
        return {
          ...prev,
          completedSteps: [...prev.completedSteps, stepIndex],
          currentStepIndex: nextIndex,
        };
      });
    },
    [activeCase]
  );

  const addXP = useCallback((amount: number) => {
    setPlayer(prev => {
      const newXP = prev.xp + amount;
      const newRankInfo = getRankForXP(newXP);
      const unlockedDistricts = newRankInfo.unlockedDistricts as PlayerState['unlockedDistricts'];
      return {
        ...prev,
        xp: newXP,
        rank: newRankInfo.rank,
        unlockedDistricts,
        lastPlayedAt: new Date().toISOString(),
      };
    });
  }, []);

  const addNotebookEntry = useCallback((entry: Omit<NotebookEntry, 'timestamp'>) => {
    setInvestigation(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        notebookEntries: [
          ...prev.notebookEntries,
          { ...entry, timestamp: new Date().toISOString() },
        ],
      };
    });
  }, []);

  const unlockEvidence = useCallback((evidenceId: string) => {
    setInvestigation(prev => {
      if (!prev) return prev;
      if (prev.unlockedEvidence.includes(evidenceId)) return prev;
      return {
        ...prev,
        unlockedEvidence: [...prev.unlockedEvidence, evidenceId],
      };
    });
  }, []);

  const addQueryToHistory = useCallback((entry: Omit<QueryHistoryEntry, 'timestamp'>) => {
    setInvestigation(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        queriesRun: prev.queriesRun + 1,
        queryHistory: [
          { ...entry, timestamp: new Date().toISOString() },
          ...prev.queryHistory.slice(0, 49),
        ],
      };
    });
    setPlayer(prev => ({
      ...prev,
      totalQueriesRun: prev.totalQueriesRun + 1,
    }));
  }, []);

  const useHint = useCallback(() => {
    setInvestigation(prev => {
      if (!prev) return prev;
      return { ...prev, hintsUsed: prev.hintsUsed + 1 };
    });
    setPlayer(prev => ({
      ...prev,
      totalHintsUsed: prev.totalHintsUsed + 1,
    }));
  }, []);

  const unlockAchievement = useCallback(
    (achievementId: string) => {
      const ach = ACHIEVEMENTS.find(a => a.id === achievementId);
      if (!ach) return;
      setPlayer(prev => {
        if (prev.achievements.find(a => a.id === achievementId)) return prev;
        const unlocked: Achievement = { ...ach, unlockedAt: new Date().toISOString() };
        return { ...prev, achievements: [...prev.achievements, unlocked] };
      });
    },
    []
  );

  const solveCase = useCallback(
    (culpritId: string): boolean => {
      if (!activeCase || !investigation) return false;
      const correct = activeCase.answer.culpritId === culpritId;
      if (correct) {
        const record = {
          caseId: activeCase.id,
          solvedAt: new Date().toISOString(),
          hintsUsed: investigation.hintsUsed,
          queriesRun: investigation.queriesRun,
          xpEarned: activeCase.xpReward,
          timeTaken: Math.floor(
            (Date.now() - new Date(investigation.startedAt).getTime()) / 1000
          ),
        };
        addXP(activeCase.xpReward);
        setPlayer(prev => ({
          ...prev,
          coins: prev.coins + activeCase.coinsReward,
          solvedCases: [...prev.solvedCases, record],
        }));
        // Unlock case achievements
        if (activeCase.achievements) {
          activeCase.achievements.forEach(unlockAchievement);
        }
        // First solve
        if (player.solvedCases.length === 0) {
          unlockAchievement('first_solve');
        }
        // No hints
        if (investigation.hintsUsed === 0) {
          unlockAchievement('no_hints');
        }
        // Speed solve (< 5 minutes)
        if (record.timeTaken < 300) {
          unlockAchievement('speed_solve');
        }
      }
      return correct;
    },
    [activeCase, investigation, addXP, unlockAchievement, player.solvedCases.length]
  );

  const exitInvestigation = useCallback(() => {
    setInvestigation(null);
    setActiveCase(null);
  }, []);

  const listAccounts = useCallback(
    (): AccountSummaryView[] => summarize(storeRef.current.accounts),
    []
  );

  const login = useCallback(
    (detectiveName: string, pin?: string): AuthResult => {
      const trimmed = detectiveName.trim();
      if (!trimmed) return { ok: false, error: 'Enter a detective name.' };
      const store = storeRef.current;
      const acc = store.accounts[trimmed];
      if (!acc) return { ok: false, error: 'No detective found with that name.' };
      if (acc.pinHash) {
        if (!pin) return { ok: false, error: 'This badge is PIN-protected.' };
        if (hashPin(pin) !== acc.pinHash) return { ok: false, error: 'Incorrect PIN.' };
      }
      store.currentUser = trimmed;
      saveStore(store);
      setPlayer(acc.player);
      setInvestigation(acc.investigation);
      setCurrentUser(trimmed);
      return { ok: true };
    },
    []
  );

  const register = useCallback(
    (detectiveName: string, pin?: string, avatar?: string): AuthResult => {
      const trimmed = detectiveName.trim();
      if (trimmed.length < 2) return { ok: false, error: 'Name must be at least 2 characters.' };
      if (trimmed.length > 24) return { ok: false, error: 'Name must be under 24 characters.' };
      if (pin && !/^\d{4}$/.test(pin)) return { ok: false, error: 'PIN must be exactly 4 digits.' };
      const store = storeRef.current;
      if (store.accounts[trimmed]) {
        return { ok: false, error: 'That detective name is taken. Sign in instead.' };
      }
      const now = new Date().toISOString();
      const newPlayer: PlayerState = {
        ...DEFAULT_PLAYER,
        name: trimmed,
        createdAt: now,
        lastPlayedAt: now,
      };
      store.accounts[trimmed] = {
        name: trimmed,
        pinHash: pin ? hashPin(pin) : null,
        avatar: avatar || '🕵️',
        player: newPlayer,
        investigation: null,
      };
      store.currentUser = trimmed;
      saveStore(store);
      setPlayer(newPlayer);
      setInvestigation(null);
      setCurrentUser(trimmed);
      return { ok: true };
    },
    []
  );

  const deleteAccount = useCallback(
    (detectiveName: string) => {
      const store = storeRef.current;
      delete store.accounts[detectiveName];
      if (store.currentUser === detectiveName) {
        store.currentUser = null;
        setCurrentUser(null);
        setPlayer(DEFAULT_PLAYER);
        setInvestigation(null);
        setActiveCase(null);
      }
      saveStore(store);
    },
    []
  );

  const logout = useCallback(() => {
    const store = storeRef.current;
    if (currentUser && store.accounts[currentUser]) {
      // Snapshot the latest progress before signing out.
      store.accounts[currentUser] = {
        ...store.accounts[currentUser],
        player,
        investigation,
      };
    }
    store.currentUser = null;
    saveStore(store);
    setCurrentUser(null);
    setPlayer(DEFAULT_PLAYER);
    setInvestigation(null);
    setActiveCase(null);
  }, [currentUser, player, investigation]);

  const value: GameContextType = {
    player,
    investigation,
    activeCase,
    isAuthenticated,
    updatePlayer,
    startInvestigation,
    completeStep,
    addXP,
    addNotebookEntry,
    unlockEvidence,
    addQueryToHistory,
    useHint,
    solveCase,
    exitInvestigation,
    listAccounts,
    login,
    register,
    deleteAccount,
    logout,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextType {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}

// Module-level singleton DB ref — shared between GameProvider and SqlTerminal
export const gameDbRef: { current: SqlJsDatabase | null } = { current: null };

// Hook for SqlTerminal to access the shared DB
export function useGameDb() {
  return gameDbRef;
}
