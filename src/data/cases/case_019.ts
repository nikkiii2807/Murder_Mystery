import type { Case } from '../../types/game';

const case019: Case = {
  id: 'case_019',
  caseNumber: 'CIB-2024-019',
  title: 'The Toxic Leak',
  subtitle: 'Environmental vandalism at the chemical refinery',
  crimeType: 'vandalism',
  difficulty: 'intermediate',
  district: 'industrial',
  sqlFocus: ['CTE'],
  xpReward: 420,
  coinsReward: 200,
  unlockRequirement: 3500,
  date: '2024-05-02',
  location: 'Chemical Refinery, Industrial District',
  assignedOfficer: 'Det. Alex Mercer',
  priority: 'critical',
  narrative: {
    briefing: `A massive chemical waste dump was routed into the local river basin overnight. Sensors detected a surge of toxic runoff, but refinery databases are highly partitioned. You must utilize Common Table Expressions (CTEs) to isolate the toxic events first, then join that temporary set with operator shift schedules to find the employee responsible for opening the release valves.`,
    sceneDescription: `Refinery Area A drainage valves. Massive rusted pipes snake down into a concrete channel filled with chemical foam. A warning light flashes amber. A discarded valve wrench sits near the control wheel.`,
    detectiveNotes: [
      'The toxic leak occurred when a sensor spiked above 500 PPM.',
      'Use a CTE to select all sensor events with reading_ppm > 500.',
      'Join your CTE with shift_assignments to find which operator was in Area A.',
      'Filter where the toxic event timestamp falls between the shift start and end times.',
    ],
    resolution: `Creating a CTE to isolate sensor readings above 500 PPM and joining it with shift rosters revealed that Mason Vance was the only operator on duty in Area A when the valves were opened at 01:30:00. Vance admitted during interrogation that he was bribed to dump chemical barrels.`,
  },
  database: {
    schema: `
CREATE TABLE refinery_sensors (
  sensor_id INTEGER PRIMARY KEY,
  chemical_type TEXT,
  reading_ppm INTEGER,
  timestamp TEXT
);
CREATE TABLE shift_assignments (
  assignment_id INTEGER PRIMARY KEY,
  operator_name TEXT,
  area_assigned TEXT,
  shift_start TEXT,
  shift_end TEXT
);`,
    seed: `
INSERT INTO refinery_sensors VALUES
(1,'Sulfur Dioxide',120,'00:15:00'),
(2,'Benzene Compound',580,'01:30:00'),
(3,'Carbon Monoxide',90,'02:00:00'),
(4,'Sulfur Dioxide',80,'02:45:00'),
(5,'Chlorine Gas',510,'05:00:00');

INSERT INTO shift_assignments VALUES
(201,'Leo Alvarez','Refinery Area A','16:00:00','00:00:00'),
(202,'Mason Vance','Refinery Area A','00:00:00','08:00:00'),
(203,'Kelly Vance','Refinery Area B','00:00:00','08:00:00');`,
    tables: [
      {
        name: 'refinery_sensors',
        description: 'Refinery air and runoff quality monitoring records',
        columns: [
          { name: 'sensor_id', type: 'INTEGER', description: 'Unique sensor log ID' },
          { name: 'chemical_type', type: 'TEXT', description: 'Type of chemical compounds measured' },
          { name: 'reading_ppm', type: 'INTEGER', description: 'Concentration in Parts Per Million' },
          { name: 'timestamp', type: 'TEXT', description: 'Time of measurement (HH:MM:SS)' },
        ],
      },
      {
        name: 'shift_assignments',
        description: 'Refinery employee shift schedule registry',
        columns: [
          { name: 'assignment_id', type: 'INTEGER', description: 'Shift assignment ID' },
          { name: 'operator_name', type: 'TEXT', description: 'Operator name' },
          { name: 'area_assigned', type: 'TEXT', description: 'Facility sector assigned' },
          { name: 'shift_start', type: 'TEXT', description: 'Shift start time (HH:MM:SS)' },
          { name: 'shift_end', type: 'TEXT', description: 'Shift end time (HH:MM:SS)' },
        ],
      },
    ],
  },
  steps: [
    {
      id: 1,
      title: 'Isolate Toxic Spikes via CTE',
      description: 'Write a query using a Common Table Expression (CTE) named "toxic_events" that filters refinery_sensors for readings greater than 500 PPM.',
      queryPrompt: 'Write a CTE query named "toxic_events" to select all rows from refinery_sensors where reading_ppm > 500.',
      hint1: 'Begin with: WITH toxic_events AS (SELECT * FROM refinery_sensors WHERE reading_ppm > 500).',
      hint2: 'SELECT * FROM toxic_events at the end of the query.',
      hint3: 'WITH toxic_events AS (SELECT * FROM refinery_sensors WHERE reading_ppm > 500) SELECT * FROM toxic_events;',
      solutionQuery: 'WITH toxic_events AS (SELECT * FROM refinery_sensors WHERE reading_ppm > 500) SELECT * FROM toxic_events;',
      unlocksEvidence: ['toxic_events_cte'],
      revealedClue: 'The CTE isolated two toxic spikes: Benzene at 01:30 and Chlorine at 05:00. Now let\'s link these to Area A shifts.',
      validationType: 'row_count',
      validationTarget: '2',
    },
    {
      id: 2,
      title: 'Join CTE with Shift Roster',
      description: 'Join your "toxic_events" CTE with the shift_assignments table on Area A to find operators working in that zone.',
      queryPrompt: 'Write a CTE query to join toxic_events with shift_assignments where area_assigned is "Refinery Area A".',
      hint1: "Use INNER JOIN shift_assignments sa ON sa.area_assigned = 'Refinery Area A'.",
      hint2: "WITH toxic_events AS (SELECT * FROM refinery_sensors WHERE reading_ppm > 500) SELECT te.chemical_type, te.reading_ppm, sa.operator_name FROM toxic_events te INNER JOIN shift_assignments sa ON sa.area_assigned = 'Refinery Area A';",
      hint3: "WITH toxic_events AS (SELECT * FROM refinery_sensors WHERE reading_ppm > 500) SELECT te.chemical_type, te.reading_ppm, sa.operator_name FROM toxic_events te INNER JOIN shift_assignments sa ON sa.area_assigned = 'Refinery Area A';",
      solutionQuery: "WITH toxic_events AS (SELECT * FROM refinery_sensors WHERE reading_ppm > 500) SELECT te.chemical_type, te.reading_ppm, sa.operator_name FROM toxic_events te INNER JOIN shift_assignments sa ON sa.area_assigned = 'Refinery Area A';",
      unlocksEvidence: ['area_shift_matches'],
      revealedClue: 'Two operators were matched: Leo Alvarez (shift ended at midnight) and Mason Vance (shift began at midnight). We must check the exact time overlap.',
      validationType: 'row_count',
      validationTarget: '4',
    },
    {
      id: 3,
      title: 'Pinpoint the Active Operator',
      description: 'Filter the CTE join results to show only the operator whose shift timings (shift_start and shift_end) cover the exact toxic event timestamp.',
      queryPrompt: 'Write a CTE query to find the operator name whose shift covered the timestamp of the toxic event.',
      hint1: 'Add: WHERE te.timestamp BETWEEN sa.shift_start AND sa.shift_end.',
      hint2: "WITH toxic_events AS (SELECT * FROM refinery_sensors WHERE reading_ppm > 500) SELECT te.timestamp, sa.operator_name FROM toxic_events te INNER JOIN shift_assignments sa ON sa.area_assigned = 'Refinery Area A' WHERE te.timestamp BETWEEN sa.shift_start AND sa.shift_end;",
      hint3: "WITH toxic_events AS (SELECT * FROM refinery_sensors WHERE reading_ppm > 500) SELECT te.timestamp, sa.operator_name FROM toxic_events te INNER JOIN shift_assignments sa ON sa.area_assigned = 'Refinery Area A' WHERE te.timestamp BETWEEN sa.shift_start AND sa.shift_end;",
      solutionQuery: "WITH toxic_events AS (SELECT * FROM refinery_sensors WHERE reading_ppm > 500) SELECT te.timestamp, sa.operator_name FROM toxic_events te INNER JOIN shift_assignments sa ON sa.area_assigned = 'Refinery Area A' WHERE te.timestamp BETWEEN sa.shift_start AND sa.shift_end;",
      unlocksEvidence: ['leak_shift_record'],
      unlocksDialogue: 'mason_vance',
      revealedClue: 'Mason Vance was the operator on shift during the chemical release spikes. He signed the valve log right before leaving the control room.',
      validationType: 'value_contains',
      validationTarget: 'Mason Vance',
    },
  ],
  suspects: [
    {
      id: 'mason_vance',
      name: 'Mason Vance',
      age: 29,
      occupation: 'Refinery Operator',
      avatar: '🔧',
      description: 'The operator on the midnight shift. Had code keys to open the drainage sluices. His signatures match the logs.',
      alibi: 'Claims the drainage logs were automated and he was asleep at the workstation desk.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'poor',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_3',
          lines: [
            { speaker: 'detective', text: 'Mr. Vance, your shift started at midnight. The Benzene leak spiked at 1:30 AM. You were the only operator in Area A.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I was in the break room! The automatic valves must have malfunctioned.', emotion: 'nervous' },
            { speaker: 'detective', text: 'Automatic valves do not require a physical wrench bypass. We found the custom bypass key logged with your operator ID.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Okay, okay! The plant manager Roger Delgado told me he\'d fire me if I didn\'t flush the waste tanks. I had no choice, I need this job!', emotion: 'sad' },
          ],
        },
      ],
    },
    {
      id: 'leo_alvarez',
      name: 'Leo Alvarez',
      age: 41,
      occupation: 'Forklift Operator',
      avatar: '🚜',
      description: 'The operator who ran the afternoon shift in Area A. Left at midnight.',
      alibi: 'Was at a local diner with friends after his shift ended.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Leo, did you check the valves before leaving at midnight?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Yes, they were fully sealed. Mason Vance came in to take over the desk and I signed off.', emotion: 'neutral' },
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
      description: 'Security inspector who handles audits. Had access to the terminal databases.',
      alibi: 'Was performing audits in Area B on the other side of the plant.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Were there any environmental complaints logged during your shift, Ms. Vance?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I saw warning lights trigger on the board, but when I called Area A, Mason told me it was just a calibration check.', emotion: 'neutral' },
          ],
        },
      ],
    },
  ],
  witnesses: [],
  evidence: [
    {
      id: 'toxic_events_cte',
      name: 'Refinery Toxic Spikes',
      type: 'digital',
      icon: '🚨',
      description: 'CTE results filtering sensor logs above 500 PPM.',
      foundAt: 'Refinery database registers',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: 'Spikes recorded at 01:30 and 05:00.',
    },
    {
      id: 'area_shift_matches',
      name: 'Area A Shift Assignments',
      type: 'document',
      icon: '📊',
      description: 'Employee shifts linked to Area A logs.',
      foundAt: 'Administrative files',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: 'Matches Leo Alvarez and Mason Vance to Area A shifts.',
    },
    {
      id: 'leak_shift_record',
      name: 'Active Leak Shift Record',
      type: 'digital',
      icon: '⏱️',
      description: 'Timestamp match showing operator Vance on shift.',
      foundAt: 'Refinery Access Control',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: 'Vance was active during both toxic release event windows.',
    },
  ],
  answer: {
    culpritId: 'mason_vance',
    motive: 'Job security. Mason Vance was coerced by plant management into bypassing safety regulations to dump toxic chemical waste directly into the river channel.',
    keyEvidence: ['toxic_events_cte', 'area_shift_matches', 'leak_shift_record'],
  },
};

export default case019;
