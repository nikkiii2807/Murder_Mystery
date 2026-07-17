import type { Case } from '../../types/game';

const case018: Case = {
  id: 'case_018',
  caseNumber: 'CIB-2024-018',
  title: 'The Luggage Swap',
  subtitle: 'Drug smuggling switch via baggage weight anomalies',
  crimeType: 'smuggling',
  difficulty: 'intermediate',
  district: 'airport',
  sqlFocus: ['SUBQUERY'],
  xpReward: 380,
  coinsReward: 190,
  unlockRequirement: 2200,
  date: '2024-04-28',
  location: 'Baggage Handling Terminal, Airport District',
  assignedOfficer: 'Det. Alex Mercer',
  priority: 'high',
  narrative: {
    briefing: `We have intercepted an airport terminal tip about a massive shipment of illegal pharmaceuticals moving inside swapped baggage. The suspects marked their bag with an unusually high weight to bypass standard carousel scans. You need to write subqueries to find the average baggage weight, isolate bags weighing above average, and pinpoint the smuggler.`,
    sceneDescription: `Baggage conveyor belts loop under heavy metal support beams. Black rubber dividers slap as suitcases pass. An oversized suitcase sits on a customs inspection scale, its handle bearing a bright yellow flight tag.`,
    detectiveNotes: [
      'The contraband bag is significantly heavier than the average suitcase.',
      'Find the average weight of all baggage logged in the system.',
      'Use a subquery to filter baggage logs with a weight greater than the overall average.',
      'Identify the owner of the heaviest anomalous bag to find the smuggler.',
    ],
    resolution: `Running a subquery to find bags heavier than the average weight isolated Vikram Malhotra's business-class suitcase, which weighed an extreme 45 kg (compared to the 22 kg average). Inspecting the lining of the suitcase uncovered 15 kg of illegal synthetic stimulants. Vikram was apprehended at the gate.`,
  },
  database: {
    schema: `
CREATE TABLE baggage_logs (
  baggage_id INTEGER PRIMARY KEY,
  flight_number TEXT,
  passenger_name TEXT,
  weight_kg INTEGER
);
CREATE TABLE flights (
  flight_number TEXT PRIMARY KEY,
  destination TEXT,
  scheduled_time TEXT
);`,
    seed: `
INSERT INTO baggage_logs VALUES
(801,'FL-101','John Smith',18),
(802,'FL-101','Sara Barker',23),
(803,'FL-302','Jane Miller',15),
(804,'FL-302','Dev Kumar',24),
(805,'FL-404','Vikram Malhotra',45),
(806,'FL-404','Kelly Vance',21),
(807,'FL-101','Rita Mendes',20),
(808,'FL-404','Arjun Pillai',11);

INSERT INTO flights VALUES
('FL-101','Mumbai','10:30'),
('FL-302','London','11:45'),
('FL-404','Singapore','12:15');`,
    tables: [
      {
        name: 'baggage_logs',
        description: 'Baggage logs recorded at customs scales during check-in',
        columns: [
          { name: 'baggage_id', type: 'INTEGER', description: 'Unique luggage ID' },
          { name: 'flight_number', type: 'TEXT', description: 'Flight code' },
          { name: 'passenger_name', type: 'TEXT', description: 'Owner of the luggage' },
          { name: 'weight_kg', type: 'INTEGER', description: 'Luggage weight in kilograms' },
        ],
      },
    ],
  },
  steps: [
    {
      id: 1,
      title: 'Find Average Baggage Weight',
      description: 'Find the average weight in kilograms of all check-in baggage logs in the system.',
      queryPrompt: 'Write a query to SELECT the AVG(weight_kg) from baggage_logs.',
      hint1: 'Use the AVG(weight_kg) function.',
      hint2: 'SELECT AVG(weight_kg) FROM baggage_logs;',
      hint3: 'SELECT AVG(weight_kg) FROM baggage_logs;',
      solutionQuery: 'SELECT AVG(weight_kg) FROM baggage_logs;',
      unlocksEvidence: ['avg_weight_clue'],
      revealedClue: 'The average baggage weight is 22 kg. Now we can search for bags that exceed this value.',
      validationType: 'value_contains',
      validationTarget: '22',
    },
    {
      id: 2,
      title: 'Find Above-Average Baggage',
      description: 'Use a subquery to retrieve all records from baggage_logs where the weight is greater than the average weight.',
      queryPrompt: 'Write a query to find all baggage logs where weight_kg is greater than the average of all baggage logs using a subquery.',
      hint1: 'Use: WHERE weight_kg > (SELECT AVG(weight_kg) FROM baggage_logs).',
      hint2: 'SELECT * FROM baggage_logs WHERE weight_kg > (SELECT AVG(weight_kg) FROM baggage_logs);',
      hint3: 'SELECT * FROM baggage_logs WHERE weight_kg > (SELECT AVG(weight_kg) FROM baggage_logs);',
      solutionQuery: 'SELECT * FROM baggage_logs WHERE weight_kg > (SELECT AVG(weight_kg) FROM baggage_logs);',
      unlocksEvidence: ['heavy_bags_list'],
      revealedClue: 'Three bags are above average weight: Sara Barker (22kg), Dev Kumar (24kg), and Vikram Malhotra (45kg). One stands out significantly.',
      validationType: 'row_count',
      validationTarget: '3',
    },
    {
      id: 3,
      title: 'Identify the Overweight Smuggler',
      description: 'Find the passenger details for the heaviest bag (weight_kg > 40) to pinpoint the smuggling courier.',
      queryPrompt: 'Write a query to find the passenger record in baggage_logs where weight_kg is greater than 40.',
      hint1: 'Use a WHERE clause: WHERE weight_kg > 40.',
      hint2: 'SELECT * FROM baggage_logs WHERE weight_kg > 40;',
      hint3: 'SELECT * FROM baggage_logs WHERE weight_kg > 40;',
      solutionQuery: 'SELECT * FROM baggage_logs WHERE weight_kg > 40;',
      unlocksEvidence: ['smuggler_bag_manifest'],
      unlocksDialogue: 'vikram_malhotra',
      revealedClue: 'Vikram Malhotra holds the heaviest bag (45 kg) on flight FL-404. This is double the average luggage allowance.',
      validationType: 'value_contains',
      validationTarget: 'Vikram Malhotra',
    },
  ],
  suspects: [
    {
      id: 'vikram_malhotra',
      name: 'Vikram Malhotra',
      age: 38,
      occupation: 'Imports Merchant',
      avatar: '💼',
      description: 'A frequent business traveler to Singapore. Had priority baggage status which let him bypass secondary screening.',
      alibi: 'Claims his bag only contains promotional catalogs and heavy winter clothing.',
      relationships: [],
      criminalHistory: ['Flagged in customs database for import declarations discrepancies'],
      financialStatus: 'wealthy',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_3',
          lines: [
            { speaker: 'detective', text: 'Mr. Malhotra. Your suitcase weighed 45 kg. Security opened it and found 15 kg of illegal stimulants in the lining.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'That suitcase looks like mine, but there must have been a mixup on the carousel!', emotion: 'nervous' },
            { speaker: 'detective', text: 'The claim tag matches your ticket serial exactly, and your signature is on the check-in manifest.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Alright! I was paid by a syndicate courier to drop off the bag in Singapore. I didn\'t know what was inside, I swear!', emotion: 'sad' },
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
      description: 'A passenger boarding flight FL-101. Her bag weighed exactly 22 kg.',
      alibi: 'Was traveling to visit her family in Mumbai.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Did you notice anyone tampering with bags at check-in, Ms. Barker?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I saw a man in a business suit arguing with the clerk to bypass the luggage weight limits. He was flashing a gold card.', emotion: 'neutral' },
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
      description: 'A passenger boarding flight FL-302. His bag was slightly overweight at 24 kg.',
      alibi: 'Traveling to London for an exchange semester.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'poor',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Dev, did you see anyone near the business class check-in lane?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I saw a guy check in a huge suitcase. He looked super nervous, sweating through his jacket.', emotion: 'neutral' },
          ],
        },
      ],
    },
  ],
  witnesses: [],
  evidence: [
    {
      id: 'avg_weight_clue',
      name: 'Average Weight Metric',
      type: 'digital',
      icon: '📊',
      description: 'The average weight calculated from all checked luggage.',
      foundAt: 'Terminal Scales database',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: 'Average checked bag weight is 22 kg.',
    },
    {
      id: 'heavy_bags_list',
      name: 'Overweight Luggage Manifest',
      type: 'document',
      icon: '📋',
      description: 'Baggage logs filtered using subquery comparison.',
      foundAt: 'Main database records',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: 'Isolates 3 bags above the 22 kg average marker.',
    },
    {
      id: 'smuggler_bag_manifest',
      name: 'Malhotra Smuggling Bag log',
      type: 'physical',
      icon: '🧳',
      description: 'Vikram Malhotra baggage manifest log.',
      foundAt: 'Flight FL-404 scales log',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: 'Weight: 45 kg. Contains hidden narcotic stimulants.',
    },
  ],
  answer: {
    culpritId: 'vikram_malhotra',
    motive: 'Drug smuggling. Vikram Malhotra used his priority passenger status to smuggle large batches of illicit stimulants to international buyers.',
    keyEvidence: ['avg_weight_clue', 'heavy_bags_list', 'smuggler_bag_manifest'],
  },
};

export default case018;
