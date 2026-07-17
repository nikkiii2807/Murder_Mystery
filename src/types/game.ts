// ============================================================
// SQL Detective Academy — Core Type Definitions
// ============================================================

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type CrimeType =
  | 'theft' | 'missing_person' | 'robbery' | 'murder' | 'fraud'
  | 'cybercrime' | 'drug_crime' | 'arson' | 'kidnapping' | 'corruption'
  | 'money_laundering' | 'espionage' | 'organized_crime' | 'traffic' | 'vandalism' | 'smuggling';

export type District =
  | 'downtown' | 'harbor' | 'university' | 'hospital'
  | 'airport' | 'industrial' | 'forest' | 'luxury' | 'underground';

export type SqlConcept =
  | 'SELECT' | 'WHERE' | 'ORDER_BY' | 'LIMIT' | 'LIKE' | 'BETWEEN'
  | 'DISTINCT' | 'IN' | 'ALIASES' | 'GROUP_BY' | 'HAVING' | 'COUNT'
  | 'SUM' | 'AVG' | 'INNER_JOIN' | 'LEFT_JOIN' | 'RIGHT_JOIN' | 'SELF_JOIN'
  | 'SUBQUERY' | 'CTE' | 'WINDOW_FUNCTIONS' | 'CASE_WHEN' | 'UNION'
  | 'INTERSECT' | 'EXISTS' | 'VIEWS' | 'RANK' | 'RECURSIVE_CTE';

export type EvidenceType =
  | 'weapon' | 'document' | 'digital' | 'biological' | 'physical' | 'financial';

export type DetectiveRank =
  | 'Cadet Detective'
  | 'Junior Detective'
  | 'Investigator'
  | 'Senior Investigator'
  | 'Lead Detective'
  | 'Chief Inspector'
  | 'Crime Branch Head'
  | 'Legendary Detective';

// ============================================================
// Suspect & Witness Models
// ============================================================

export interface Suspect {
  id: string;
  name: string;
  age: number;
  occupation: string;
  avatar: string; // emoji or icon key
  description: string;
  alibi: string;
  criminalHistory: string[];
  relationships: { person: string; type: string }[];
  financialStatus: 'poor' | 'middle' | 'wealthy' | 'unknown';
  vehicle?: string;
  phone?: string;
  email?: string;
  isGuilty: boolean;
  dialogues: SuspectDialogue[];
}

export interface SuspectDialogue {
  triggeredBy: string; // which case step unlocks this
  lines: DialogueLine[];
}

export interface DialogueLine {
  speaker: 'detective' | 'suspect';
  text: string;
  emotion?: 'neutral' | 'angry' | 'nervous' | 'confident' | 'sad' | 'lying';
}

export interface Witness {
  id: string;
  name: string;
  age: number;
  occupation: string;
  reliabilityScore: number; // 1-10
  statement: string;
  location: string;
  timeInterviewed: string;
}

// ============================================================
// Evidence Models
// ============================================================

export interface EvidenceItem {
  id: string;
  name: string;
  type: EvidenceType;
  icon: string;
  description: string;
  foundAt: string;
  isUnlocked: boolean;
  unlockCondition?: string; // which step unlocks it
  details?: string; // revealed after unlock
}

// ============================================================
// Case Step (SQL Challenge)
// ============================================================

export interface CaseStep {
  id: number;
  title: string;
  description: string;
  queryPrompt: string; // "Write a query to find..."
  hint1: string;
  hint2: string;
  hint3: string;
  solutionQuery: string;
  unlocksEvidence?: string[]; // evidence IDs unlocked on completion
  unlocksDialogue?: string; // suspect ID to unlock dialogue for
  revealedClue: string; // narrative clue revealed on completion
  validationType: 'column_match' | 'row_count' | 'exact_match' | 'value_contains';
  validationTarget: string; // column name or count or value
}

// ============================================================
// Case Database Schema
// ============================================================

export interface CaseDatabase {
  schema: string;   // CREATE TABLE SQL
  seed: string;     // INSERT SQL
  tables: TableInfo[];
}

export interface TableInfo {
  name: string;
  description: string;
  columns: ColumnInfo[];
}

export interface ColumnInfo {
  name: string;
  type: string;
  description: string;
}

// ============================================================
// Full Case Model
// ============================================================

export interface Case {
  id: string;
  caseNumber: string;
  title: string;
  subtitle: string;
  crimeType: CrimeType;
  difficulty: Difficulty;
  district: District;
  sqlFocus: SqlConcept[];
  xpReward: number;
  coinsReward: number;
  unlockRequirement: number; // min XP
  date: string;
  location: string;
  assignedOfficer: string;
  priority: 'low' | 'medium' | 'high' | 'critical';

  narrative: {
    briefing: string;
    sceneDescription: string;
    detectiveNotes: string[];
    resolution: string; // shown after solve
  };

  database: CaseDatabase;
  steps: CaseStep[];
  suspects: Suspect[];
  witnesses: Witness[];
  evidence: EvidenceItem[];

  answer: {
    culpritId: string;
    motive: string;
    keyEvidence: string[];
  };

  achievements?: string[]; // achievement IDs earned on completion
}

// ============================================================
// Player Progress
// ============================================================

export interface CaseSolveRecord {
  caseId: string;
  solvedAt: string;
  hintsUsed: number;
  queriesRun: number;
  xpEarned: number;
  timeTaken: number; // seconds
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

export interface PlayerState {
  name: string;
  xp: number;
  coins: number;
  rank: DetectiveRank;
  solvedCases: CaseSolveRecord[];
  unlockedDistricts: District[];
  achievements: Achievement[];
  totalQueriesRun: number;
  totalHintsUsed: number;
  createdAt: string;
  lastPlayedAt: string;
}

// ============================================================
// Active Investigation State
// ============================================================

export interface InvestigationState {
  caseId: string;
  currentStepIndex: number;
  completedSteps: number[];
  unlockedEvidence: string[];
  unlockedDialogues: string[];
  hintsUsed: number;
  queriesRun: number;
  startedAt: string;
  queryHistory: QueryHistoryEntry[];
  evidenceBoardItems: EvidenceBoardItem[];
  notebookEntries: NotebookEntry[];
}

export interface QueryHistoryEntry {
  query: string;
  timestamp: string;
  success: boolean;
  rowCount: number;
}

export interface EvidenceBoardItem {
  id: string;
  type: 'photo' | 'note' | 'receipt' | 'map' | 'connection';
  label: string;
  x: number;
  y: number;
  connectedTo?: string[];
  color?: string;
}

export interface NotebookEntry {
  text: string;
  timestamp: string;
  icon: string;
}

// ============================================================
// SQL Engine Types
// ============================================================

export interface QueryResult {
  columns: string[];
  rows: (string | number | null)[][];
  rowCount: number;
  error?: string;
}

export interface ValidationResult {
  passed: boolean;
  message: string;
  revealedClue?: string;
}

// ============================================================
// Game Context
// ============================================================

export interface AuthResult {
  ok: boolean;
  error?: string;
}

export interface AccountSummaryView {
  name: string;
  avatar: string;
  xp: number;
  rank: string;
  solvedCount: number;
  hasPin: boolean;
  lastPlayedAt: string;
}

export interface GameContextType {
  player: PlayerState;
  investigation: InvestigationState | null;
  activeCase: Case | null;
  isAuthenticated: boolean;
  updatePlayer: (updates: Partial<PlayerState>) => void;
  startInvestigation: (caseId: string) => void;
  completeStep: (stepIndex: number) => void;
  addXP: (amount: number) => void;
  addNotebookEntry: (entry: Omit<NotebookEntry, 'timestamp'>) => void;
  unlockEvidence: (evidenceId: string) => void;
  addQueryToHistory: (entry: Omit<QueryHistoryEntry, 'timestamp'>) => void;
  useHint: () => void;
  solveCase: (culpritId: string) => boolean;
  exitInvestigation: () => void;
  /** List all saved detective accounts (for the profile picker). */
  listAccounts: () => AccountSummaryView[];
  /** Sign in to an existing account. PIN required only if the account has one. */
  login: (detectiveName: string, pin?: string) => AuthResult;
  /** Create a new detective account and sign in. */
  register: (detectiveName: string, pin?: string, avatar?: string) => AuthResult;
  /** Permanently delete an account and its progress. */
  deleteAccount: (detectiveName: string) => void;
  logout: () => void;
}
