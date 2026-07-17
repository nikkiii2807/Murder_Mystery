import type { Case } from '../../types/game';

const case002: Case = {
  id: 'case_002',
  caseNumber: 'CIB-2024-002',
  title: 'Lost in Transit',
  subtitle: 'A diplomat\'s passport vanishes at Ravenwood Central Station',
  crimeType: 'missing_person',
  difficulty: 'beginner',
  district: 'downtown',
  sqlFocus: ['WHERE'],
  xpReward: 60,
  coinsReward: 120,
  unlockRequirement: 40,
  date: '2024-03-14',
  location: 'Ravenwood Central Railway Station',
  assignedOfficer: 'Sgt. Priya Nair',
  priority: 'critical',
  narrative: {
    briefing: `Ambassador Ravi Mehra's passport has disappeared during his transit through Ravenwood Central Station. He was en route to a peace summit and the passport is required within 6 hours or the summit is jeopardized. Our station database has records of every locker used, every passenger logged through, and every item reported. Find which locker the passport was stored in — and who accessed it last.`,
    sceneDescription: `Platform 4, Ravenwood Central Station. The Ambassador's diplomatic pouch was last seen in locker bay C. The lock on locker C-7 appears to have been picked. A station attendant reported seeing a person in a blue jacket near the lockers 45 minutes ago. Surveillance shows the locker area was busy during rush hour.`,
    detectiveNotes: [
      'Ambassador stored his bag in Bay C between 11:15 AM and 12:00 PM.',
      'Locker C-7 shows signs of tampering.',
      'Person in blue jacket seen near lockers at 11:45 AM.',
      'Rush hour crowds make CCTV identification difficult.',
      'Station passenger log is our primary source.',
    ],
    resolution: `The passenger records revealed Kenji Watanabe — a known intelligence contractor — was logged at Platform 4 during the exact window. He had previously been flagged in a security alert (nationality: flagged). Cross-referencing his locker access with the timestamp broke the case. The passport was recovered from his carry-on.`,
  },
  database: {
    schema: `
CREATE TABLE passengers (
  passenger_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  nationality TEXT,
  ticket_class TEXT,
  platform TEXT,
  arrival_time TEXT,
  departure_time TEXT,
  locker_used TEXT
);

CREATE TABLE locker_access (
  access_id INTEGER PRIMARY KEY,
  locker_number TEXT,
  passenger_id INTEGER,
  access_time TEXT,
  action TEXT
);

CREATE TABLE lost_items (
  item_id INTEGER PRIMARY KEY,
  description TEXT,
  reported_by TEXT,
  location_found TEXT,
  status TEXT,
  report_time TEXT
);
    `,
    seed: `
INSERT INTO passengers VALUES
(1, 'Ravi Mehra', 'Indian', 'diplomatic', 'Platform 4', '11:00', '12:30', 'C-7'),
(2, 'Kenji Watanabe', 'Japanese', 'business', 'Platform 4', '11:30', '13:00', 'C-7'),
(3, 'Maria Santos', 'Brazilian', 'economy', 'Platform 2', '10:00', '11:00', NULL),
(4, 'Lars Eriksson', 'Swedish', 'first', 'Platform 1', '12:00', '14:00', 'A-3'),
(5, 'Afia Mensah', 'Ghanaian', 'economy', 'Platform 4', '11:15', '12:00', NULL),
(6, 'Yusuf Al-Rashid', 'Emirati', 'business', 'Platform 3', '13:00', '15:00', 'B-2'),
(7, 'Chen Liwei', 'Chinese', 'economy', 'Platform 4', '11:45', '12:30', 'C-9'),
(8, 'Priya Iyer', 'Indian', 'economy', 'Platform 2', '09:30', '10:30', NULL),
(9, 'Blake Morrison', 'British', 'business', 'Platform 4', '11:00', '13:30', 'C-3'),
(10, 'Fatima Nkosi', 'South African', 'first', 'Platform 1', '14:00', '16:00', 'A-1'),
(11, 'Nadia Petrova', 'Russian', 'economy', 'Platform 4', '11:20', '12:10', NULL);

INSERT INTO locker_access VALUES
(1, 'C-7', 1, '11:10', 'stored'),
(2, 'C-7', 2, '11:48', 'accessed'),
(3, 'A-3', 4, '12:05', 'stored'),
(4, 'C-9', 7, '11:50', 'stored'),
(5, 'C-3', 9, '11:05', 'stored'),
(6, 'C-7', 1, '12:25', 'retrieved'),
(7, 'B-2', 6, '13:15', 'stored');

INSERT INTO lost_items VALUES
(1, 'Blue umbrella', 'Lars Eriksson', 'Platform 1', 'found', '12:30'),
(2, 'Diplomatic passport (Indian)', 'Ravi Mehra', 'Locker Bay C', 'missing', '12:28'),
(3, 'Brown leather wallet', 'Unknown', 'Platform 4 restroom', 'unclaimed', '11:00');
    `,
    tables: [
      {
        name: 'passengers',
        description: 'All passengers logged through the station today',
        columns: [
          { name: 'passenger_id', type: 'INTEGER', description: 'Unique ID' },
          { name: 'name', type: 'TEXT', description: 'Passenger name' },
          { name: 'nationality', type: 'TEXT', description: 'Country of origin' },
          { name: 'ticket_class', type: 'TEXT', description: 'diplomatic, business, first, economy' },
          { name: 'platform', type: 'TEXT', description: 'Platform used' },
          { name: 'arrival_time', type: 'TEXT', description: 'Arrival time (HH:MM)' },
          { name: 'departure_time', type: 'TEXT', description: 'Departure time (HH:MM)' },
          { name: 'locker_used', type: 'TEXT', description: 'Locker number used (if any)' },
        ],
      },
      {
        name: 'locker_access',
        description: 'Log of all locker operations',
        columns: [
          { name: 'access_id', type: 'INTEGER', description: 'Log ID' },
          { name: 'locker_number', type: 'TEXT', description: 'Locker identifier' },
          { name: 'passenger_id', type: 'INTEGER', description: 'Who accessed it' },
          { name: 'access_time', type: 'TEXT', description: 'When it was accessed' },
          { name: 'action', type: 'TEXT', description: 'stored, accessed, or retrieved' },
        ],
      },
      {
        name: 'lost_items',
        description: 'Items reported lost or found at the station',
        columns: [
          { name: 'item_id', type: 'INTEGER', description: 'Item ID' },
          { name: 'description', type: 'TEXT', description: 'Item description' },
          { name: 'reported_by', type: 'TEXT', description: 'Who reported it' },
          { name: 'location_found', type: 'TEXT', description: 'Where it was found or last seen' },
          { name: 'status', type: 'TEXT', description: 'missing, found, or unclaimed' },
        ],
      },
    ],
  },
  steps: [
    {
      id: 1,
      title: 'Find Platform 4 Passengers',
      description: 'The theft happened at Platform 4. Filter the passenger log to show only people who were on Platform 4 during the incident.',
      queryPrompt: "Write a query to find all passengers who used Platform 4.",
      hint1: 'You need to look at only the passengers connected to a specific platform.',
      hint2: 'Use WHERE to filter by the platform column. Match the exact text "Platform 4".',
      hint3: "SELECT * FROM passengers WHERE platform = 'Platform 4';",
      solutionQuery: "SELECT * FROM passengers WHERE platform = 'Platform 4';",
      unlocksEvidence: ['platform4_log'],
      revealedClue: '6 passengers were on Platform 4. Narrow down by who accessed locker C-7.',
      validationType: 'row_count',
      validationTarget: '6',
    },
    {
      id: 2,
      title: 'Trace the Locker Access',
      description: 'Find all access records for locker C-7 — the Ambassador\'s locker.',
      queryPrompt: "Find all locker_access records for locker number 'C-7'.",
      hint1: 'Look in the locker_access table for a specific locker number.',
      hint2: "Use WHERE locker_number = 'C-7' to filter.",
      hint3: "SELECT * FROM locker_access WHERE locker_number = 'C-7';",
      solutionQuery: "SELECT * FROM locker_access WHERE locker_number = 'C-7';",
      unlocksEvidence: ['locker_log'],
      unlocksDialogue: 'kenji_watanabe',
      revealedClue: 'Passenger ID 2 accessed locker C-7 at 11:48 — between when the Ambassador stored and retrieved his passport. Cross-reference with passenger records.',
      validationType: 'row_count',
      validationTarget: '3',
    },
    {
      id: 3,
      title: 'Identify the Intruder',
      description: "Passenger ID 2 accessed the Ambassador's locker. Find this passenger's full details.",
      queryPrompt: 'Find the full passenger record for passenger_id = 2.',
      hint1: 'Look in the passengers table for a specific passenger ID.',
      hint2: 'Use WHERE passenger_id = 2.',
      hint3: 'SELECT * FROM passengers WHERE passenger_id = 2;',
      solutionQuery: 'SELECT * FROM passengers WHERE passenger_id = 2;',
      unlocksEvidence: ['suspect_id'],
      revealedClue: 'Kenji Watanabe, Japanese national, business class, Platform 4 — his access at 11:48 is the only unexplained entry to the Ambassador\'s locker.',
      validationType: 'value_contains',
      validationTarget: 'Kenji Watanabe',
    },
  ],
  suspects: [
    {
      id: 'kenji_watanabe',
      name: 'Kenji Watanabe',
      age: 44,
      occupation: 'Logistics Consultant',
      avatar: '🕴️',
      description: 'Well-dressed, calm, carrying minimal luggage. No checked bags. Has a history of travel through diplomatic corridors.',
      alibi: 'Claims he was at the station café during the theft window.',
      criminalHistory: ['Flagged in 2022 intelligence report — suspected courier'],
      relationships: [],
      financialStatus: 'wealthy',
      vehicle: 'Taxi',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_2',
          lines: [
            { speaker: 'detective', text: 'Mr. Watanabe. Your locker access log shows you opened locker C-7 at 11:48. That locker belonged to Ambassador Mehra.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I opened the wrong locker by mistake. C-7, C-9 — they look similar.', emotion: 'nervous' },
            { speaker: 'detective', text: 'Your own locker is C-7 according to the passenger log. You stored nothing. You only accessed.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I... I want to speak with my embassy.', emotion: 'nervous' },
          ],
        },
      ],
    },
    {
      id: 'blake_morrison',
      name: 'Blake Morrison',
      age: 38,
      occupation: 'Journalist',
      avatar: '📰',
      description: 'A British journalist known for provocative investigative pieces. Was covering the Ambassador\'s transit for a story.',
      alibi: 'Was filing a story on his laptop at the station lobby.',
      criminalHistory: [],
      relationships: [{ person: 'Ambassador Mehra', type: 'Was following his story' }],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Mr. Morrison, you were on Platform 4. What were you doing near the locker bay?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I\'m a journalist. The Ambassador is news. I was keeping an eye on his movements.', emotion: 'confident' },
            { speaker: 'detective', text: 'Did you see anyone near locker C-7 around 11:45?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Actually — yes. A well-dressed Asian man. He was fiddling with a locker that didn\'t seem to be his.', emotion: 'neutral' },
          ],
        },
      ],
    },
    {
      id: 'elena_rostova',
      name: 'Elena Rostova',
      age: 31,
      occupation: 'Train Conductor',
      avatar: '👩‍✈️',
      description: 'The primary conductor for the Express Train. Had override keys for the lockers but denies visiting the locker bay.',
      alibi: 'Claims she was inside the passenger lounge preparing the manifest.',
      criminalHistory: [],
      relationships: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Ms. Rostova, did you notice anyone suspicious hanging around the locker area?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'It was a busy day, we had dozens of travelers. I stay focused on tickets, not the locker bays.', emotion: 'neutral' },
          ],
        },
      ],
    },
  ],
  witnesses: [
    {
      id: 'w1',
      name: 'Afia Mensah',
      age: 29,
      occupation: 'Teacher',
      reliabilityScore: 8,
      statement: 'I was waiting on Platform 4 and noticed a man in a business suit crouching near the lockers. He seemed to be struggling with one. I thought he forgot his combination.',
      location: 'Platform 4',
      timeInterviewed: '13:00',
    },
  ],
  evidence: [
    {
      id: 'platform4_log',
      name: 'Platform 4 Passenger List',
      type: 'document',
      icon: '📋',
      description: 'All passengers logged at Platform 4',
      foundAt: 'Station Database',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: '6 passengers on Platform 4. Several had locker access.',
    },
    {
      id: 'locker_log',
      name: 'Locker C-7 Access Log',
      type: 'document',
      icon: '🔒',
      description: 'Every time locker C-7 was opened or stored to',
      foundAt: 'Locker System Database',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: 'Accessed 3 times. One access by a non-owner at 11:48.',
    },
    {
      id: 'suspect_id',
      name: 'Suspect Identification',
      type: 'document',
      icon: '🪪',
      description: 'Passenger ID 2 identified',
      foundAt: 'Passenger Database',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: 'Kenji Watanabe. Platform 4. Business class. No checked luggage.',
    },
    {
      id: 'picked_lock',
      name: 'Tampered Locker Lock',
      type: 'physical',
      icon: '🔑',
      description: 'Locker C-7 shows signs of expert lock-picking',
      foundAt: 'Locker Bay C',
      isUnlocked: true,
      details: 'Clean, professional job. Lock picks or a masterkey-type tool was used.',
    },
  ],
  answer: {
    culpritId: 'kenji_watanabe',
    motive: 'Kenji Watanabe is suspected to be an intelligence operative tasked with obtaining the Ambassador\'s credentials and travel documents to disrupt the peace summit.',
    keyEvidence: ['locker_log', 'suspect_id', 'picked_lock'],
  },
};

export default case002;
