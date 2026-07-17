import type { Case } from '../../types/game';

const case014: Case = {
  id: 'case_014',
  caseNumber: 'CIB-2024-014',
  title: 'The Cargo Discrepancy',
  subtitle: 'Group containers by shipper to spot smuggling anomalies',
  crimeType: 'smuggling',
  difficulty: 'beginner',
  district: 'harbor',
  sqlFocus: ['GROUP_BY', 'COUNT'],
  xpReward: 250,
  coinsReward: 120,
  unlockRequirement: 1250,
  date: '2024-04-20',
  location: 'Container Yard, Harbor District',
  assignedOfficer: 'Det. Alex Mercer',
  priority: 'high',
  narrative: {
    briefing: `The shipping yards are holding hundreds of shipping containers. Some logistics firms are declaring fewer boxes than they are storing to slip past import taxes. We need to GROUP the containers by the shipping company and COUNT them to spot any massive anomalies in volume, then inspect the suspicious batches.`,
    sceneDescription: `Stacking Yard B. Forklifts moving back and forth under giant gantries. A container with broken yellow plastic customs seals sits near the inspection pad, containing hidden wooden crates.`,
    detectiveNotes: [
      'The smuggler has an unusually high container volume in the yard.',
      'Group the container manifests by shipper_name to tally their container counts.',
      'Check the inspection status distribution for the suspicious shipper "Apex Logistics".',
      'Filter uninspected Apex Logistics containers to find a specific high-value shipment.',
    ],
    resolution: `Grouping container counts highlighted Apex Logistics with a massive batch of 5 uninspected containers in Yard B. Filtering their records revealed container CON-707 declared as 'Standard Castings' but valued at 95,000 INR. Opening the container exposed a smuggled shipment of high-end sports bike engines. Delgado was arrested at the cargo terminal.`,
  },
  database: {
    schema: `
CREATE TABLE container_manifests (
  container_id TEXT PRIMARY KEY,
  shipper_name TEXT,
  cargo_description TEXT,
  declared_value INTEGER,
  inspection_status TEXT
);
CREATE TABLE yard_locations (
  container_id TEXT PRIMARY KEY,
  bay_number TEXT,
  inspector_assigned TEXT
);
CREATE TABLE port_security_logs (
  log_id INTEGER PRIMARY KEY,
  container_id TEXT,
  action TEXT,
  operator_name TEXT
);`,
    seed: `
INSERT INTO container_manifests VALUES
('CON-101','Global Cargo','Dry Wheat',8000,'passed'),
('CON-102','Oceanic Transport','Iron Ore',12000,'passed'),
('CON-202','Global Cargo','Textiles',15000,'passed'),
('CON-303','Apex Logistics','Standard Castings',45000,'passed'),
('CON-404','Apex Logistics','Industrial Gears',35000,'pending'),
('CON-505','Apex Logistics','Machine Valves',28000,'pending'),
('CON-606','Apex Logistics','Lubricants',12000,'pending'),
('CON-707','Apex Logistics','Standard Castings',95000,'pending'),
('CON-808','Apex Logistics','Auto Parts',65000,'pending'),
('CON-909','Oceanic Transport','Electronics',48000,'passed');

INSERT INTO yard_locations VALUES
('CON-101','Bay A-3','Kelly Vance'),
('CON-102','Bay B-1','Kelly Vance'),
('CON-202','Bay A-4','Kelly Vance'),
('CON-303','Bay C-2','Leo Alvarez'),
('CON-404','Bay C-3','Leo Alvarez'),
('CON-505','Bay C-4','Leo Alvarez'),
('CON-606','Bay C-5','Leo Alvarez'),
('CON-707','Bay D-1','Leo Alvarez'),
('CON-808','Bay D-2','Leo Alvarez'),
('CON-909','Bay B-2','Kelly Vance');

INSERT INTO port_security_logs VALUES
(1,'CON-707','Gate Entry','Operator Jim'),
(2,'CON-707','Bypassed Inspection','Roger Delgado'),
(3,'CON-808','Gate Entry','Operator Jim');`,
    tables: [
      {
        name: 'container_manifests',
        description: 'Shipping yard container manifests and declarations',
        columns: [
          { name: 'container_id', type: 'TEXT', description: 'Container registration number' },
          { name: 'shipper_name', type: 'TEXT', description: 'Logistics company name' },
          { name: 'cargo_description', type: 'TEXT', description: 'Description of declared goods' },
          { name: 'declared_value', type: 'INTEGER', description: 'Declared value of goods in INR' },
          { name: 'inspection_status', type: 'TEXT', description: 'passed, pending, failed' },
        ],
      },
      {
        name: 'yard_locations',
        description: 'Storage yard locations and assigned inspectors',
        columns: [
          { name: 'container_id', type: 'TEXT', description: 'Container ID' },
          { name: 'bay_number', type: 'TEXT', description: 'Storage bay position' },
          { name: 'inspector_assigned', type: 'TEXT', description: 'Personnel assigned for checks' },
        ],
      },
    ],
  },
  steps: [
    {
      id: 1,
      title: 'Tally Containers by Shipper',
      description: 'GROUP the container manifest records by shipper_name and get a COUNT of total containers for each company to spot volume spikes.',
      queryPrompt: 'Write a query to SELECT shipper_name and the COUNT of containers, grouped by shipper_name.',
      hint1: 'Use GROUP BY shipper_name.',
      hint2: 'Use SELECT shipper_name, COUNT(*) FROM container_manifests GROUP BY shipper_name;',
      hint3: 'SELECT shipper_name, COUNT(*) FROM container_manifests GROUP BY shipper_name;',
      solutionQuery: 'SELECT shipper_name, COUNT(*) FROM container_manifests GROUP BY shipper_name;',
      unlocksEvidence: ['shipper_counts'],
      revealedClue: 'Apex Logistics has a massive volume of 6 containers in the yard, far exceeding the regular shippers. Let\'s check their details.',
      validationType: 'row_count',
      validationTarget: '3',
    },
    {
      id: 2,
      title: 'Analyze Inspection Status of Apex',
      description: 'Filter the containers for "Apex Logistics" and GROUP them by inspection_status to find out how many are uninspected (pending).',
      queryPrompt: 'Write a query to SELECT inspection_status and COUNT(*) for containers belonging to "Apex Logistics", grouped by inspection_status.',
      hint1: "Use WHERE shipper_name = 'Apex Logistics' before GROUP BY.",
      hint2: "SELECT inspection_status, COUNT(*) FROM container_manifests WHERE shipper_name = 'Apex Logistics' GROUP BY inspection_status;",
      hint3: "SELECT inspection_status, COUNT(*) FROM container_manifests WHERE shipper_name = 'Apex Logistics' GROUP BY inspection_status;",
      solutionQuery: "SELECT inspection_status, COUNT(*) FROM container_manifests WHERE shipper_name = 'Apex Logistics' GROUP BY inspection_status;",
      unlocksEvidence: ['apex_pending_tally'],
      revealedClue: 'Apex Logistics has exactly 5 containers pending inspection! This is a high backlog. Let\'s inspect their values.',
      validationType: 'row_count',
      validationTarget: '2',
    },
    {
      id: 3,
      title: 'Examine High-Value Pending Container',
      description: 'Filter container_manifests to find pending containers for "Apex Logistics" with a declared value greater than 80,000 INR.',
      queryPrompt: 'Write a query to find the manifest details of all "Apex Logistics" containers with a status of "pending" and declared_value > 80000.',
      hint1: "Use: WHERE shipper_name = 'Apex Logistics' AND inspection_status = 'pending' AND declared_value > 80000.",
      hint2: "SELECT * FROM container_manifests WHERE shipper_name = 'Apex Logistics' AND inspection_status = 'pending' AND declared_value > 80000;",
      hint3: "SELECT * FROM container_manifests WHERE shipper_name = 'Apex Logistics' AND inspection_status = 'pending' AND declared_value > 80000;",
      solutionQuery: "SELECT * FROM container_manifests WHERE shipper_name = 'Apex Logistics' AND inspection_status = 'pending' AND declared_value > 80000;",
      unlocksEvidence: ['high_value_container'],
      unlocksDialogue: 'roger_delgado',
      revealedClue: 'Container CON-707 is declared as standard castings but valued at 95,000 INR. Port logs show Roger Delgado bypassed its inspection signature.',
      validationType: 'value_contains',
      validationTarget: 'CON-707',
    },
  ],
  suspects: [
    {
      id: 'roger_delgado',
      name: 'Roger Delgado',
      age: 46,
      occupation: 'Apex Logistics Operations Manager',
      avatar: '🕶️',
      description: 'Operations manager at Apex. His signature was found bypassing the security scanner for container CON-707.',
      alibi: 'Claims he was in a corporate zoom meeting during the bypass timestamp.',
      criminalHistory: ['Fined for tax evasion in 2021'],
      relationships: [{ person: 'Apex Logistics', type: 'Owner & manager' }],
      financialStatus: 'wealthy',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_3',
          lines: [
            { speaker: 'detective', text: 'Mr. Delgado. Container CON-707 was bypassed from the scanner, and your ID badge was used to sign the override log.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I was in my office. My assistant must have used my card.', emotion: 'confident' },
            { speaker: 'detective', text: 'The security camera shows you entering the yard bay D-1 at that exact time. The container had high-value gear, not metal castings.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Alright! The shipping rates are highway robbery. I had to sneak them through. I\'ll cooperate, just keep the port authority out of this.', emotion: 'sad' },
          ],
        },
      ],
    },
    {
      id: 'kelly_vance',
      name: 'Kelly Vance',
      age: 32,
      occupation: 'Customs Inspector',
      avatar: '📋',
      description: 'The customs officer assigned to inspect containers in Bay A and B. Kept busy by Delgado.',
      alibi: 'Was inspecting Oceanic Transport containers at Bay B-2.',
      criminalHistory: [],
      relationships: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Inspector Vance, did you sign off on container CON-707?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'No. That container was parked in Bay D. Leo Alvarez was supposed to inspect it, but Delgado took the manifest.', emotion: 'neutral' },
          ],
        },
      ],
    },
    {
      id: 'leo_alvarez',
      name: 'Leo Alvarez',
      age: 41,
      occupation: 'Forklift Operator & Guard',
      avatar: '🚜',
      description: 'Forklift operator assigned to move containers in Bay C and D.',
      alibi: 'Was relocating global cargo containers to make room for new shipments.',
      criminalHistory: [],
      relationships: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Leo, did you move container CON-707 to Bay D-1?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Roger Delgado instructed me to move it there immediately. He said he would handle the inspection himself.', emotion: 'neutral' },
          ],
        },
      ],
    },
  ],
  witnesses: [],
  evidence: [
    {
      id: 'shipper_counts',
      name: 'Shipper Container Tally',
      type: 'digital',
      icon: '📊',
      description: 'Container volume count grouped by shippers.',
      foundAt: 'Manifest Records',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: 'Apex Logistics has a count of 6 containers in storage.',
    },
    {
      id: 'apex_pending_tally',
      name: 'Apex Backlog Distribution',
      type: 'document',
      icon: '📁',
      description: 'Backlog inspection status distribution of Apex Logistics.',
      foundAt: 'Port Office Database',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: '5 containers are currently in pending inspection status.',
    },
    {
      id: 'high_value_container',
      name: 'Bypassed Container Manifest',
      type: 'physical',
      icon: '📦',
      description: 'Container CON-707 customs declaration and scan details.',
      foundAt: 'Customs Database',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: 'Value: 95,000 INR. Status: pending. Bypassed scanner.',
    },
  ],
  answer: {
    culpritId: 'roger_delgado',
    motive: 'Import tax evasion. Roger Delgado bypassed customs inspection for high-value container CON-707 to smuggle high-end motorcycle engines into the city without paying customs duties.',
    keyEvidence: ['shipper_counts', 'apex_pending_tally', 'high_value_container'],
  },
};

export default case014;
