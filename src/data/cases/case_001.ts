import type { Case } from '../../types/game';

const case001: Case = {
  id: 'case_001',
  caseNumber: 'CIB-2024-001',
  title: 'The Missing Necklace',
  subtitle: 'A priceless heirloom vanishes from Ravenwood Museum',
  crimeType: 'theft',
  difficulty: 'beginner',
  district: 'downtown',
  sqlFocus: ['SELECT'],
  xpReward: 50,
  coinsReward: 100,
  unlockRequirement: 0,
  date: '2024-03-12',
  location: 'Ravenwood City Museum, Downtown',
  assignedOfficer: 'Sgt. Marcus Webb',
  priority: 'high',

  narrative: {
    briefing: `A 19th-century diamond necklace worth ₹4.2 crore has gone missing from the Ravenwood City Museum's Heritage Gallery. The necklace — "The Duchess's Tear" — disappeared sometime between 6 PM and 8 PM yesterday evening. Museum security discovered the empty display case during closing rounds. No alarms were triggered. CCTV in Gallery 3 malfunctioned that evening. Your job: identify every visitor who entered the Heritage Gallery and narrow down our suspects.`,
    sceneDescription: `Gallery 3 of the Ravenwood Museum. The diamond necklace display case has been pried open — expertly, with no visible tool marks. A faint scent of cologne lingers near the case. One of the velvet cushions has been moved. A small folded note was found behind the case: "The jewel returns home." The CCTV camera in the corner has its lens obscured with black tape.`,
    detectiveNotes: [
      'Necklace was last confirmed present at 5:45 PM by guard Thomas Reed.',
      'CCTV in Gallery 3 was deliberately covered — an inside job?',
      'No forced entry. Thief knew the museum layout.',
      'The note "The jewel returns home" suggests personal motive.',
      'Museum visitor log is our best lead — filter it down to who had access during the theft window.',
      'Watch the ticket types: a "maintenance" ticket with no scheduled work would be a disguise.',
    ],
    resolution: `Your query identified Marcus Holt — a former museum curator who was fired three years ago after the necklace was controversially sold to the museum by his family. He believes the necklace was stolen from his ancestors. He entered the museum disguised as a maintenance worker and used his old access card. The "Duchess's Tear" was recovered from his apartment. Case closed.`,
  },

  database: {
    schema: `
CREATE TABLE visitors (
  visitor_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  age INTEGER,
  ticket_type TEXT,
  entry_time TEXT,
  exit_time TEXT,
  gallery_visited TEXT
);

CREATE TABLE museum_staff (
  staff_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT,
  shift TEXT,
  access_level TEXT
);

CREATE TABLE cctv_logs (
  log_id INTEGER PRIMARY KEY,
  camera_id TEXT,
  location TEXT,
  event TEXT,
  timestamp TEXT
);
    `,
    seed: `
INSERT INTO visitors VALUES
(1, 'Priya Sharma', 34, 'regular', '14:00', '16:30', 'Gallery 1, Gallery 2'),
(2, 'Marcus Holt', 52, 'maintenance', '15:30', '19:45', 'Gallery 3, Basement'),
(3, 'Aisha Patel', 28, 'regular', '13:00', '15:00', 'Gallery 1'),
(4, 'Robert Chen', 45, 'vip', '16:00', '20:00', 'Gallery 2, Gallery 3'),
(5, 'Sofia Reyes', 31, 'student', '10:00', '12:00', 'Gallery 1, Gallery 3'),
(6, 'Tom Bradley', 67, 'senior', '09:00', '11:30', 'Gallery 1, Gallery 2'),
(7, 'Nina Volkov', 39, 'regular', '17:00', '20:30', 'Gallery 3'),
(8, 'James Park', 25, 'student', '11:00', '13:00', 'Gallery 2'),
(9, 'Claire Dubois', 41, 'vip', '18:00', '19:30', 'Gallery 3'),
(10, 'Daniel Osei', 36, 'regular', '14:30', '16:00', 'Gallery 1');

INSERT INTO museum_staff VALUES
(1, 'Thomas Reed', 'Security Guard', 'day', 'gallery'),
(2, 'Martha Lopez', 'Curator', 'day', 'admin'),
(3, 'Kevin Zhao', 'Janitor', 'evening', 'maintenance'),
(4, 'Sandra Mills', 'Ticket Desk', 'day', 'entrance');

INSERT INTO cctv_logs VALUES
(1, 'CAM-01', 'Main Entrance', 'Person entered', '14:00:12'),
(2, 'CAM-03', 'Gallery 3', 'Camera obstructed', '17:55:44'),
(3, 'CAM-01', 'Main Entrance', 'Person exited', '19:45:22'),
(4, 'CAM-02', 'Gallery 2', 'Normal activity', '16:30:00'),
(5, 'CAM-03', 'Gallery 3', 'Camera restored', '20:10:00');
    `,
    tables: [
      {
        name: 'visitors',
        description: 'All museum visitors for the day of the theft',
        columns: [
          { name: 'visitor_id', type: 'INTEGER', description: 'Unique visitor ID' },
          { name: 'name', type: 'TEXT', description: 'Full name of visitor' },
          { name: 'age', type: 'INTEGER', description: 'Age of visitor' },
          { name: 'ticket_type', type: 'TEXT', description: 'Type of ticket: regular, vip, student, senior, maintenance' },
          { name: 'entry_time', type: 'TEXT', description: 'Time of entry (HH:MM)' },
          { name: 'exit_time', type: 'TEXT', description: 'Time of exit (HH:MM)' },
          { name: 'gallery_visited', type: 'TEXT', description: 'Galleries the visitor accessed' },
        ],
      },
      {
        name: 'museum_staff',
        description: 'Museum employees on duty',
        columns: [
          { name: 'staff_id', type: 'INTEGER', description: 'Staff ID' },
          { name: 'name', type: 'TEXT', description: 'Staff name' },
          { name: 'role', type: 'TEXT', description: 'Job role' },
          { name: 'shift', type: 'TEXT', description: 'Shift: day or evening' },
          { name: 'access_level', type: 'TEXT', description: 'What areas they can access' },
        ],
      },
      {
        name: 'cctv_logs',
        description: 'CCTV camera event logs',
        columns: [
          { name: 'log_id', type: 'INTEGER', description: 'Log entry ID' },
          { name: 'camera_id', type: 'TEXT', description: 'Camera identifier' },
          { name: 'location', type: 'TEXT', description: 'Where the camera is located' },
          { name: 'event', type: 'TEXT', description: 'What the camera recorded' },
          { name: 'timestamp', type: 'TEXT', description: 'When the event occurred' },
        ],
      },
    ],
  },

  steps: [
    {
      id: 1,
      title: 'Query the Visitor Log',
      description: 'The museum visitor log has records of everyone who entered today. Start by retrieving ALL visitor records to get a picture of who was in the building.',
      queryPrompt: 'Write a SQL query to retrieve all records from the visitors table.',
      hint1: 'You need to look at the visitor records. Think about how to retrieve all information from a table.',
      hint2: 'The SELECT statement retrieves data. Use * to select all columns from a table.',
      hint3: 'Try: SELECT * FROM visitors;',
      solutionQuery: 'SELECT * FROM visitors;',
      unlocksEvidence: ['visitor_log'],
      revealedClue: 'You can see all visitors. Several people accessed Gallery 3 — the crime scene. Time to narrow it down.',
      validationType: 'row_count',
      validationTarget: '10',
    },
    {
      id: 2,
      title: 'Find Gallery 3 Visitors',
      description: 'The necklace was in Gallery 3. Focus on visitors who specifically visited Gallery 3 — they had physical access to the crime scene.',
      queryPrompt: 'Write a query to find all visitors who visited Gallery 3.',
      hint1: 'You need to filter visitors based on which gallery they visited.',
      hint2: 'Use the WHERE clause to filter rows. Look at the gallery_visited column.',
      hint3: 'Try: SELECT * FROM visitors WHERE gallery_visited LIKE \'%Gallery 3%\';',
      solutionQuery: "SELECT * FROM visitors WHERE gallery_visited LIKE '%Gallery 3%';",
      unlocksEvidence: ['gallery3_access_list'],
      revealedClue: 'Gallery 3 was accessed by 5 people: Marcus Holt, Robert Chen, Sofia Reyes, Nina Volkov, and Claire Dubois. The CCTV was covered at 17:55 — narrow down to who was still there during the theft window.',
      validationType: 'row_count',
      validationTarget: '5',
    },
    {
      id: 3,
      title: 'Narrow to the Theft Window',
      description: 'The theft happened between 6 PM (18:00) and 8 PM (20:00). Of the Gallery 3 visitors, find those who were still inside during that window — i.e. who visited Gallery 3 AND exited at or after 18:00.',
      queryPrompt: "Find visitors whose gallery_visited includes Gallery 3 AND who exited at or after '18:00'.",
      hint1: 'Combine two conditions with AND: one for the gallery, one for the exit time.',
      hint2: "Use WHERE gallery_visited LIKE '%Gallery 3%' AND exit_time >= '18:00'.",
      hint3: "SELECT name, ticket_type, exit_time FROM visitors WHERE gallery_visited LIKE '%Gallery 3%' AND exit_time >= '18:00';",
      solutionQuery: "SELECT name, ticket_type, exit_time FROM visitors WHERE gallery_visited LIKE '%Gallery 3%' AND exit_time >= '18:00';",
      unlocksEvidence: ['after_hours_log'],
      revealedClue: "Four Gallery 3 visitors were still inside during the theft window: Marcus Holt, Robert Chen, Nina Volkov and Claire Dubois. But look at their ticket types — one of them didn't enter as an ordinary guest at all.",
      validationType: 'row_count',
      validationTarget: '4',
    },
    {
      id: 4,
      title: 'Unmask the Insider',
      description: "No maintenance work was scheduled that day, yet someone entered on a 'maintenance' ticket — the kind that grants back-of-house and basement access. Of the Gallery 3 visitors, find who entered on a maintenance ticket.",
      queryPrompt: "Find the Gallery 3 visitor whose ticket_type is 'maintenance'.",
      hint1: 'Filter Gallery 3 visitors by their ticket_type.',
      hint2: "Use WHERE gallery_visited LIKE '%Gallery 3%' AND ticket_type = 'maintenance'.",
      hint3: "SELECT * FROM visitors WHERE gallery_visited LIKE '%Gallery 3%' AND ticket_type = 'maintenance';",
      solutionQuery: "SELECT * FROM visitors WHERE gallery_visited LIKE '%Gallery 3%' AND ticket_type = 'maintenance';",
      unlocksEvidence: ['insider_id'],
      unlocksDialogue: 'marcus_holt',
      revealedClue: "Only one person fits: Marcus Holt entered on a 'maintenance' ticket despite no work being scheduled, reached Gallery 3 AND the basement, and stayed deep into the theft window. He used old access to walk straight to the necklace. He's our thief.",
      validationType: 'value_contains',
      validationTarget: 'Marcus Holt',
    },
  ],

  suspects: [
    {
      id: 'marcus_holt',
      name: 'Marcus Holt',
      age: 52,
      occupation: 'Former Museum Curator (Retired)',
      avatar: '👨‍💼',
      description: 'A distinguished-looking man with silver hair and sharp eyes. Entered on a maintenance ticket despite no maintenance work being scheduled that day.',
      alibi: 'Claims he was fixing an HVAC unit in the basement.',
      criminalHistory: [],
      relationships: [{ person: 'Ravenwood Museum', type: 'Former employer — fired 3 years ago' }],
      financialStatus: 'middle',
      vehicle: 'Silver Toyota Corolla',
      phone: '+91-98765-43210',
      email: 'mholt52@rmail.com',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_4',
          lines: [
            { speaker: 'detective', text: 'Mr. Holt. What brings a retired curator back to the museum... on a maintenance ticket?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I... still have contacts here. Someone needed help with the old heating system. It\'s a volunteer thing.', emotion: 'nervous' },
            { speaker: 'detective', text: 'You were in Gallery 3. The same gallery where a priceless necklace disappeared.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I walked through. Briefly. I wanted to see the Heritage collection. Is that a crime?', emotion: 'angry' },
            { speaker: 'detective', text: 'That necklace belonged to your family, didn\'t it, Mr. Holt?', emotion: 'neutral' },
            { speaker: 'suspect', text: '...', emotion: 'sad' },
            { speaker: 'detective', text: 'Your database record shows you as the last maintenance entry with Gallery 3 access. Your exit time aligns perfectly with the theft window.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'It was OURS. My grandfather sold it under duress during the partition. The museum acquired it illegally. I just took back what was stolen from us.', emotion: 'angry' },
          ],
        },
      ],
    },
    {
      id: 'nina_volkov',
      name: 'Nina Volkov',
      age: 39,
      occupation: 'Art Dealer',
      avatar: '👩‍🎨',
      description: 'Elegantly dressed, frequent visitor to the museum. Has connections in the international art market.',
      alibi: 'Was attending a private viewing in an adjacent gallery.',
      criminalHistory: ['Questioned in 2021 Zurich art fraud case — never charged'],
      relationships: [{ person: 'Robert Chen', type: 'Business associate' }],
      financialStatus: 'wealthy',
      vehicle: 'Black Mercedes E-Class',
      phone: '+91-77700-55555',
      email: 'nina.v@volkovart.com',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_2',
          lines: [
            { speaker: 'detective', text: 'Ms. Volkov, you were one of the last people in Gallery 3. What were you doing there?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Appreciating the collection, Detective. That\'s what museums are for.', emotion: 'confident' },
            { speaker: 'detective', text: 'Your past in Zurich is noted. A stolen necklace would fetch quite a price on the private market.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I\'ve been exonerated of all suspicion in that case. I do not steal. I deal in legal acquisitions.', emotion: 'angry' },
          ],
        },
      ],
    },
    {
      id: 'robert_chen',
      name: 'Robert Chen',
      age: 45,
      occupation: 'Property Developer',
      avatar: '🧑‍💼',
      description: 'A VIP patron of the museum. Recently made a large donation to the Heritage Wing.',
      alibi: 'Was with museum director at a fundraising dinner after 7 PM.',
      criminalHistory: [],
      relationships: [{ person: 'Nina Volkov', type: 'Business associate' }],
      financialStatus: 'wealthy',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_2',
          lines: [
            { speaker: 'detective', text: 'Mr. Chen, you were in Gallery 3 for several hours. See anything unusual?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Nothing out of the ordinary. I was inspecting the gallery for a potential sponsorship proposal.', emotion: 'confident' },
          ],
        },
      ],
    },
  ],

  witnesses: [
    {
      id: 'w1',
      name: 'Thomas Reed',
      age: 55,
      occupation: 'Security Guard',
      reliabilityScore: 9,
      statement: 'The necklace was definitely there at 5:45 PM during my routine check. I specifically looked at it because a visitor had been lingering nearby. The visitor was male, tall, silver-haired. Seemed very interested in the exhibit.',
      location: 'Heritage Gallery, Museum Security Office',
      timeInterviewed: '21:00',
    },
    {
      id: 'w2',
      name: 'Sofia Reyes',
      age: 31,
      occupation: 'Art History Student',
      reliabilityScore: 7,
      statement: 'I noticed an older man in Gallery 3 around 5:30. He was wearing a maintenance jacket but didn\'t look like maintenance staff — too well-dressed underneath. He was studying the necklace very intently.',
      location: 'Gallery 1',
      timeInterviewed: '21:30',
    },
  ],

  evidence: [
    {
      id: 'visitor_log',
      name: 'Museum Visitor Log',
      type: 'document',
      icon: '📋',
      description: 'Complete visitor records for the day',
      foundAt: 'Museum Reception',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: '10 visitors recorded. Multiple people accessed Gallery 3.',
    },
    {
      id: 'gallery3_access_list',
      name: 'Gallery 3 Access Records',
      type: 'document',
      icon: '📄',
      description: 'Filtered list of who accessed Gallery 3',
      foundAt: 'Security Database',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: '5 visitors accessed Gallery 3. Marcus Holt used a maintenance ticket.',
    },
    {
      id: 'after_hours_log',
      name: 'Theft-Window Presence Log',
      type: 'document',
      icon: '⏰',
      description: 'Gallery 3 visitors still inside during the theft window (18:00–20:00)',
      foundAt: 'CCTV Analysis',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: 'Marcus Holt, Robert Chen, Nina Volkov and Claire Dubois remained after 18:00.',
    },
    {
      id: 'insider_id',
      name: 'Maintenance Ticket Anomaly',
      type: 'document',
      icon: '🪪',
      description: 'The only Gallery 3 visitor who entered on a maintenance ticket',
      foundAt: 'Ticketing System',
      isUnlocked: false,
      unlockCondition: 'step_4',
      details: "Marcus Holt — 'maintenance' ticket with no scheduled work. Gallery 3 + basement access during the theft window.",
    },
    {
      id: 'black_tape',
      name: 'Black Camera Tape',
      type: 'physical',
      icon: '🎥',
      description: 'Electrical tape used to cover the Gallery 3 CCTV camera',
      foundAt: 'CCTV Camera CAM-03',
      isUnlocked: true,
      details: 'Professional-grade electrical tape. No fingerprints found — gloves were used.',
    },
    {
      id: 'cologne_trace',
      name: 'Cologne Scent Trace',
      type: 'biological',
      icon: '🧪',
      description: 'Faint cologne residue near the display case',
      foundAt: 'Heritage Gallery display case',
      isUnlocked: true,
      details: 'Fragrance analysis: Byredo Bal d\'Afrique — an expensive imported brand.',
    },
    {
      id: 'mystery_note',
      name: '"The jewel returns home"',
      type: 'document',
      icon: '📝',
      description: 'A handwritten note left behind by the thief',
      foundAt: 'Behind the display case',
      isUnlocked: true,
      details: 'Handwritten in fountain pen ink. Personal and deliberate — this was not a professional heist for profit.',
    },
  ],

  answer: {
    culpritId: 'marcus_holt',
    motive: 'Marcus Holt believes the necklace was stolen from his family during the partition era and that the museum acquired it illegally. He was taking back what he considered rightfully his.',
    keyEvidence: ['visitor_log', 'gallery3_access_list', 'after_hours_log', 'insider_id', 'mystery_note'],
  },

  achievements: ['first_solve'],
};

export default case001;
