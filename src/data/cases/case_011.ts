import type { Case } from '../../types/game';

const case011: Case = {
  id: 'case_011',
  caseNumber: 'CIB-2024-011',
  title: 'The Champion Pug Ransom',
  subtitle: 'A prized show pug is stolen from the University district',
  crimeType: 'kidnapping',
  difficulty: 'beginner',
  district: 'university',
  sqlFocus: ['ORDER_BY', 'LIMIT'],
  xpReward: 100,
  coinsReward: 200,
  unlockRequirement: 900,
  date: '2024-04-14',
  location: 'Ravenwood University Campus, University District',
  assignedOfficer: 'Det. Alex Mercer',
  priority: 'medium',
  narrative: {
    briefing: `The university president's prized champion show pug, "Sir Wellington," has been kidnapped from the faculty lawns. A ransom note demanding ₹5,00,000 has been left. Security logs recorded several phone calls and messages routed through campus cell towers during the incident. You need to use ORDER BY and LIMIT to find the longest ransom call and trace it back to the perpetrator's location.`,
    sceneDescription: `The faculty lawn, Ravenwood University. A broken dog collar. A ransom note composed of cutout newspaper letters: "PAY 5 LAKHS OR THE PUG GETS SHAVED." The grass nearby shows heavy boot prints leading toward the parking lot.`,
    detectiveNotes: [
      'Sir Wellington stolen between 2:00 PM and 3:00 PM.',
      'Kidnapper made a call to the president\'s private line.',
      'Longest call is likely the one where ransom terms were spoken.',
      'Identify the caller\'s phone number by finding the longest duration call.',
      'Trace that call\'s tower to pin the location.',
      'The number is a burner — match it against the gate visitor register to name the owner.',
    ],
    resolution: `Sorting the calls by duration revealed a 245-second call from +91-99887-76655, routed through TOWER-42 at the President's Lawn. The number was a burner, but cross-referencing it against the campus visitor register showed it had been signed in at the gate by Harold Pinnacle — a rival dog breeder who wanted to disqualify Sir Wellington from the national championship. Sir Wellington was found safe and happy in Harold's suburban kennel.`,
  },
  database: {
    schema: `
CREATE TABLE ransom_calls (
  call_id INTEGER PRIMARY KEY,
  incoming_number TEXT,
  duration_sec INTEGER,
  tower_id TEXT,
  timestamp TEXT
);
CREATE TABLE cell_towers (
  tower_id TEXT PRIMARY KEY,
  location_name TEXT,
  coverage_radius_m INTEGER
);
CREATE TABLE campus_visitors (
  visitor_id INTEGER PRIMARY KEY,
  name TEXT,
  phone TEXT,
  vehicle_plate TEXT,
  entry_time TEXT
);`,
    seed: `
INSERT INTO ransom_calls VALUES
(1,'+91-98765-43210',15,'TOWER-10','14:05:00'),
(2,'+91-99887-76655',245,'TOWER-42','14:15:00'),
(3,'+91-91234-56789',60,'TOWER-10','14:18:00'),
(4,'+91-93456-78901',45,'TOWER-15','14:22:00'),
(5,'+91-99887-76655',12,'TOWER-42','14:30:00'),
(6,'+91-95678-90123',90,'TOWER-15','14:45:00');

INSERT INTO cell_towers VALUES
('TOWER-10','Main Gate',200),
('TOWER-15','Science Block',150),
('TOWER-42','President Lawn / Kennels',100);

INSERT INTO campus_visitors VALUES
(1,'Harold Pinnacle','+91-99887-76655','DL-3C-AB-1234','13:45'),
(2,'Sara Barker','+91-90011-22334','MH-12-PQ-5678','14:00'),
(3,'Devendra Shastri','+91-93322-11009','HR-26-XY-9012','14:10');`,
    tables: [
      {
        name: 'ransom_calls',
        description: 'Call logs routed during the kidnapping window',
        columns: [
          { name: 'call_id', type: 'INTEGER', description: 'Unique call log ID' },
          { name: 'incoming_number', type: 'TEXT', description: 'Caller phone number' },
          { name: 'duration_sec', type: 'INTEGER', description: 'Duration of the call in seconds' },
          { name: 'tower_id', type: 'TEXT', description: 'Cell tower routing the call' },
          { name: 'timestamp', type: 'TEXT', description: 'Time of call (HH:MM:SS)' },
        ],
      },
      {
        name: 'cell_towers',
        description: 'Campus cellular tower locations',
        columns: [
          { name: 'tower_id', type: 'TEXT', description: 'Tower ID' },
          { name: 'location_name', type: 'TEXT', description: 'Geographical landmark name' },
          { name: 'coverage_radius_m', type: 'INTEGER', description: 'Signal radius in meters' },
        ],
      },
      {
        name: 'campus_visitors',
        description: 'Visitors and vehicles logged at the campus gates',
        columns: [
          { name: 'visitor_id', type: 'INTEGER', description: 'Unique visitor entry ID' },
          { name: 'name', type: 'TEXT', description: 'Visitor name given at the gate' },
          { name: 'phone', type: 'TEXT', description: 'Contact number registered at entry' },
          { name: 'vehicle_plate', type: 'TEXT', description: 'Vehicle registration plate' },
          { name: 'entry_time', type: 'TEXT', description: 'Gate entry time (HH:MM)' },
        ],
      },
    ],
  },
  steps: [
    {
      id: 1,
      title: 'Identify the Longest Ransom Call',
      description: 'Sort the ransom calls by duration in descending order and limit the result to the single longest call to find the suspect\'s phone number.',
      queryPrompt: 'Write a query to SELECT the incoming_number and duration_sec from ransom_calls, sorted by duration_sec in descending order, showing only the top 1 result.',
      hint1: 'Use ORDER BY duration_sec DESC.',
      hint2: 'Combine with LIMIT 1.',
      hint3: 'SELECT incoming_number, duration_sec FROM ransom_calls ORDER BY duration_sec DESC LIMIT 1;',
      solutionQuery: 'SELECT incoming_number, duration_sec FROM ransom_calls ORDER BY duration_sec DESC LIMIT 1;',
      unlocksEvidence: ['ransom_call_number'],
      revealedClue: 'The longest call lasted 245 seconds and came from the phone number +91-99887-76655.',
      validationType: 'value_contains',
      validationTarget: '+91-99887-76655',
    },
    {
      id: 2,
      title: 'Trace the Call to a Location',
      description: 'Trace that phone number to the cell tower that routed its calls, then join the tower directory to reveal where on campus the call originated.',
      queryPrompt: "Join ransom_calls with cell_towers to find the tower_id and location_name for calls from '+91-99887-76655'.",
      hint1: "Filter ransom_calls to incoming_number = '+91-99887-76655', then JOIN cell_towers on tower_id.",
      hint2: "SELECT DISTINCT r.tower_id, c.location_name FROM ransom_calls r JOIN cell_towers c ON r.tower_id = c.tower_id WHERE r.incoming_number = '+91-99887-76655';",
      hint3: "SELECT DISTINCT r.tower_id, c.location_name FROM ransom_calls r JOIN cell_towers c ON r.tower_id = c.tower_id WHERE r.incoming_number = '+91-99887-76655';",
      solutionQuery: "SELECT DISTINCT r.tower_id, c.location_name FROM ransom_calls r JOIN cell_towers c ON r.tower_id = c.tower_id WHERE r.incoming_number = '+91-99887-76655';",
      unlocksEvidence: ['tower_location'],
      revealedClue: "The ransom calls were routed through TOWER-42, which covers the President's Lawn and kennels — right at the crime scene. But the number is a burner with no listed owner. Cross-reference it against the campus visitor register to see who signed in with it.",
      validationType: 'value_contains',
      validationTarget: 'TOWER-42',
    },
    {
      id: 3,
      title: 'Unmask the Caller',
      description: 'The ransom number is a burner, but whoever used it had to sign in at the campus gate. Cross-reference that phone number against the visitor register to reveal who it belongs to.',
      queryPrompt: "Write a query to find the campus_visitors record whose phone matches the ransom number '+91-99887-76655'.",
      hint1: "Use a WHERE clause on the phone column: WHERE phone = '+91-99887-76655'.",
      hint2: "SELECT * FROM campus_visitors WHERE phone = '+91-99887-76655';",
      hint3: "SELECT * FROM campus_visitors WHERE phone = '+91-99887-76655';",
      solutionQuery: "SELECT * FROM campus_visitors WHERE phone = '+91-99887-76655';",
      unlocksEvidence: ['vehicle_sighting'],
      unlocksDialogue: 'harold_pinnacle',
      revealedClue: "The ransom number is registered to Harold Pinnacle, who signed in at 13:45 driving vehicle DL-3C-AB-1234 — parking beside the kennel lawn minutes before Sir Wellington vanished.",
      validationType: 'value_contains',
      validationTarget: 'Harold Pinnacle',
    },
  ],
  suspects: [
    {
      id: 'harold_pinnacle',
      name: 'Harold Pinnacle',
      age: 44,
      occupation: 'Professional Dog Breeder',
      avatar: '🎩',
      description: 'A wealthy breeder whose champion pug lost to Sir Wellington in last year\'s trophy finals. He was seen parking near the kennels at 1:45 PM.',
      alibi: 'Claims he was in the university library reading veterinary journals.',
      criminalHistory: ['Fined in 2021 for competitive misconduct'],
      relationships: [{ person: 'University President', type: 'Professional rival' }],
      financialStatus: 'wealthy',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_3',
          lines: [
            { speaker: 'detective', text: 'Mr. Pinnacle, your phone was connected to TOWER-42 at 2:15 PM, matching the exact time and location of the kidnapping.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I... I was just walking around the campus garden. Can a man not enjoy a stroll?', emotion: 'nervous' },
            { speaker: 'detective', text: 'And you stayed on the phone for four minutes describing how to deliver the five lakhs?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Okay, fine! I took the dog. But it was not about the money! Sir Wellington deserves to be disqualified from the championship!', emotion: 'angry' },
          ],
        },
      ],
    },
    {
      id: 'sara_barker',
      name: 'Sara Barker',
      age: 27,
      occupation: 'Dog Walker',
      avatar: '🏃‍♀️',
      description: 'The president\'s regular pet walker. Had access to the kennels. Her phone number was not active on the campus towers during the incident.',
      alibi: 'Was feeding the faculty cats on the other side of campus.',
      criminalHistory: [],
      relationships: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Did you notice anyone unusual near the kennel lawns today, Ms. Barker?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I saw Harold Pinnacle parking his luxury SUV in the restricted lot. He was acting very sketchy, carrying a large pet carrier bag.', emotion: 'neutral' },
          ],
        },
      ],
    },
    {
      id: 'charles_darwin',
      name: 'Professor Charles Darwin',
      age: 58,
      occupation: 'Biology Professor',
      avatar: '🔬',
      description: 'The director of the biology department who oversees animal research facilities on campus. Disapproved of the President housing pets in academic kennels.',
      alibi: 'Was delivering a lecture on genetics in Auditorium C.',
      criminalHistory: [],
      relationships: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Professor, did you access the kennel building this afternoon?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I have keycard access, yes. But I was in front of eighty students giving a lecture from 1:30 PM until 3:00 PM. Check the class attendance roster.', emotion: 'confident' },
          ],
        },
      ],
    },
  ],
  witnesses: [],
  evidence: [
    {
      id: 'ransom_call_number',
      name: 'Ransom Phone Number',
      type: 'digital',
      icon: '📱',
      description: 'The caller number identified from the longest duration call log.',
      foundAt: 'Phone Logs',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: '+91-99887-76655 made the longest connection.',
    },
    {
      id: 'tower_location',
      name: 'Tower 42 Location',
      type: 'physical',
      icon: '🗼',
      description: 'Cell tower coverage routing the ransom call.',
      foundAt: 'Cell Carrier Database',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: 'Tower covers the President\'s Kennel lawn.',
    },
    {
      id: 'vehicle_sighting',
      name: 'Pinnacle SUV Sighting',
      type: 'physical',
      icon: '🚗',
      description: 'Harold Pinnacle\'s vehicle entry log at the campus gate.',
      foundAt: 'Visitor logs',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: 'Vehicle entered at 13:45, parked near the scene.',
    },
  ],
  answer: {
    culpritId: 'harold_pinnacle',
    motive: 'Professional jealousy. Harold Pinnacle wanted to steal Sir Wellington to prevent him from competing in the national dog championship and claim the trophy for his own kennel.',
    keyEvidence: ['ransom_call_number', 'tower_location', 'vehicle_sighting'],
  },
};

export default case011;
