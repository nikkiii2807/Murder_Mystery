import type { Case } from '../../types/game';

const case006: Case = {
  id: 'case_006',
  caseNumber: 'CIB-2024-006',
  title: 'The Vanishing Child',
  subtitle: 'An 8-year-old goes missing near Ravenwood City Park',
  crimeType: 'missing_person',
  difficulty: 'beginner',
  district: 'downtown',
  sqlFocus: ['BETWEEN'],
  xpReward: 100,
  coinsReward: 200,
  unlockRequirement: 300,
  date: '2024-03-22',
  location: 'Ravenwood City Park, Downtown',
  assignedOfficer: 'Sgt. Ananya Roy',
  priority: 'critical',
  narrative: {
    briefing: `Eight-year-old Rohan Kapoor was last seen at Ravenwood City Park at 4:15 PM. His mother reported him missing at 5:30 PM when he didn't return home. CCTV at the park entrance shows children entering and exiting all afternoon. The park also has food vendors and benches where adults congregate. We need to identify all adults who were in the park between 3:30 PM and 5:00 PM — the critical window.`,
    sceneDescription: `Ravenwood City Park main gate. A small red water bottle — matching Rohan's description — found near the fountain. No signs of struggle. Three adults reported seeing a child matching Rohan's description near the east exit around 4:30 PM, accompanied by an adult male.`,
    detectiveNotes: [
      'Rohan last seen at 4:15 PM near the fountain.',
      'Red water bottle found — confirmed his by mother.',
      'Adult male seen with child near east exit around 4:30 PM.',
      'CCTV logs show everyone who entered/exited the park.',
      'Focus on the 3:30 PM to 5:00 PM window.',
    ],
    resolution: `BETWEEN filtering identified 4 adult males in the 3:30–5:00 PM window. Cross-referencing with Rohan's school records revealed one — Vikram Bose — was a registered "family friend" who had previously collected Rohan from school. He took Rohan home to his sister's house over a family dispute. Rohan was found safe.`,
  },
  database: {
    schema: `
CREATE TABLE park_visitors (
  visitor_id INTEGER PRIMARY KEY,
  name TEXT,
  age INTEGER,
  gender TEXT,
  entry_time TEXT,
  exit_time TEXT,
  area_visited TEXT,
  notes TEXT
);

CREATE TABLE food_vendors (
  vendor_id INTEGER PRIMARY KEY,
  vendor_name TEXT,
  stall_location TEXT,
  open_time TEXT,
  close_time TEXT
);

CREATE TABLE incident_reports (
  report_id INTEGER PRIMARY KEY,
  description TEXT,
  reporter_name TEXT,
  location TEXT,
  time_reported TEXT
);
    `,
    seed: `
INSERT INTO park_visitors VALUES
(1, 'Rohan Kapoor', 8, 'male', '15:00', NULL, 'Fountain, East', 'child, red water bottle'),
(2, 'Sunita Mehra', 35, 'female', '14:00', '15:30', 'Jogging Track', NULL),
(3, 'Vikram Bose', 42, 'male', '15:45', '16:50', 'Fountain, East', 'brown jacket'),
(4, 'Arjun Pillai', 28, 'male', '16:00', '17:30', 'Bench Area', NULL),
(5, 'Lakshmi Iyer', 52, 'female', '13:00', '16:00', 'Garden', NULL),
(6, 'Dev Kumar', 19, 'male', '15:30', '16:45', 'Basketball Court', NULL),
(7, 'Asha Singh', 44, 'female', '14:30', '15:45', 'Jogging Track', NULL),
(8, 'Rahul Gupta', 38, 'male', '16:15', '17:00', 'Fountain', NULL),
(9, 'Priya Nair', 25, 'female', '15:00', '16:30', 'Garden', NULL),
(10, 'Mohan Das', 60, 'male', '13:30', '16:00', 'Bench Area', 'regular visitor'),
(11, 'Sena Park', 12, 'female', '15:00', '16:00', 'Fountain', 'friend of Rohan'),
(12, 'Tina Ross', 9, 'female', '15:00', '16:15', 'Fountain, East', 'playing near fountain'),
(13, 'Neha Verma', 30, 'female', '15:40', '16:30', 'Garden', NULL);

INSERT INTO food_vendors VALUES
(1, 'Sharma Chai Stall', 'Main Gate', '09:00', '20:00'),
(2, 'Ramu Ice Cream', 'Fountain Area', '12:00', '19:00'),
(3, 'Quick Bites', 'East Exit', '10:00', '18:00');

INSERT INTO incident_reports VALUES
(1, 'Child in red shirt seen near east exit with adult male', 'Tina Ross', 'East Exit', '16:35'),
(2, 'Boy matching Rohan description near fountain at 4:15', 'Ramu (vendor)', 'Fountain', '16:20'),
(3, 'Adult male, brown jacket, holding child hand at east gate', 'Sunita Mehra', 'East Exit', '16:45');
    `,
    tables: [
      {
        name: 'park_visitors',
        description: 'All visitors logged at the park today',
        columns: [
          { name: 'visitor_id', type: 'INTEGER', description: 'Visitor ID' },
          { name: 'name', type: 'TEXT', description: 'Name' },
          { name: 'age', type: 'INTEGER', description: 'Age' },
          { name: 'gender', type: 'TEXT', description: 'Gender' },
          { name: 'entry_time', type: 'TEXT', description: 'Park entry time' },
          { name: 'exit_time', type: 'TEXT', description: 'Exit time (NULL if still inside)' },
          { name: 'area_visited', type: 'TEXT', description: 'Areas visited in park' },
          { name: 'notes', type: 'TEXT', description: 'Security notes' },
        ],
      },
      {
        name: 'incident_reports',
        description: 'Witness reports collected at the park',
        columns: [
          { name: 'report_id', type: 'INTEGER', description: 'Report ID' },
          { name: 'description', type: 'TEXT', description: 'What was witnessed' },
          { name: 'reporter_name', type: 'TEXT', description: 'Witness name' },
          { name: 'location', type: 'TEXT', description: 'Where it was observed' },
          { name: 'time_reported', type: 'TEXT', description: 'When the sighting occurred' },
        ],
      },
    ],
  },
  steps: [
    {
      id: 1,
      title: 'Find Visitors in the Critical Window',
      description: "Use BETWEEN to find all park visitors who entered between '15:30' and '17:00' — the window when Rohan disappeared.",
      queryPrompt: "Find all park visitors who entered between 15:30 and 17:00.",
      hint1: 'You need to filter visitors by their entry time within a range.',
      hint2: 'The BETWEEN operator checks if a value falls within a range: WHERE column BETWEEN value1 AND value2.',
      hint3: "SELECT * FROM park_visitors WHERE entry_time BETWEEN '15:30' AND '17:00';",
      solutionQuery: "SELECT * FROM park_visitors WHERE entry_time BETWEEN '15:30' AND '17:00';",
      unlocksEvidence: ['window_visitors'],
      revealedClue: '5 visitors entered in that window. Now filter to adult males who were near the East exit area.',
      validationType: 'row_count',
      validationTarget: '5',
    },
    {
      id: 2,
      title: 'Filter Adult Males Near East Area',
      description: "Find all male visitors between the ages of 25 and 60 who visited the 'East' area.",
      queryPrompt: "Find male visitors aged between 25 and 60 whose area_visited contains 'East'.",
      hint1: "Combine BETWEEN for age range with LIKE for area_visited.",
      hint2: "Use WHERE gender = 'male' AND age BETWEEN 25 AND 60 AND area_visited LIKE '%East%'.",
      hint3: "SELECT * FROM park_visitors WHERE gender = 'male' AND age BETWEEN 25 AND 60 AND area_visited LIKE '%East%';",
      solutionQuery: "SELECT * FROM park_visitors WHERE gender = 'male' AND age BETWEEN 25 AND 60 AND area_visited LIKE '%East%';",
      unlocksEvidence: ['suspect_males'],
      revealedClue: 'One match: Vikram Bose, 42, visited Fountain and East area from 15:45. He exited at 16:50 — right after Rohan was last seen. Now, cross-reference with security incident reports.',
      validationType: 'value_contains',
      validationTarget: 'Vikram Bose',
    },
    {
      id: 3,
      title: 'Search Incident Reports for Clues',
      description: "Witnesses reported suspicious activity near the exits. Search for any incident report mentioning the 'brown jacket' seen on the suspect.",
      queryPrompt: "Find all incident reports that contain the phrase 'brown jacket'.",
      hint1: "Use the LIKE operator to search in the description column.",
      hint2: "Use: WHERE description LIKE '%brown jacket%'.",
      hint3: "SELECT * FROM incident_reports WHERE description LIKE '%brown jacket%';",
      solutionQuery: "SELECT * FROM incident_reports WHERE description LIKE '%brown jacket%';",
      unlocksEvidence: ['jacket_report'],
      unlocksDialogue: 'vikram_bose',
      revealedClue: "A report filed by Sunita Mehra states: 'Adult male, brown jacket, holding child hand at east gate' at 16:45. This confirms Vikram Bose was leading Rohan away.",
      validationType: 'value_contains',
      validationTarget: 'brown jacket',
    },
  ],
  suspects: [
    {
      id: 'vikram_bose',
      name: 'Vikram Bose',
      age: 42,
      occupation: 'Accountant',
      avatar: '👨',
      description: 'A family friend of the Kapoors. Entered the park alone, exited at 16:50 — matching the window when Rohan disappeared from the east exit.',
      alibi: 'Claims he was just having an evening walk.',
      criminalHistory: [],
      relationships: [{ person: 'Rohan Kapoor', type: 'Family friend — known to family' }],
      financialStatus: 'middle',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_3',
          lines: [
            { speaker: 'detective', text: 'Mr. Bose. You were in the park between 3:45 and 4:50. Three witnesses saw you with Rohan near the east exit.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I know the family. I saw him at the fountain and walked him home. His parents know me. This isn\'t a crime.', emotion: 'confident' },
            { speaker: 'detective', text: 'His mother did not authorize this pickup. She reported him missing.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'There\'s a family dispute going on. I was doing his aunt a favor. He\'s safe at my sister\'s house.', emotion: 'nervous' },
            { speaker: 'detective', text: 'You need to take us to him. Right now.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Yes. Yes of course. I\'m sorry. I should have called.', emotion: 'sad' },
          ],
        },
      ],
    },
    {
      id: 'arjun_pillai',
      name: 'Arjun Pillai',
      age: 28,
      occupation: 'Software Engineer',
      avatar: '💻',
      description: 'Spotted on security camera entering the park at 16:00. Left at 17:30. Claims he did not go near the East gate.',
      alibi: 'Was sitting on a bench reading technical docs on his tablet.',
      criminalHistory: [],
      relationships: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Did you notice any kids near the fountain at 4 PM, Mr. Pillai?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I saw a boy in a red shirt playing with a water bottle near the edge. There was also a man in a brown jacket watching him.', emotion: 'neutral' },
          ],
        },
      ],
    },
    {
      id: 'dev_kumar',
      name: 'Dev Kumar',
      age: 19,
      occupation: 'College Student',
      avatar: '🏀',
      description: 'A local college student who entered the park at 15:30 and left at 16:45. Wore a sports jersey.',
      alibi: 'Was playing basketball at the court near the west area.',
      criminalHistory: ['Vandalism warning in 2023'],
      relationships: [],
      financialStatus: 'poor',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Where were you during the 4:00 PM window, Dev?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I was shooting hoops on the west courts. Didn\'t see any kid get taken.', emotion: 'neutral' },
          ],
        },
      ],
    },
  ],
  witnesses: [
    {
      id: 'w1',
      name: 'Tina Ross',
      age: 9,
      occupation: 'Student (Rohan\'s classmate)',
      reliabilityScore: 7,
      statement: "I saw Rohan walk away with a man near the east gate. The man was wearing a brown jacket. Rohan seemed okay — he called the man 'uncle'.",
      location: 'Fountain Area',
      timeInterviewed: '17:15',
    },
  ],
  evidence: [
    {
      id: 'window_visitors',
      name: 'Critical Window Visitors',
      type: 'document',
      icon: '⏱️',
      description: 'Visitors who entered between 15:30 and 17:00',
      foundAt: 'Park Security Log',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: '5 visitors. Narrowing to adult males near east area is next step.',
    },
    {
      id: 'suspect_males',
      name: 'East Area Adult Males',
      type: 'document',
      icon: '🎯',
      description: 'Adult males who visited the east area during critical window',
      foundAt: 'Park Database',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: 'Vikram Bose — the only match. Brown jacket noted.',
    },
    {
      id: 'jacket_report',
      name: 'Brown Jacket Sighting',
      type: 'document',
      icon: '🧥',
      description: 'Incident report confirming male in brown jacket leaving with child.',
      foundAt: 'Incident Reports Logs',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: 'Sunita Mehra filed the report at 16:45 at the East gate.',
    },
    {
      id: 'red_bottle',
      name: "Rohan's Water Bottle",
      type: 'physical',
      icon: '🧴',
      description: 'Red water bottle confirmed by mother',
      foundAt: 'Fountain area, City Park',
      isUnlocked: true,
      details: 'Rohan was definitely at the fountain. He left in a hurry or was taken quickly.',
    },
  ],
  answer: {
    culpritId: 'vikram_bose',
    motive: 'A family dispute. Vikram Bose took Rohan on behalf of the child\'s aunt who is in a custody disagreement with the mother. Rohan was found safe.',
    keyEvidence: ['window_visitors', 'suspect_males', 'jacket_report', 'red_bottle'],
  },
};

export default case006;
