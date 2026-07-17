// Case verification harness.
// Runs every case's step.solutionQuery against its schema+seed using sql.js
// and confirms the query executes cleanly AND passes the step's validation.
// Run: node scripts/verifyCases.mjs   (Node 24 strips TS types natively)

import { createRequire } from 'module';
import { readdirSync } from 'fs';
import { pathToFileURL } from 'url';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js/dist/sql-asm.js');

const __dirname = dirname(fileURLToPath(import.meta.url));
const casesDir = resolve(__dirname, '../src/data/cases');

function validate(result, type, target) {
  if (result.error) return { passed: false, reason: `SQL error: ${result.error}` };
  switch (type) {
    case 'row_count': {
      const expected = parseInt(target, 10);
      return { passed: result.rowCount >= expected, reason: `rows=${result.rowCount} expected>=${expected}` };
    }
    case 'column_match': {
      const ok = result.columns.some(col => col.toLowerCase() === String(target).toLowerCase());
      return { passed: ok, reason: `columns=[${result.columns.join(', ')}] need "${target}"` };
    }
    case 'value_contains':
    case 'exact_match': {
      const t = String(target).toLowerCase();
      const ok = result.rows.some(row => row.some(cell => String(cell).toLowerCase().includes(t)));
      return { passed: ok, reason: `value "${target}" ${ok ? 'found' : 'NOT found'} in results` };
    }
    default:
      return { passed: false, reason: `unknown validation type ${type}` };
  }
}

function exec(db, query) {
  try {
    const res = db.exec(query);
    if (res.length === 0) return { columns: [], rows: [], rowCount: 0 };
    const { columns, values } = res[0];
    return { columns, rows: values, rowCount: values.length };
  } catch (e) {
    return { columns: [], rows: [], rowCount: 0, error: e.message };
  }
}

const SQL = await initSqlJs();

const files = readdirSync(casesDir).filter(f => /^case_\d+\.ts$/.test(f)).sort();
let totalSteps = 0;
let failures = 0;
const problemCases = new Set();

for (const file of files) {
  const mod = await import(pathToFileURL(resolve(casesDir, file)).href);
  const c = mod.default;
  let db;
  try {
    db = new SQL.Database();
    db.run(c.database.schema);
    db.run(c.database.seed);
  } catch (e) {
    console.log(`\n❌ ${file} (${c.id}) — schema/seed error: ${e.message}`);
    failures++;
    problemCases.add(file);
    continue;
  }

  const caseIssues = [];
  for (const step of c.steps) {
    totalSteps++;
    const result = exec(db, step.solutionQuery);
    const v = validate(result, step.validationType, step.validationTarget);
    if (!v.passed) {
      failures++;
      caseIssues.push(`   step ${step.id} "${step.title}": ${v.reason}`);
    }
  }
  // Sanity: culprit id exists among suspects and is marked guilty.
  const culprit = c.suspects.find(s => s.id === c.answer.culpritId);
  if (!culprit) caseIssues.push(`   answer.culpritId "${c.answer.culpritId}" not found in suspects`);
  else if (!culprit.isGuilty) caseIssues.push(`   culprit "${culprit.id}" is not marked isGuilty:true`);

  if (caseIssues.length) {
    console.log(`\n❌ ${file} (${c.id}) — ${c.title}`);
    caseIssues.forEach(i => console.log(i));
    problemCases.add(file);
  } else {
    console.log(`✅ ${file} (${c.id}) — ${c.steps.length} steps OK`);
  }
  db.close();
}

console.log(`\n────────────────────────────────────`);
console.log(`Cases: ${files.length} | Steps checked: ${totalSteps} | Failures: ${failures}`);
if (problemCases.size) {
  console.log(`Cases with issues: ${[...problemCases].join(', ')}`);
  process.exit(1);
} else {
  console.log(`All cases verified. 🎉`);
}
