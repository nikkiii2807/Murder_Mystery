import type { Case } from '../../types/game';

const case016: Case = {
  id: 'case_016',
  caseNumber: 'CIB-2024-016',
  title: 'The Phantom Patient Log',
  subtitle: 'A clinical database hack inside the hospital server room',
  crimeType: 'cybercrime',
  difficulty: 'intermediate',
  district: 'hospital',
  sqlFocus: ['INNER_JOIN', 'WHERE'],
  xpReward: 320,
  coinsReward: 160,
  unlockRequirement: 1600,
  date: '2024-04-24',
  location: 'Main Server Room, Hospital District',
  assignedOfficer: 'Det. Alex Mercer',
  priority: 'high',
  narrative: {
    briefing: `An unknown hacker gained access to the hospital's clinical network and injected a fake patient record containing a prescription for high-addiction narcotics. The record was associated with a fake physician ID. We need to identify this phantom record, find who accessed the server room by joining staff badges with gate logs, and narrow down the suspect active during the breach window.`,
    sceneDescription: `The basement server room. Tower server racks hum softly under cold blue neon lights. A patch cable hangs loosely from Switch 3. A cup of coffee with a technical sticker sits on a trash bin nearby.`,
    detectiveNotes: [
      'Locate the fake patient record created to smuggle painkillers.',
      'Join staff badge registrations with server access scans to see who went into the server room.',
      'Filter scans to the critical hacking window between 23:00 and 23:30.',
      'Check if the scanned technician has any records of digital tool tampering.',
    ],
    resolution: `Querying the patient list identified a fake entry for 'John Doe' with diagnosis 'Phantom Prescription'. Joining staff records with server room scans narrowed down the entries to badge BADGE-888, belonging to IT Technician Cole. Cole had breached the server room at 23:12 to inject the ledger and extract the narcotic vouchers.`,
  },
  database: {
    schema: `
CREATE TABLE patient_records (
  record_id INTEGER PRIMARY KEY,
  patient_name TEXT,
  diagnosis TEXT,
  treated_by_staff_id INTEGER
);
CREATE TABLE staff_badges (
  staff_id INTEGER PRIMARY KEY,
  name TEXT,
  badge_serial TEXT,
  role TEXT
);
CREATE TABLE server_room_scans (
  scan_id INTEGER PRIMARY KEY,
  badge_serial TEXT,
  scan_time TEXT,
  status TEXT
);`,
    seed: `
INSERT INTO patient_records VALUES
(501,'John Doe','Phantom Prescription',99),
(502,'Jane Smith','Broken Leg',101),
(503,'Mark Vane','Pneumonia',102),
(504,'Sarah Connor','Allergic Reaction',101);

INSERT INTO staff_badges VALUES
(101,'Dr. Sunita','BADGE-101','Pediatrician'),
(102,'Dr. Raymond','BADGE-202','Cardiologist'),
(103,'Technician Cole','BADGE-888','IT Support'),
(104,'Nurse Adams','BADGE-303','Staff Nurse');

INSERT INTO server_room_scans VALUES
(1,'BADGE-101','14:05:00','granted'),
(2,'BADGE-888','23:12:00','granted'),
(3,'BADGE-303','08:15:00','granted'),
(4,'BADGE-888','23:45:00','granted');`,
    tables: [
      {
        name: 'patient_records',
        description: 'Hospital patient admissions and treatment records',
        columns: [
          { name: 'record_id', type: 'INTEGER', description: 'Unique patient record ID' },
          { name: 'patient_name', type: 'TEXT', description: 'Patient name' },
          { name: 'diagnosis', type: 'TEXT', description: 'Medical diagnosis recorded' },
          { name: 'treated_by_staff_id', type: 'INTEGER', description: 'Treating staff ID (99 indicates unknown)' },
        ],
      },
      {
        name: 'staff_badges',
        description: 'Hospital staff identification and badge registry',
        columns: [
          { name: 'staff_id', type: 'INTEGER', description: 'Staff registry ID' },
          { name: 'name', type: 'TEXT', description: 'Employee name' },
          { name: 'badge_serial', type: 'TEXT', description: 'Scannable security badge number' },
          { name: 'role', type: 'TEXT', description: 'Job role' },
        ],
      },
      {
        name: 'server_room_scans',
        description: 'Access lock logs recorded at the main server room door',
        columns: [
          { name: 'scan_id', type: 'INTEGER', description: 'Scan entry ID' },
          { name: 'badge_serial', type: 'TEXT', description: 'Scanned badge number' },
          { name: 'scan_time', type: 'TEXT', description: 'Access scan time (HH:MM:SS)' },
          { name: 'status', type: 'TEXT', description: 'Access request status' },
        ],
      },
    ],
  },
  steps: [
    {
      id: 1,
      title: 'Find the Fake Record',
      description: 'Search the patient_records table to locate the fraudulent patient record associated with staff ID 99.',
      queryPrompt: 'Write a query to SELECT all columns from patient_records where treated_by_staff_id is 99.',
      hint1: 'Use a WHERE clause to filter treated_by_staff_id = 99.',
      hint2: 'SELECT * FROM patient_records WHERE treated_by_staff_id = 99;',
      hint3: 'SELECT * FROM patient_records WHERE treated_by_staff_id = 99;',
      solutionQuery: 'SELECT * FROM patient_records WHERE treated_by_staff_id = 99;',
      unlocksEvidence: ['fake_record'],
      revealedClue: 'The fake patient record is registered under "John Doe" with diagnosis "Phantom Prescription". This is our breach objective.',
      validationType: 'value_contains',
      validationTarget: 'John Doe',
    },
    {
      id: 2,
      title: 'Join Badges with Server Scans',
      description: 'Use an INNER JOIN to combine staff_badges with server_room_scans on the badge_serial column to see which employees accessed the server room.',
      queryPrompt: 'Write a query to SELECT name, role, and scan_time by joining staff_badges and server_room_scans.',
      hint1: 'Join on badge_serial: INNER JOIN server_room_scans ON staff_badges.badge_serial = server_room_scans.badge_serial.',
      hint2: 'SELECT sb.name, sb.role, srs.scan_time FROM staff_badges sb INNER JOIN server_room_scans srs ON sb.badge_serial = srs.badge_serial;',
      hint3: 'SELECT sb.name, sb.role, srs.scan_time FROM staff_badges sb INNER JOIN server_room_scans srs ON sb.badge_serial = srs.badge_serial;',
      solutionQuery: 'SELECT sb.name, sb.role, srs.scan_time FROM staff_badges sb INNER JOIN server_room_scans srs ON sb.badge_serial = srs.badge_serial;',
      unlocksEvidence: ['server_access_list'],
      revealedClue: 'Several staff members accessed the server room. We need to isolate the access that occurred during the night breach window.',
      validationType: 'row_count',
      validationTarget: '4',
    },
    {
      id: 3,
      title: 'Isolate the Breach Timestamp',
      description: 'Filter the joined results to find which employee accessed the server room between "23:00:00" and "23:30:00" (the exact hacking window).',
      queryPrompt: 'Write a query to find the employee name and scan_time where scan_time is between "23:00:00" and "23:30:00".',
      hint1: "Add condition: WHERE srs.scan_time BETWEEN '23:00:00' AND '23:30:00'.",
      hint2: "SELECT sb.name, srs.scan_time FROM staff_badges sb INNER JOIN server_room_scans srs ON sb.badge_serial = srs.badge_serial WHERE srs.scan_time BETWEEN '23:00:00' AND '23:30:00';",
      hint3: "SELECT sb.name, srs.scan_time FROM staff_badges sb INNER JOIN server_room_scans srs ON sb.badge_serial = srs.badge_serial WHERE srs.scan_time BETWEEN '23:00:00' AND '23:30:00';",
      solutionQuery: "SELECT sb.name, srs.scan_time FROM staff_badges sb INNER JOIN server_room_scans srs ON sb.badge_serial = srs.badge_serial WHERE srs.scan_time BETWEEN '23:00:00' AND '23:30:00';",
      unlocksEvidence: ['breach_log'],
      unlocksDialogue: 'technician_cole',
      revealedClue: 'Technician Cole accessed the server room at 23:12:00. He is the only person who had access during the database breach.',
      validationType: 'value_contains',
      validationTarget: 'Technician Cole',
    },
  ],
  suspects: [
    {
      id: 'technician_cole',
      name: 'Technician Cole',
      age: 33,
      occupation: 'IT Support Technician',
      avatar: '🧑‍💻',
      description: 'The support technician who had keys and network administration badge access to the central server units.',
      alibi: 'Claims he was in the security office fixing monitor units all night.',
      relationships: [],
      criminalHistory: ['Arrested for high school hacking minor charge — expunged'],
      financialStatus: 'poor',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_3',
          lines: [
            { speaker: 'detective', text: 'Mr. Cole. You were in the server room at 23:12. The exact time the fake prescription log was uploaded.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I was checking a faulty router card! I didn\'t touch the database registers.', emotion: 'nervous' },
            { speaker: 'detective', text: 'We analyzed the keyboard log on Server 4. Your admin console login was used to execute the SQL injection script.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Look, I was in debt to some nasty guys. They gave me the injection script and promised to clear my debts. I didn\'t know it was for heavy painkillers! Please, help me.', emotion: 'sad' },
          ],
        },
      ],
    },
    {
      id: 'dr_sunita',
      name: 'Dr. Sunita',
      age: 44,
      occupation: 'Pediatrician',
      avatar: '👩‍⚕️',
      description: 'The pediatric doctor whose badge scanned into the server lobby during her afternoon shift.',
      alibi: 'Was doing checks on the ward patients in room 302.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'middle',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Dr. Sunita, did you enter the server basement at 2:05 PM?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Yes, my locker card was malfunctioning, and I had to go to the IT technician cage next to the servers to request a reset.', emotion: 'neutral' },
          ],
        },
      ],
    },
    {
      id: 'nurse_adams',
      name: 'Nurse Adams',
      age: 36,
      occupation: 'Medication Supply Clerk',
      avatar: '🏥',
      description: 'The clerk whose badge scanned early in the morning shift.',
      alibi: 'Was feeding breakfast trays to patient rooms.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'poor',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Nurse Adams, did you notice anything unusual about the server logs?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'The terminal database kept lag-spiking around midnight, but we assumed it was just routine backups.', emotion: 'neutral' },
          ],
        },
      ],
    },
  ],
  witnesses: [],
  evidence: [
    {
      id: 'fake_record',
      name: 'Fake Patient Admission Log',
      type: 'document',
      icon: '📄',
      description: 'Medical admission file for John Doe.',
      foundAt: 'Clinical Network database',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: 'Prescription for heavy narcotic approvals under staff ID 99.',
    },
    {
      id: 'server_access_list',
      name: 'Server Room Scanned Personnel',
      type: 'digital',
      icon: '🔐',
      description: 'Joined staff and server room gate list.',
      foundAt: 'Main database logs',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: 'IT support, Pediatrician, and Nurse logged server door scans.',
    },
    {
      id: 'breach_log',
      name: 'Midnight Breach scan entry',
      type: 'digital',
      icon: '⏱️',
      description: 'Tech Cole scan entry log at 23:12:00.',
      foundAt: 'Gate Scanners database',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: 'Cole entered server room during the critical network insertion window.',
    },
  ],
  answer: {
    culpritId: 'technician_cole',
    motive: 'Financial desperation. Technician Cole was blackmailed by narcotic distribution rings into utilizing his administrative server room access to falsify prescription files.',
    keyEvidence: ['fake_record', 'server_access_list', 'breach_log'],
  },
};

export default case016;
