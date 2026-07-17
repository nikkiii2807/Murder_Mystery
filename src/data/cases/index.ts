import case001 from './case_001';
import case002 from './case_002';
import case003 from './case_003';
import case004 from './case_004';
import case005 from './case_005';
import case006 from './case_006';
import case007 from './case_007';
import case008 from './case_008';
import case009 from './case_009';
import case010 from './case_010';
import case011 from './case_011';
import case012 from './case_012';
import case013 from './case_013';
import case014 from './case_014';
import case015 from './case_015';
import case016 from './case_016';
import case017 from './case_017';
import case018 from './case_018';
import case019 from './case_019';
import case020 from './case_020';
import case021 from './case_021';
import case022 from './case_022';
import case023 from './case_023';
import case024 from './case_024';
import case025 from './case_025';
import case026 from './case_026';
import case027 from './case_027';
import case028 from './case_028';
import case029 from './case_029';
import case030 from './case_030';
import case031 from './case_031';
import case032 from './case_032';
import type { Case } from '../../types/game';

export const ALL_CASES: Case[] = [
  case001,
  case002,
  case003,
  case004,
  case005,
  case006,
  case007,
  case008,
  case009,
  case010,
  case011,
  case012,
  case013,
  case014,
  case015,
  case016,
  case017,
  case018,
  case019,
  case020,
  case021,
  case022,
  case023,
  case024,
  case025,
  case026,
  case027,
  case028,
  case029,
  case030,
  case031,
  case032,
];

export const getCaseById = (id: string): Case | undefined =>
  ALL_CASES.find(c => c.id === id);

export const getCasesByDifficulty = (difficulty: Case['difficulty']): Case[] =>
  ALL_CASES.filter(c => c.difficulty === difficulty);

export const getCasesByDistrict = (district: Case['district']): Case[] =>
  ALL_CASES.filter(c => c.district === district);

export const getUnlockedCases = (xp: number): Case[] =>
  ALL_CASES.filter(c => c.unlockRequirement <= xp);

export default ALL_CASES;
