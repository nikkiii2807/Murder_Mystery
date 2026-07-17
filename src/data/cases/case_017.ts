import type { Case } from '../../types/game';

const case017: Case = {
  id: 'case_017',
  caseNumber: 'CIB-2024-017',
  title: 'The Hangar Breach',
  subtitle: 'Unauthorized entry using a cloned card at Hangar 3',
  crimeType: 'espionage',
  difficulty: 'intermediate',
  district: 'airport',
  sqlFocus: ['LEFT_JOIN'],
  xpReward: 350,
  coinsReward: 180,
  unlockRequirement: 2000,
  date: '2024-04-26',
  location: 'Hangar 3, Airport District',
  assignedOfficer: 'Det. Alex Mercer',
  priority: 'critical',
  narrative: {
    briefing: `A sensitive jet prototype in Hangar 3 was photographed and its avionics data copied. Gate logs show a card was scanned to open the hangar door, but security has been unable to trace it to any staff member. By performing a LEFT JOIN between the scans and the registered flight crew roster, you can identify the scanning cards that have no matching employee record — indicating a cloned card.`,
    sceneDescription: `Hangar 3. A sleek, experimental business jet sits under bright floodlights. A panel on the fuselage is open, with diagnostic cables hanging out. On the concrete floor near the tail fin, a silver card reader has been wiped clean of prints.`,
    detectiveNotes: [
      'Contraband blueprints were copied from the jet prototype.',
      'Check all security scans recorded at Hangar 3 (gate_id = "GATE-H3").',
      'Use a LEFT JOIN to link scans with the crew_registry using card_id.',
      'Filter for records where crew name is NULL to identify the cloned card ID.',
    ],
    resolution: `A LEFT JOIN between the security scans and the crew registry exposed a scan from card CARD-999 that had no matching registered employee (name IS NULL). Tracing the travel baggage logs connected that RFID signature to Pilot Sterling, who had cloned a maintenance card to copy the aircraft's propulsion designs.`,
  },
  database: {
    schema: `
CREATE TABLE security_scans (
  scan_id INTEGER PRIMARY KEY,
  card_id TEXT,
  scan_time TEXT,
  gate_id TEXT
);
CREATE TABLE crew_registry (
  employee_id INTEGER PRIMARY KEY,
  card_id TEXT,
  name TEXT,
  department TEXT
);`,
    seed: `
INSERT INTO security_scans VALUES
(1,'CARD-101','22:05:00','GATE-H3'),
(2,'CARD-202','22:15:00','GATE-MAIN'),
(3,'CARD-999','22:45:00','GATE-H3'),
(4,'CARD-303','23:05:00','GATE-H3'),
(5,'CARD-202','23:30:00','GATE-H3');

INSERT INTO crew_registry VALUES
(1001,'CARD-101','John Smith','Engineering'),
(1002,'CARD-202','Agent Carter','Security'),
(1003,'CARD-303','Co-Pilot Sarah','Flight Crew');`,
    tables: [
      {
        name: 'security_scans',
        description: 'RFID door access logs recorded at airport hangar gates',
        columns: [
          { name: 'scan_id', type: 'INTEGER', description: 'Unique log entry ID' },
          { name: 'card_id', type: 'TEXT', description: 'Scanned card RFID key' },
          { name: 'scan_time', type: 'TEXT', description: 'Timestamp of the scan (HH:MM:SS)' },
          { name: 'gate_id', type: 'TEXT', description: 'Gate scanner ID' },
        ],
      },
      {
        name: 'crew_registry',
        description: 'Official airport employees and active security card records',
        columns: [
          { name: 'employee_id', type: 'INTEGER', description: 'Employee registration ID' },
          { name: 'card_id', type: 'TEXT', description: 'Assigned RFID key' },
          { name: 'name', type: 'TEXT', description: 'Employee name' },
          { name: 'department', type: 'TEXT', description: 'Department assignment' },
        ],
      },
    ],
  },
  steps: [
    {
      id: 1,
      title: 'Filter Hangar 3 Scans',
      description: 'Find all security door scans that occurred at Hangar 3 gate scanner ("GATE-H3").',
      queryPrompt: 'Write a query to SELECT all columns from security_scans where gate_id is "GATE-H3".',
      hint1: "Use WHERE gate_id = 'GATE-H3'.",
      hint2: "SELECT * FROM security_scans WHERE gate_id = 'GATE-H3';",
      hint3: "SELECT * FROM security_scans WHERE gate_id = 'GATE-H3';",
      solutionQuery: "SELECT * FROM security_scans WHERE gate_id = 'GATE-H3';",
      unlocksEvidence: ['hangar3_scans'],
      revealedClue: 'Four scans were registered at Hangar 3 overnight. Let\'s match these cards to employees.',
      validationType: 'row_count',
      validationTarget: '4',
    },
    {
      id: 2,
      title: 'LEFT JOIN Scans with Crew',
      description: 'Perform a LEFT JOIN between security_scans (left table) and crew_registry (right table) on card_id to see names for Hangar 3 gates.',
      queryPrompt: 'Write a LEFT JOIN query to combine security_scans and crew_registry on card_id, filtering for gate_id = "GATE-H3".',
      hint1: 'Use: FROM security_scans ss LEFT JOIN crew_registry cr ON ss.card_id = cr.card_id.',
      hint2: "SELECT ss.scan_id, ss.card_id, cr.name FROM security_scans ss LEFT JOIN crew_registry cr ON ss.card_id = cr.card_id WHERE ss.gate_id = 'GATE-H3';",
      hint3: "SELECT ss.scan_id, ss.card_id, cr.name FROM security_scans ss LEFT JOIN crew_registry cr ON ss.card_id = cr.card_id WHERE ss.gate_id = 'GATE-H3';",
      solutionQuery: "SELECT ss.scan_id, ss.card_id, cr.name FROM security_scans ss LEFT JOIN crew_registry cr ON ss.card_id = cr.card_id WHERE ss.gate_id = 'GATE-H3';",
      unlocksEvidence: ['linked_scans'],
      revealedClue: 'One scan does not show a crew member name (it returns NULL). This card was not issued by the airport.',
      validationType: 'row_count',
      validationTarget: '4',
    },
    {
      id: 3,
      title: 'Find the Cloned Card ID',
      description: 'Filter the LEFT JOIN results to show only the security scan that has NO matching employee name (where name IS NULL).',
      queryPrompt: 'Write a LEFT JOIN query that returns only the scan details where the crew name is NULL and gate_id is "GATE-H3".',
      hint1: 'Add "AND cr.name IS NULL" to the WHERE clause.',
      hint2: "SELECT ss.scan_id, ss.card_id, ss.scan_time FROM security_scans ss LEFT JOIN crew_registry cr ON ss.card_id = cr.card_id WHERE ss.gate_id = 'GATE-H3' AND cr.name IS NULL;",
      hint3: "SELECT ss.scan_id, ss.card_id, ss.scan_time FROM security_scans ss LEFT JOIN crew_registry cr ON ss.card_id = cr.card_id WHERE ss.gate_id = 'GATE-H3' AND cr.name IS NULL;",
      solutionQuery: "SELECT ss.scan_id, ss.card_id, ss.scan_time FROM security_scans ss LEFT JOIN crew_registry cr ON ss.card_id = cr.card_id WHERE ss.gate_id = 'GATE-H3' AND cr.name IS NULL;",
      unlocksEvidence: ['cloned_card_id'],
      unlocksDialogue: 'pilot_sterling',
      revealedClue: 'RFID card "CARD-999" was scanned at 22:45:00 but has no matching employee registry. This is our cloned card.',
      validationType: 'value_contains',
      validationTarget: 'CARD-999',
    },
  ],
  suspects: [
    {
      id: 'pilot_sterling',
      name: 'Pilot Sterling',
      age: 41,
      occupation: 'Charter Flight Pilot',
      avatar: '👨‍✈️',
      description: 'The pilot of a private corporate jet parked in the neighboring hangar. He had technical certifications in wireless systems.',
      alibi: 'Claims he was in the airport transit terminal resting between flights.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'wealthy',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_3',
          lines: [
            { speaker: 'detective', text: 'Pilot Sterling. Cloned RFID card CARD-999 was scanned at Hangar 3 at 22:45. Your baggage lock logs show a card writer was activated at 22:40.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I write guest passes for my charter passengers. It\'s standard practice.', emotion: 'confident' },
            { speaker: 'detective', text: 'Guest passes do not carry custom Hangar security signatures. We found diagnostic logs of the prototype on your portable drive.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Alright. Corporate espionage pays more than charter flights ever will. The broker gave me the card signal. I just took the photos.', emotion: 'sad' },
          ],
        },
      ],
    },
    {
      id: 'agent_carter',
      name: 'Agent Carter',
      age: 38,
      occupation: 'Airport Security Officer',
      avatar: '👮‍♂️',
      description: 'The security officer on duty who logged entry at 23:30. Checked Hangar 3 after the breach window.',
      alibi: 'Was doing perimeter checks on the runways.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Officer Carter, did you notice anyone near Hangar 3 at 10:45 PM?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I saw someone walking near the access gate. They scanned their card quickly and went in. I assumed it was engineering.', emotion: 'neutral' },
          ],
        },
      ],
    },
    {
      id: 'john_smith',
      name: 'John Smith',
      age: 49,
      occupation: 'Avionics Engineer',
      avatar: '🔧',
      description: 'The head maintenance engineer for the prototype aircraft.',
      alibi: 'Was in the main workshop calibrating tools.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'John, did you scan in at Hangar 3 at 10:05 PM?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Yes, I was doing a final systems check before leaving. When I left, the security lock engaged normally.', emotion: 'neutral' },
          ],
        },
      ],
    },
  ],
  witnesses: [],
  evidence: [
    {
      id: 'hangar3_scans',
      name: 'Hangar 3 Scanner Log',
      type: 'digital',
      icon: '🚨',
      description: 'Raw door scans captured at the Hangar 3 entrance.',
      foundAt: 'Terminal gate logs',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: '4 door scans registered during the night shift.',
    },
    {
      id: 'linked_scans',
      name: 'Joined Scan Name Records',
      type: 'document',
      icon: '📇',
      description: 'Scans matched to employee names using LEFT JOIN.',
      foundAt: 'Main database files',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: 'Match shows 3 registered crew members and one unknown NULL record.',
    },
    {
      id: 'cloned_card_id',
      name: 'Cloned RFID Card signature',
      type: 'physical',
      icon: '💳',
      description: 'Card signature CARD-999 with no crew record.',
      foundAt: 'RFID Scanner memory',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: 'CARD-999 scanned at 22:45 to breach the Hangar.',
    },
  ],
  answer: {
    culpritId: 'pilot_sterling',
    motive: 'Espionage. Pilot Sterling was contracted by a foreign competitor to steal the avionic designs of the new business jet prototype parked in Hangar 3.',
    keyEvidence: ['hangar3_scans', 'linked_scans', 'cloned_card_id'],
  },
};

export default case017;
