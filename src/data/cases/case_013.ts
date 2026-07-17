import type { Case } from '../../types/game';

const case013: Case = {
  id: 'case_013',
  caseNumber: 'CIB-2024-013',
  title: 'The Silent Alarm Tally',
  subtitle: 'A smuggling ring is suspected of operating at the cargo docks',
  crimeType: 'smuggling',
  difficulty: 'beginner',
  district: 'harbor',
  sqlFocus: ['COUNT', 'SUM', 'AVG'],
  xpReward: 200,
  coinsReward: 100,
  unlockRequirement: 1100,
  date: '2024-04-18',
  location: 'Cargo Terminal Docks, Harbor District',
  assignedOfficer: 'Det. Alex Mercer',
  priority: 'high',
  narrative: {
    briefing: `We have received tips about illicit contraband shipments moving through the Cargo Terminal. Strange alarm triggers have occurred at the docks, but the dock logs have been deliberately convoluted to mask the specific storage facility. By counting the total alarm signals and summarizing cargo shipment weights, you can help us track down the warehouse and identify the smugglers.`,
    sceneDescription: `Dock 4 container terminal. Massive steel shipping containers stacked high. Heavy maritime smell. The main security gate alarm console has several status logs with wires exposed. A logbook sits on the control desk showing shipment registrations.`,
    detectiveNotes: [
      'Contraband was stored in the dock area showing the most alarm activity.',
      'Count the number of alarm triggers at Dock 4 first to establish their pattern.',
      'Find the average weight of shipments for "Oceanic Transport" to verify their fleet capacity.',
      'Sum the total weight of pending shipments from "Oceanic Transport" to identify the smuggling stockpile.',
    ],
    resolution: `Summarizing the alarm counts pinpointed Dock 4 as the hotspot. Summing the pending shipment weights confirmed that Oceanic Transport had accumulated 12,600 kg of unregistered cargo under the guise of shipping delays. Capturing the dock master Vance revealed the location of the hidden cache of smuggled luxury components.`,
  },
  database: {
    schema: `
CREATE TABLE security_alarms (
  alarm_id INTEGER PRIMARY KEY,
  dock_number TEXT,
  sensor_type TEXT,
  severity TEXT,
  timestamp TEXT
);
CREATE TABLE cargo_shipments (
  shipment_id INTEGER PRIMARY KEY,
  shipper_name TEXT,
  cargo_type TEXT,
  weight_kg INTEGER,
  status TEXT
);
CREATE TABLE harbor_guards (
  guard_id INTEGER PRIMARY KEY,
  name TEXT,
  patrol_zone TEXT,
  shift_time TEXT
);`,
    seed: `
INSERT INTO security_alarms VALUES
(1,'Dock 1','Motion','low','22:05:00'),
(2,'Dock 4','Laser Breached','high','22:15:00'),
(3,'Dock 2','Door Sensor','low','22:20:00'),
(4,'Dock 4','Motion','medium','22:45:00'),
(5,'Dock 4','Laser Breached','high','23:05:00'),
(6,'Dock 3','Infrared','low','23:22:00'),
(7,'Dock 4','Door Sensor','medium','23:40:00'),
(8,'Dock 4','Motion','high','00:15:00');

INSERT INTO cargo_shipments VALUES
(101,'Apex Logistics','Electronics',3800,'cleared'),
(102,'Oceanic Transport','Industrial Parts',4500,'pending'),
(103,'Global Cargo','Grain',12000,'cleared'),
(104,'Oceanic Transport','Machinery',3900,'pending'),
(105,'Oceanic Transport','Textiles',4200,'pending'),
(106,'Apex Logistics','Chemicals',8500,'cleared');

INSERT INTO harbor_guards VALUES
(1,'Captain Vance','Dock 4 & Warehouses','Night Shift'),
(2,'Marcus Vane','Dock 1 & 2','Night Shift'),
(3,'Sarah Connor','Main Gate','Night Shift');`,
    tables: [
      {
        name: 'security_alarms',
        description: 'Sensor alarm triggers recorded at harbor docks overnight',
        columns: [
          { name: 'alarm_id', type: 'INTEGER', description: 'Unique alarm log ID' },
          { name: 'dock_number', type: 'TEXT', description: 'Dock number (e.g. Dock 4)' },
          { name: 'sensor_type', type: 'TEXT', description: 'Sensor triggering the alarm' },
          { name: 'severity', type: 'TEXT', description: 'low, medium, high' },
          { name: 'timestamp', type: 'TEXT', description: 'Timestamp of the event' },
        ],
      },
      {
        name: 'cargo_shipments',
        description: 'Cargo shipment manifests registered at the port office',
        columns: [
          { name: 'shipment_id', type: 'INTEGER', description: 'Unique shipment manifest ID' },
          { name: 'shipper_name', type: 'TEXT', description: 'Name of the logistics company' },
          { name: 'cargo_type', type: 'TEXT', description: 'Type of cargo declared' },
          { name: 'weight_kg', type: 'INTEGER', description: 'Weight in kilograms' },
          { name: 'status', type: 'TEXT', description: 'cleared, pending, inspected' },
        ],
      },
      {
        name: 'harbor_guards',
        description: 'Guards assigned to patrol zones during the shift',
        columns: [
          { name: 'guard_id', type: 'INTEGER', description: 'Guard ID' },
          { name: 'name', type: 'TEXT', description: 'Guard name' },
          { name: 'patrol_zone', type: 'TEXT', description: 'Assigned patrol area' },
          { name: 'shift_time', type: 'TEXT', description: 'Shift timings' },
        ],
      },
    ],
  },
  steps: [
    {
      id: 1,
      title: 'Count Dock 4 Alarm Events',
      description: 'Count the total number of security alarm incidents registered at Dock 4 to establish the intensity of unauthorized entries.',
      queryPrompt: 'Write a query to find the count of all security alarms where dock_number is "Dock 4".',
      hint1: 'Use the COUNT(*) aggregate function to count the number of rows.',
      hint2: "Filter with: WHERE dock_number = 'Dock 4'.",
      hint3: "SELECT COUNT(*) FROM security_alarms WHERE dock_number = 'Dock 4';",
      solutionQuery: "SELECT COUNT(*) FROM security_alarms WHERE dock_number = 'Dock 4';",
      unlocksEvidence: ['alarm_tally'],
      revealedClue: 'There were exactly 5 alarm triggers at Dock 4. This is much higher than any other dock, establishing Dock 4 as the main smuggling entrance.',
      validationType: 'value_contains',
      validationTarget: '5',
    },
    {
      id: 2,
      title: 'Find Average Shipment Weight',
      description: 'Find the average weight of all cargo shipments registered to "Oceanic Transport" to understand their typical loading size.',
      queryPrompt: 'Write a query to find the average (AVG) weight_kg of cargo_shipments where shipper_name is "Oceanic Transport".',
      hint1: 'Use the AVG(weight_kg) function.',
      hint2: "Add condition: WHERE shipper_name = 'Oceanic Transport'.",
      hint3: "SELECT AVG(weight_kg) FROM cargo_shipments WHERE shipper_name = 'Oceanic Transport';",
      solutionQuery: "SELECT AVG(weight_kg) FROM cargo_shipments WHERE shipper_name = 'Oceanic Transport';",
      unlocksEvidence: ['average_weight_log'],
      revealedClue: 'The average weight of shipments for Oceanic Transport is 4,200 kg. This helps us gauge their container capacity.',
      validationType: 'value_contains',
      validationTarget: '4200',
    },
    {
      id: 3,
      title: 'Sum Pending Smuggling Stockpile',
      description: 'Calculate the total sum weight of all PENDING cargo shipments belonging to "Oceanic Transport" to discover the total contraband weight.',
      queryPrompt: 'Write a query to find the SUM of weight_kg from cargo_shipments where shipper_name is "Oceanic Transport" and status is "pending".',
      hint1: 'Use the SUM(weight_kg) function.',
      hint2: "Combine conditions: WHERE shipper_name = 'Oceanic Transport' AND status = 'pending'.",
      hint3: "SELECT SUM(weight_kg) FROM cargo_shipments WHERE shipper_name = 'Oceanic Transport' AND status = 'pending';",
      solutionQuery: "SELECT SUM(weight_kg) FROM cargo_shipments WHERE shipper_name = 'Oceanic Transport' AND status = 'pending';",
      unlocksEvidence: ['smuggling_stockpile'],
      unlocksDialogue: 'captain_vance',
      revealedClue: 'A total of 12,600 kg of pending shipments have been stockpiled by Oceanic Transport. This weight matches the overload readings at the Dock 4 crane.',
      validationType: 'value_contains',
      validationTarget: '12600',
    },
  ],
  suspects: [
    {
      id: 'captain_vance',
      name: 'Captain Vance',
      age: 52,
      occupation: 'Dock Master & Security Guard',
      avatar: '👮‍♂️',
      description: 'The senior dock master assigned to patrol Dock 4. He was on duty during all 5 sensor breaches.',
      alibi: 'Claims the sensors are faulty and kept triggering on maritime gulls.',
      criminalHistory: ['Investigated for custom clearance irregularities in 2022'],
      relationships: [{ person: 'Oceanic Transport', type: 'Receives off-record payments' }],
      financialStatus: 'wealthy',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_3',
          lines: [
            { speaker: 'detective', text: 'Captain Vance. Dock 4 registered 5 alarms, and Oceanic Transport has 12,600 kg of pending weight sitting right there. You signed off on every delay.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'We have container backlogs! It\'s completely normal at this port.', emotion: 'confident' },
            { speaker: 'detective', text: 'Not when the cargo records show industrial components but the cargo weight matches a shipment of unregistered luxury vehicles.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Fine! I was paid to keep my eyes shut and disable the sensors on Dock 4. The keys to the storage lockers are in my office desk.', emotion: 'sad' },
          ],
        },
      ],
    },
    {
      id: 'marcus_vane',
      name: 'Marcus Vane',
      age: 38,
      occupation: 'Crane Operator & Guard',
      avatar: '🏗️',
      description: 'The operator responsible for loading containers at Docks 1 and 2. Denies visiting Dock 4.',
      alibi: 'Was in the crane tower 7 cabin during the entire shift.',
      criminalHistory: [],
      relationships: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Mr. Vane, did you notice anything unusual at Dock 4?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I saw Captain Vance heading over to the Dock 4 control booth around 10:30 PM, right before the lasers went down. Thought he was just doing his rounds.', emotion: 'neutral' },
          ],
        },
      ],
    },
    {
      id: 'sarah_connor',
      name: 'Sarah Connor',
      age: 34,
      occupation: 'Logistics Officer',
      avatar: '📋',
      description: 'Customs clearance clerk who logs containers entering the harbor gate.',
      alibi: 'Was filing declarations at the main administrative office.',
      criminalHistory: [],
      relationships: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Were there any reports of cargo discrepancies today, Ms. Connor?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Oceanic Transport kept delaying their customs audits, claiming engine trouble. Captain Vance told me to prioritize other manifests.', emotion: 'neutral' },
          ],
        },
      ],
    },
  ],
  witnesses: [],
  evidence: [
    {
      id: 'alarm_tally',
      name: 'Dock 4 Alarm Logs',
      type: 'digital',
      icon: '🚨',
      description: 'Log of sensor breaches registered at Dock 4.',
      foundAt: 'Main Alarm Console',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: 'Dock 4 has 5 active alarms — far higher than any other dock zone.',
    },
    {
      id: 'average_weight_log',
      name: 'Oceanic Average Cargo Weight',
      type: 'document',
      icon: '⚖️',
      description: 'Average cargo weight manifest calculation.',
      foundAt: 'Shipping manifesting files',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: 'Average container weight is 4,200 kg.',
    },
    {
      id: 'smuggling_stockpile',
      name: 'Unregulated Pending Stockpile',
      type: 'physical',
      icon: '📦',
      description: 'Contraband stockpile total weight logs.',
      foundAt: 'Harbor Gate Databases',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: 'Total weight of pending Oceanic containers is 12,600 kg.',
    },
  ],
  answer: {
    culpritId: 'captain_vance',
    motive: 'Greed. Captain Vance took hefty bribes from Oceanic Transport to disable dock security sensors and allow smuggled luxury cars to enter the city undetected.',
    keyEvidence: ['alarm_tally', 'average_weight_log', 'smuggling_stockpile'],
  },
};

export default case013;
