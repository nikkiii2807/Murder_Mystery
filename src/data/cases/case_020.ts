import type { Case } from '../../types/game';

const case020: Case = {
  id: 'case_020',
  caseNumber: 'CIB-2024-020',
  title: 'The Shadow Syndicate Ledger',
  subtitle: 'Consolidate shell company ledgers to find the money laundering mastermind',
  crimeType: 'money_laundering',
  difficulty: 'advanced',
  district: 'industrial',
  sqlFocus: ['UNION'],
  xpReward: 500,
  coinsReward: 250,
  unlockRequirement: 3800,
  date: '2024-05-05',
  location: 'Syndicate Office, Industrial District',
  assignedOfficer: 'Det. Alex Mercer',
  priority: 'critical',
  narrative: {
    briefing: `We have seized two database records from the Shadow Syndicate's shell companies, 'Front Alpha Ltd' and 'Front Beta Inc'. They have divided their financial transfers across both ledgers to evade detection. You need to use UNION to consolidate these records, then cross-reference them with the syndicate accounts database to find the transaction that funded the smuggling operations.`,
    sceneDescription: `An abandoned office suite. Paper shredders overflowing. A safe sits open in the wall. The desk has a single laptop connected to a terminal displaying two database registries labeled LEDGER_A and LEDGER_B.`,
    detectiveNotes: [
      'The Syndicate transfers money across two distinct ledgers.',
      'Use UNION to combine all transactions from ledger_alpha and ledger_beta.',
      'Join the UNION query results with the syndicate_accounts database on recipient_account.',
      'Filter for transfers to Roger Delgado to identify the funding size.',
    ],
    resolution: `Combining both shell company ledgers using UNION and joining them with registered bank accounts revealed that Roger Delgado, the owner of Apex Logistics, received a massive transaction of 5,00,000 INR from the shell registries. This payment directly financed the warehouse smuggling networks. Delgado was arrested at the heliport.`,
  },
  database: {
    schema: `
CREATE TABLE ledger_alpha (
  transaction_id INTEGER PRIMARY KEY,
  recipient_account TEXT,
  amount_inr INTEGER
);
CREATE TABLE ledger_beta (
  transaction_id INTEGER PRIMARY KEY,
  recipient_account TEXT,
  amount_inr INTEGER
);
CREATE TABLE syndicate_accounts (
  account_number TEXT PRIMARY KEY,
  registered_owner TEXT,
  bank_name TEXT
);`,
    seed: `
INSERT INTO ledger_alpha VALUES
(1001,'ACC-4422',25000),
(1002,'ACC-9911',45000),
(1003,'ACC-7788',120000),
(1004,'ACC-3344',500000);

INSERT INTO ledger_beta VALUES
(2001,'ACC-4422',35000),
(2002,'ACC-5566',180000),
(2003,'ACC-9911',90000);

INSERT INTO syndicate_accounts VALUES
('ACC-4422','Suresh Pillai','City Trust Bank'),
('ACC-9911','Vikram Bose','Harbor Merchant Bank'),
('ACC-3344','Roger Delgado','Royal Swiss Bank'),
('ACC-7788','Harold Pinnacle','Global Forex Bank');`,
    tables: [
      {
        name: 'ledger_alpha',
        description: 'Transaction log for Front Alpha Ltd',
        columns: [
          { name: 'transaction_id', type: 'INTEGER', description: 'Unique transaction ID' },
          { name: 'recipient_account', type: 'TEXT', description: 'Target account code' },
          { name: 'amount_inr', type: 'INTEGER', description: 'Transfer value in INR' },
        ],
      },
      {
        name: 'ledger_beta',
        description: 'Transaction log for Front Beta Inc',
        columns: [
          { name: 'transaction_id', type: 'INTEGER', description: 'Unique transaction ID' },
          { name: 'recipient_account', type: 'TEXT', description: 'Target account code' },
          { name: 'amount_inr', type: 'INTEGER', description: 'Transfer value in INR' },
        ],
      },
      {
        name: 'syndicate_accounts',
        description: 'List of bank accounts registered to suspect profiles',
        columns: [
          { name: 'account_number', type: 'TEXT', description: 'Account number' },
          { name: 'registered_owner', type: 'TEXT', description: 'Account holder name' },
          { name: 'bank_name', type: 'TEXT', description: 'Financial institution name' },
        ],
      },
    ],
  },
  steps: [
    {
      id: 1,
      title: 'Consolidate ledgers via UNION',
      description: 'Combine the recipient_account and amount_inr from ledger_alpha and ledger_beta using UNION to see all transfers.',
      queryPrompt: 'Write a query to select recipient_account and amount_inr from ledger_alpha, UNIONed with recipient_account and amount_inr from ledger_beta.',
      hint1: 'Use: SELECT recipient_account, amount_inr FROM ledger_alpha UNION SELECT recipient_account, amount_inr FROM ledger_beta;',
      hint2: 'SELECT recipient_account, amount_inr FROM ledger_alpha UNION SELECT recipient_account, amount_inr FROM ledger_beta;',
      hint3: 'SELECT recipient_account, amount_inr FROM ledger_alpha UNION SELECT recipient_account, amount_inr FROM ledger_beta;',
      solutionQuery: 'SELECT recipient_account, amount_inr FROM ledger_alpha UNION SELECT recipient_account, amount_inr FROM ledger_beta;',
      unlocksEvidence: ['consolidated_ledger'],
      revealedClue: 'Combining both ledgers returns 7 unique transactions. Now let\'s join this with the syndicate account owner names.',
      validationType: 'row_count',
      validationTarget: '7',
    },
    {
      id: 2,
      title: 'Identify Syndicate Transactions',
      description: 'Join the consolidated UNION query with syndicate_accounts on account number to see who holds the receiving accounts.',
      queryPrompt: 'Write a query to JOIN the UNION of ledger_alpha and ledger_beta with syndicate_accounts on recipient_account.',
      hint1: 'Place the UNION query in parentheses and treat it as a subquery table, e.g. FROM (SELECT...) u JOIN syndicate_accounts sa ON u.recipient_account = sa.account_number.',
      hint2: 'SELECT u.recipient_account, u.amount_inr, sa.registered_owner FROM (SELECT recipient_account, amount_inr FROM ledger_alpha UNION SELECT recipient_account, amount_inr FROM ledger_beta) u INNER JOIN syndicate_accounts sa ON u.recipient_account = sa.account_number;',
      hint3: 'SELECT u.recipient_account, u.amount_inr, sa.registered_owner FROM (SELECT recipient_account, amount_inr FROM ledger_alpha UNION SELECT recipient_account, amount_inr FROM ledger_beta) u INNER JOIN syndicate_accounts sa ON u.recipient_account = sa.account_number;',
      solutionQuery: 'SELECT u.recipient_account, u.amount_inr, sa.registered_owner FROM (SELECT recipient_account, amount_inr FROM ledger_alpha UNION SELECT recipient_account, amount_inr FROM ledger_beta) u INNER JOIN syndicate_accounts sa ON u.recipient_account = sa.account_number;',
      unlocksEvidence: ['joined_syndicate_trans'],
      revealedClue: 'Several suspects received syndicate funds: Suresh Pillai, Vikram Bose, Harold Pinnacle, and Roger Delgado. Let\'s check Roger Delgado\'s transfers.',
      validationType: 'row_count',
      validationTarget: '5',
    },
    {
      id: 3,
      title: 'Find Delgado\'s Funding Transaction',
      description: 'Filter the joined UNION results to find the transaction details for the account registered to "Roger Delgado".',
      queryPrompt: 'Write a query to find the transaction details where registered_owner is "Roger Delgado".',
      hint1: "Add: WHERE sa.registered_owner = 'Roger Delgado'.",
      hint2: "SELECT u.recipient_account, u.amount_inr FROM (SELECT recipient_account, amount_inr FROM ledger_alpha UNION SELECT recipient_account, amount_inr FROM ledger_beta) u INNER JOIN syndicate_accounts sa ON u.recipient_account = sa.account_number WHERE sa.registered_owner = 'Roger Delgado';",
      hint3: "SELECT u.recipient_account, u.amount_inr FROM (SELECT recipient_account, amount_inr FROM ledger_alpha UNION SELECT recipient_account, amount_inr FROM ledger_beta) u INNER JOIN syndicate_accounts sa ON u.recipient_account = sa.account_number WHERE sa.registered_owner = 'Roger Delgado';",
      solutionQuery: "SELECT u.recipient_account, u.amount_inr FROM (SELECT recipient_account, amount_inr FROM ledger_alpha UNION SELECT recipient_account, amount_inr FROM ledger_beta) u INNER JOIN syndicate_accounts sa ON u.recipient_account = sa.account_number WHERE sa.registered_owner = 'Roger Delgado';",
      unlocksEvidence: ['delgado_funding_log'],
      unlocksDialogue: 'roger_delgado',
      revealedClue: 'Roger Delgado received a massive 500,000 INR wire transfer under his Royal Swiss account. This confirms his status as a key financier.',
      validationType: 'value_contains',
      validationTarget: '500000',
    },
  ],
  suspects: [
    {
      id: 'roger_delgado',
      name: 'Roger Delgado',
      age: 46,
      occupation: 'Apex Logistics Operations Manager',
      avatar: '🕶️',
      description: 'The operations manager of Apex Logistics. He was linked to smuggling and received direct funding from the syndicate shell ledger.',
      alibi: 'Claims the funds were a personal family inheritance and not related to the port operations.',
      relationships: [],
      criminalHistory: ['Fined for custom evasion in 2021'],
      financialStatus: 'wealthy',
      isGuilty: true,
      dialogues: [
        {
          triggeredBy: 'step_3',
          lines: [
            { speaker: 'detective', text: 'Mr. Delgado. We consolidated the ledgers of Front Alpha and Front Beta. You received a 5,00,000 INR transaction from their offshore account.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'It was a real estate transaction! A developer bought my suburban plot.', emotion: 'confident' },
            { speaker: 'detective', text: 'The sending account belongs to the Shadow Syndicate. You used these funds to hire Captain Vance and buy the smuggled components.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'Alright! The Syndicate funded the entire operation. They threatened to burn down my warehouse if I didn\'t route their imports. I\'m just a middleman!', emotion: 'sad' },
          ],
        },
      ],
    },
    {
      id: 'harold_pinnacle',
      name: 'Harold Pinnacle',
      age: 44,
      occupation: 'Dog Breeder',
      avatar: '🎩',
      description: 'Rival dog breeder linked to the syndicate account list who received 1,20,000 INR.',
      alibi: 'Was at the dog shows, claims the funds were prize winnings.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'wealthy',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Mr. Pinnacle, why did you receive funds from Pinnacle Holdings ledger?', emotion: 'neutral' },
            { speaker: 'suspect', text: 'I sold three pedigree pugs to an international broker. Everything is completely above board.', emotion: 'neutral' },
          ],
        },
      ],
    },
    {
      id: 'suresh_pillai',
      name: 'Suresh Pillai',
      age: 38,
      occupation: 'Former Security Chief',
      avatar: '🕵️',
      description: 'Former security chief of Sparkling Crown Jewelers who received minor transfers.',
      alibi: 'Was at home looking for new employment.',
      relationships: [],
      criminalHistory: [],
      financialStatus: 'poor',
      isGuilty: false,
      dialogues: [
        {
          triggeredBy: 'step_1',
          lines: [
            { speaker: 'detective', text: 'Suresh, you received payments from the syndicate ledger.', emotion: 'neutral' },
            { speaker: 'suspect', text: 'They paid me to check security blueprints. I didn\'t know they were a crime organization!', emotion: 'nervous' },
          ],
        },
      ],
    },
  ],
  witnesses: [],
  evidence: [
    {
      id: 'consolidated_ledger',
      name: 'Consolidated shell transaction list',
      type: 'digital',
      icon: '📊',
      description: 'Combined transaction list using UNION.',
      foundAt: 'Offshore server registers',
      isUnlocked: false,
      unlockCondition: 'step_1',
      details: '7 consolidated transactions found.',
    },
    {
      id: 'joined_syndicate_trans',
      name: 'Joined Syndicate Accounts list',
      type: 'document',
      icon: '📋',
      description: 'Transactions matched to suspect accounts.',
      foundAt: 'Financial audits database',
      isUnlocked: false,
      unlockCondition: 'step_2',
      details: '5 matches found to known suspects.',
    },
    {
      id: 'delgado_funding_log',
      name: 'Delgado Syndicate Wire Transfer log',
      type: 'physical',
      icon: '💵',
      description: 'Roger Delgado transaction transfer records.',
      foundAt: 'Royal Swiss bank ledger',
      isUnlocked: false,
      unlockCondition: 'step_3',
      details: '500,000 INR transaction registered under Roger Delgado.',
    },
  ],
  answer: {
    culpritId: 'roger_delgado',
    motive: 'Money laundering and smuggling. Roger Delgado was paid 5,00,000 INR by the Shadow Syndicate to finance and operate their smuggling warehouses in the Harbor District.',
    keyEvidence: ['consolidated_ledger', 'joined_syndicate_trans', 'delgado_funding_log'],
  },
};

export default case020;
