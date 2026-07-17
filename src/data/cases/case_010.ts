import type { Case } from '../../types/game';

const case010: Case = {
  id: 'case_010',
  caseNumber: 'CIB-2024-010',
  title: 'The Art of Deception',
  subtitle: 'Masterworks vanish from the Ravenwood Museum of Modern Art',
  crimeType: 'theft',
  difficulty: 'intermediate',
  district: 'downtown',
  sqlFocus: ['LEFT_JOIN', 'INNER_JOIN'],
  xpReward: 180,
  coinsReward: 360,
  unlockRequirement: 750,
  date: '2024-04-08',
  location: 'Ravenwood Museum of Modern Art (RMMA)',
  assignedOfficer: 'Det. Carlos Vega',
  priority: 'critical',
  narrative: {
    briefing: `Three paintings have been stolen from the Ravenwood Museum of Modern Art during a major public exhibition. Combined value: ₹45 crore. The exhibition had over 400 visitors that day. Security was unusually light — two guards called in sick. CCTV was fully operational, but the stolen paintings were in Gallery 7 which has a CCTV blind spot. You need to JOIN visitor records with CCTV gallery logs to identify who entered Gallery 7 but was NOT captured on any other camera — suggesting they knew about the blind spot.`,
    sceneDescription: `Gallery 7, RMMA. Three empty frames. "The Blue Horizon" by Ravi Shankar (₹18cr), "Midnight Canvas" by Elena Voss (₹14cr), "The Sleeping Tiger" by Amara Diop (₹13cr). The frames show expert cutting — a professional job. Tiny art knife marks. A gallery staff badge was found on the floor — reported stolen 3 days ago.`,
    detectiveNotes: [
      'Three masterworks stolen. Total: ₹45 crore.',
      'Gallery 7 CCTV blind spot — only accessible to insiders.',
      'Two guards called in sick on the same day — suspicious.',
      'A stolen staff badge was used to access the loading bay.',
      'Join visitor logs with CCTV to find who was in Gallery 7 but avoided all other cameras.',
    ],
    resolution: `A LEFT JOIN between visitors and CCTV logs revealed 2 visitors who appeared in Gallery 7 but had NO other camera records — they deliberately avoided all other cameras except the known blind spot in Gallery 7. One of them — Lorenzo Greco — was a former RMMA conservator who knew the camera layout intimately.`,
  },
  database: {
    schema: `
CREATE TABLE visitors (
  visitor_id INTEGER PRIMARY KEY,
  name TEXT,
  ticket_type TEXT,
  entry_time TEXT,
  exit_time TEXT
);
CREATE TABLE cctv_gallery_log (
  log_id INTEGER PRIMARY KEY,
  visitor_id INTEGER,
  gallery TEXT,
  timestamp TEXT,
  camera_id TEXT
);
CREATE TABLE museum_staff (
  staff_id INTEGER PRIMARY KEY,
  name TEXT,
  role TEXT,
  badge_number TEXT,
  status TEXT
);
CREATE TABLE stolen_artworks (
  artwork_id INTEGER PRIMARY KEY,
  title TEXT,
  artist TEXT,
  value_crore REAL,
  gallery TEXT,
  last_confirmed TEXT
);`,
    seed: `
INSERT INTO visitors VALUES
(1,'Priya Sharma','regular','10:00','14:30'),
(2,'Lorenzo Greco','special_event','11:00','15:45'),
(3,'Meena Iyer','student','09:30','12:00'),
(4,'Rolf Hansen','vip','13:00','17:00'),
(5,'Ananya Bose','regular','10:30','13:30'),
(6,'Siddharth Rao','regular','11:30','14:00'),
(7,'Carmen Torres','vip','12:00','16:30'),
(8,'Yemi Adebayo','special_event','11:00','15:45'),
(9,'Fatima Syed','regular','09:00','11:30'),
(10,'David Park','regular','14:00','17:00');

INSERT INTO cctv_gallery_log VALUES
(1,1,'Gallery 1','10:15','CAM-01'),
(2,1,'Gallery 3','10:45','CAM-03'),
(3,1,'Gallery 7','11:30','CAM-07-BLIND'),
(4,3,'Gallery 1','09:45','CAM-01'),
(5,3,'Gallery 2','10:15','CAM-02'),
(6,4,'Gallery 5','13:30','CAM-05'),
(7,4,'Gallery 7','14:00','CAM-07-BLIND'),
(8,5,'Gallery 1','10:45','CAM-01'),
(9,5,'Gallery 2','11:00','CAM-02'),
(10,5,'Gallery 7','11:45','CAM-07-BLIND'),
(11,6,'Gallery 3','12:00','CAM-03'),
(12,6,'Gallery 4','12:30','CAM-04'),
(13,7,'Gallery 6','12:45','CAM-06'),
(14,8,'Gallery 7','11:15','CAM-07-BLIND'),
(15,9,'Gallery 1','09:15','CAM-01'),
(16,10,'Gallery 5','14:30','CAM-05'),
(17,10,'Gallery 7','15:30','CAM-07-BLIND'),
(18,2,'Gallery 7','11:00','CAM-07-BLIND');

INSERT INTO museum_staff VALUES
(1,'Marco Bellini','Head of Security','BADGE-001','active'),
(2,'Lorenzo Greco','Former Conservator','BADGE-042','former'),
(3,'Sunita Patel','Gallery Manager','BADGE-015','active'),
(4,'James Osei','Security Guard','BADGE-028','active'),
(5,'Rita Mendes','Security Guard','BADGE-033','sick_leave');

INSERT INTO stolen_artworks VALUES
(1,'The Blue Horizon','Ravi Shankar',18.0,'Gallery 7','09:00'),
(2,'Midnight Canvas','Elena Voss',14.0,'Gallery 7','09:00'),
(3,'The Sleeping Tiger','Amara Diop',13.0,'Gallery 7','09:00');`,
    tables: [
      {
        name: 'visitors',
        description: 'All museum visitors for the day',
        columns: [
          { name: 'visitor_id', type: 'INTEGER', description: 'Visitor ID' },
          { name: 'name', type: 'TEXT', description: 'Visitor name' },
          { name: 'ticket_type', type: 'TEXT', description: 'regular, vip, student, special_event' },
          { name: 'entry_time', type: 'TEXT', description: 'Entry time' },
          { name: 'exit_time', type: 'TEXT', description: 'Exit time' },
        ],
      },
      {
        name: 'cctv_gallery_log',
        description: 'Gallery CCTV camera records (Gallery 7 has a blind spot)',
        columns: [
          { name: 'log_id', type: 'INTEGER', description: 'Log ID' },
          { name: 'visitor_id', type: 'INTEGER', description: 'Who was captured' },
          { name: 'gallery', type: 'TEXT', description: 'Which gallery' },
          { name: 'timestamp', type: 'TEXT', description: 'When' },
          { name: 'camera_id', type: 'TEXT', description: 'Camera that captured them' },
        ],
      },
      {
        name: 'museum_staff',
        description: 'Museum staff records',
        columns: [
          { name: 'staff_id', type: 'INTEGER', description: 'Staff ID' },
          { name: 'name', type: 'TEXT', description: 'Staff name' },
          { name: 'role', type: 'TEXT', description: 'Job role' },
          { name: 'badge_number', type: 'TEXT', description: 'Security badge' },
          { name: 'status', type: 'TEXT', description: 'active, former, sick_leave' },
        ],
      },
    ],
  },
  steps: [
    {
      id: 1,
      title: 'Find Gallery 7 Visitors',
      description: 'First, find all visitors who appeared in Gallery 7 using the CCTV log.',
      queryPrompt: "Find all visitor_ids who were recorded in 'Gallery 7' from cctv_gallery_log.",
      hint1: "Filter the cctv_gallery_log by gallery = 'Gallery 7'.",
      hint2: "SELECT DISTINCT visitor_id FROM cctv_gallery_log WHERE gallery = 'Gallery 7';",
      hint3: "SELECT DISTINCT visitor_id FROM cctv_gallery_log WHERE gallery = 'Gallery 7';",
      solutionQuery: "SELECT DISTINCT visitor_id FROM cctv_gallery_log WHERE gallery = 'Gallery 7';",
      unlocksEvidence: ['gallery7_visitors'],
      revealedClue: '6 visitors appeared in Gallery 7. Now find which of them avoided ALL other cameras — that\'s suspicious.',
      validationType: 'row_count',
      validationTarget: '6',
    },
    {
      id: 2,
      title: 'Find Visitors with NO Other Camera Records',
      description: 'Use a LEFT JOIN to find visitors who were in Gallery 7 but had NO records in other galleries. Visitors who avoided cameras knew about the blind spot.',
      queryPrompt: 'Find visitors who appeared in Gallery 7 but have NO records in any other gallery.',
      hint1: 'This requires joining the Gallery 7 visitors with the full CCTV log using LEFT JOIN, then looking for NULLs where no other gallery match exists.',
      hint2: "Get Gallery 7 visitors, then LEFT JOIN with cctv_gallery_log WHERE gallery != 'Gallery 7'. Rows with NULL in the joined table had no other sightings.",
      hint3: `SELECT DISTINCT v.name, g7.visitor_id
FROM (SELECT DISTINCT visitor_id FROM cctv_gallery_log WHERE gallery = 'Gallery 7') g7
JOIN visitors v ON v.visitor_id = g7.visitor_id
LEFT JOIN cctv_gallery_log other ON other.visitor_id = g7.visitor_id AND other.gallery != 'Gallery 7'
WHERE other.log_id IS NULL;`,
      solutionQuery: `SELECT DISTINCT v.name, g7.visitor_id
FROM (SELECT DISTINCT visitor_id FROM cctv_gallery_log WHERE gallery = 'Gallery 7') g7
JOIN visitors v ON v.visitor_id = g7.visitor_id
LEFT JOIN cctv_gallery_log other ON other.visitor_id = g7.visitor_id AND other.gallery != 'Gallery 7'
WHERE other.log_id IS NULL;`,
      unlocksEvidence: ['camera_avoiders'],
      revealedClue: "Two visitors were ONLY captured in Gallery 7 — Lorenzo Greco and Yemi Adebayo. Both were on 'special_event' tickets. Now check the staff registry for these suspect names.",
      validationType: 'row_count',
      validationTarget: '2',
    },
    {
      id: 3,
      title: 'Identify Owner of Scanned Badge',
      description: 'A badge (BADGE-042) was scanned at the loading bay after the theft. Look up this badge in the museum_staff registry to find who it belonged to.',
      queryPrompt: "Find the staff record where badge_number is 'BADGE-042'.",
      hint1: "Use a WHERE clause to filter badge_number = 'BADGE-042'.",
      hint2: "SELECT * FROM museum_staff WHERE badge_number = 'BADGE-042';",
      hint3: "SELECT * FROM museum_staff WHERE badge_number = 'BADGE-042';",
      solutionQuery: "SELECT * FROM museum_staff WHERE badge_number = 'BADGE-042';",
      unlocksEvidence: ['greco_status_log'],
      unlocksDialogue: 'lorenzo_greco',
      revealedClue: "The badge BADGE-042 belongs to Lorenzo Greco, a 'Former Conservator'. This directly links our camera-avoiding suspect to the badge found at the scene.",
      validationType: 'value_contains',
      validationTarget: 'Lorenzo Greco',
    },
  ],
  suspects: [
    {
      id: 'lorenzo_greco',
      name: 'Lorenzo Greco',
      age: 49,
      occupation: 'Former RMMA Conservator (now private art dealer)',
      avatar: '🎨',
      description: 'Former RMMA conservator who oversaw Gallery 7\'s renovation — and knew exactly where the camera blind spot was. Now a private art dealer. His badge (BADGE-042) was the one found at the scene.',
      alibi: 'Claims he was in Gallery 7 only briefly for personal nostalgia.',
      criminalHistory: ['Questioned in 2019 Florence art theft — never charged'],
      relationships: [{ person: 'RMMA', type: 'Former employer — left under disputed circumstances' }],
      financialStatus: 'wealthy',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_3',
          lines: [
            { speaker: 'detective', text: 'Mr. Greco. You were only captured in Gallery 7. Every other camera in the museum — you avoided them all.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I know this museum intimately. I simply knew where to walk.', emotion: 'confident' },
            { speaker: 'detective', text: 'Your old badge was found at the crime scene.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'That badge was reported stolen three weeks ago. Someone is setting me up.', emotion: 'nervous' },
            { speaker: 'detective', text: 'The loading bay access logs show badge BADGE-042 at 3:45 PM. The same badge you "reported stolen" two days after that access.', emotion: 'neutral' },
            { speaker: 'suspect', text: '...I want to speak to my lawyer.', emotion: 'neutral' },
          ],
        },
      ],
    },
    {
      id: 'yemi_adebayo',
      name: 'Yemi Adebayo',
      age: 33,
      occupation: 'Art Journalist',
      avatar: '📰',
      description: 'Was covering the special event exhibition. Also only captured in Gallery 7. Claims he was taking notes, not photos.',
      alibi: 'Says he was doing research and didn\'t go to other galleries.',
      criminalHistory: [],
      relationships: [{ person: 'Lorenzo Greco', type: 'Professional acquaintance — interviewed him in 2023' }],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_2',
          lines: [
            { speaker: 'detective', text: 'Mr. Adebayo. You were only captured in Gallery 7. Why did you not visit any other galleries?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I was specifically here to cover the three paintings in Gallery 7 for my article. I had no reason to visit other galleries.', emotion: 'neutral' },
            { speaker: 'detective', text: 'And you know Lorenzo Greco?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I interviewed him once, years ago. I barely remember him.', emotion: 'neutral' },
          ],
        },
      ],
    },
    {
      id: 'rita_mendes',
      name: 'Rita Mendes',
      age: 28,
      occupation: 'Security Guard (On Sick Leave)',
      avatar: '👮‍♀️',
      description: 'A museum security officer who reported sick the day before the heist. Her credentials remained active.',
      alibi: 'Was recovering at home from flu.',
      criminalHistory: [],
      relationships: [],
      financialStatus: 'poor',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Officer Mendes, did you share your access keys or badge with anyone before taking leave?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Absolutely not. My badge BADGE-033 was with me in my house the entire time.', emotion: 'neutral' },
          ],
        },
      ],
    },
  ],
  witnesses: [
    {
      id: 'w1',
      name: 'Gallery Manager Sunita Patel',
      age: 41,
      occupation: 'Gallery Manager',
      reliabilityScore: 9,
      statement: 'Lorenzo Greco oversaw the Gallery 7 renovation in 2021. He specifically chose the camera layout — and the one gap in coverage near the east wall. If anyone knew about the blind spot, it was him.',
      location: 'RMMA Administration Office',
      timeInterviewed: '18:00',
    },
  ],
  evidence: [
    {
      id: 'gallery7_visitors',
      name: 'Gallery 7 Visitor List',
      type: 'digital',
      icon: '📷',
      description: 'All visitors who appeared in Gallery 7 CCTV',
      foundAt: 'CCTV System',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: '6 visitors in Gallery 7. Need to find who avoided all other cameras.',
    },
    {
      id: 'camera_avoiders',
      name: 'Camera-Avoiding Visitors',
      type: 'digital',
      icon: '🎯',
      description: 'Visitors with ONLY Gallery 7 records — no other camera captures',
      foundAt: 'CCTV Analysis',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: 'Lorenzo Greco and Yemi Adebayo. Both deliberately avoided all other cameras.',
    },
    {
      id: 'greco_status_log',
      name: 'Greco Former Status Record',
      type: 'document',
      icon: '📄',
      description: 'Staff termination log for Lorenzo Greco matching badge BADGE-042.',
      foundAt: 'Staff Registry',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: 'Greco was marked as former staff member after a dispute in 2022.',
    },
    {
      id: 'stolen_badge',
      name: 'Badge BADGE-042 at Crime Scene',
      type: 'physical',
      icon: '🪪',
      description: 'Lorenzo Greco\'s former museum badge found at loading bay',
      foundAt: 'Loading Bay access log',
      isUnlocked: true,
      details: 'Used to access the loading bay at 15:45 — after the theft.',
    },
  ],
  answer: {
    culpritId: 'lorenzo_greco',
    motive: 'Revenge against RMMA for disputing his work and a lucrative deal with a private collector. Lorenzo used his insider knowledge of the camera blind spot and his former badge to orchestrate the theft.',
    keyEvidence: ['gallery7_visitors', 'camera_avoiders', 'greco_status_log', 'stolen_badge'],
  },
};

export default case010;
