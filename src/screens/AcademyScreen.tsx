import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import CodeMirror from '@uiw/react-codemirror';
import { sql } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import { initSqlJs, createCaseDatabase, executeQuery } from '../engine/SqlEngine';
import type { QueryResult } from '../types/game';
import '../styles/terminal.css';

interface Lesson {
  id: string;
  title: string;
  concept: string;
  explanation: string;
  exampleQuery: string;
}

const LESSONS: Lesson[] = [
  {
    id: 'select',
    title: '1. Basic Retrieval (SELECT)',
    concept: 'SELECT',
    explanation: 'The SELECT statement is used to retrieve data from a table. You can select specific columns, or use the wildcard (*) to fetch all columns from the table.',
    exampleQuery: `SELECT name, major, gpa
FROM students;`,
  },
  {
    id: 'where',
    title: '2. Filtering (WHERE)',
    concept: 'WHERE',
    explanation: 'The WHERE clause filters rows based on conditional expressions using operators like =, >, <, >=, <=, or !=.',
    exampleQuery: `SELECT * FROM students
WHERE gpa >= 3.5
  AND major = 'Computer Science';`,
  },
  {
    id: 'orderby',
    title: '3. Sorting & Limits (ORDER BY, LIMIT)',
    concept: 'ORDER_BY',
    explanation: 'Use ORDER BY to sort rows by a column ascending (default) or descending (DESC). Combine it with LIMIT to restrict the number of rows returned.',
    exampleQuery: `SELECT * FROM students
ORDER BY gpa DESC
LIMIT 3;`,
  },
  {
    id: 'like',
    title: '4. Patterns & Ranges (LIKE, BETWEEN)',
    concept: 'LIKE',
    explanation: 'LIKE matches partial string patterns using wildcards (% matches zero or more characters). BETWEEN checks if values fall within an inclusive range.',
    exampleQuery: `SELECT * FROM students
WHERE name LIKE '%Vance'
   OR grade_level BETWEEN 11 AND 12;`,
  },
  {
    id: 'aggregates',
    title: '5. Aggregates (COUNT, SUM, AVG)',
    concept: 'COUNT',
    explanation: 'Aggregates summarize a set of rows into a single value. COUNT() counts entries, AVG() calculates the average, and SUM() totals numeric values.',
    exampleQuery: `SELECT COUNT(*) AS total_students,
       AVG(gpa) AS class_gpa
FROM students;`,
  },
  {
    id: 'groupby',
    title: '6. Groups & HAVING (GROUP BY, HAVING)',
    concept: 'GROUP_BY',
    explanation: 'GROUP BY aggregates records into groups. Since the WHERE clause cannot filter on aggregates, the HAVING clause is used to filter groups based on conditions.',
    exampleQuery: `SELECT major,
       COUNT(*) AS student_count,
       AVG(gpa) AS avg_gpa
FROM students
GROUP BY major
HAVING avg_gpa > 3.0;`,
  },
  {
    id: 'joins',
    title: '7. Combining Tables (JOINs)',
    concept: 'INNER_JOIN',
    explanation: 'INNER JOIN combines rows from tables based on matching foreign keys. LEFT JOIN includes all rows from the left table even if no match exists on the right.',
    exampleQuery: `SELECT s.name, c.title, e.grade
FROM enrollments e
INNER JOIN students s ON e.student_id = s.student_id
INNER JOIN courses c ON e.course_id = c.course_id;`,
  },
  {
    id: 'subquery',
    title: '8. Subqueries',
    concept: 'SUBQUERY',
    explanation: 'A subquery is a SELECT query nested inside another SELECT query. It is commonly used inside a WHERE clause to perform comparisons against dynamic aggregates.',
    exampleQuery: `SELECT * FROM students
WHERE gpa > (
  SELECT AVG(gpa) FROM students
);`,
  },
  {
    id: 'cte',
    title: '9. Common Table Expressions (CTE)',
    concept: 'CTE',
    explanation: 'A CTE (defined using the WITH clause) acts as a temporary named result set. It makes complex queries easier to read and structure.',
    exampleQuery: `WITH top_students AS (
  SELECT * FROM students WHERE gpa >= 3.5
)
SELECT ts.name, ts.major, e.course_id, e.grade 
FROM top_students ts
INNER JOIN enrollments e ON ts.student_id = e.student_id;`,
  },
  {
    id: 'union',
    title: '10. Set Operations (UNION)',
    concept: 'UNION',
    explanation: 'UNION combines the result sets of two SELECT queries into a single list. The queries must select the same number of columns in the same order and compatible types.',
    exampleQuery: `SELECT name AS entity_name, 'Student' AS type FROM students
UNION
SELECT instructor AS entity_name, 'Teacher' AS type FROM courses;`,
  },
];

const SANDBOX_SCHEMA = `
CREATE TABLE students (
  student_id INTEGER PRIMARY KEY,
  name TEXT,
  grade_level INTEGER,
  gpa REAL,
  major TEXT
);
CREATE TABLE courses (
  course_id TEXT PRIMARY KEY,
  title TEXT,
  credits INTEGER,
  instructor TEXT
);
CREATE TABLE enrollments (
  student_id INTEGER,
  course_id TEXT,
  semester TEXT,
  grade TEXT
);
`;

const SANDBOX_SEED = `
INSERT INTO students VALUES
(1, 'Alex Mercer', 12, 3.8, 'Computer Science'),
(2, 'Sara Barker', 11, 3.4, 'Biology'),
(3, 'Vikram Malhotra', 12, 2.9, 'Business'),
(4, 'Kelly Vance', 10, 3.9, 'Computer Science'),
(5, 'Leo Alvarez', 11, 3.1, 'Engineering');

INSERT INTO courses VALUES
('CS-101', 'Introduction to SQL', 4, 'Dr. Raymond'),
('BIO-202', 'General Biology', 3, 'Dr. Sunita'),
('BUS-303', 'Principles of Finance', 3, 'Prof. Delgado');

INSERT INTO enrollments VALUES
(1, 'CS-101', 'Fall 2024', 'A'),
(1, 'BIO-202', 'Fall 2024', 'B'),
(2, 'BIO-202', 'Fall 2024', 'A'),
(3, 'BUS-303', 'Fall 2024', 'C'),
(4, 'CS-101', 'Fall 2024', 'A'),
(5, 'CS-101', 'Fall 2024', 'B'),
(5, 'BUS-303', 'Fall 2024', 'B');
`;

type SqlJsDatabase = ReturnType<typeof createCaseDatabase>;

export default function AcademyScreen() {
  const navigate = useNavigate();
  const [selectedLesson, setSelectedLesson] = useState<Lesson>(LESSONS[0]);
  const [query, setQuery] = useState(LESSONS[0].exampleQuery);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [dbReady, setDbReady] = useState(false);
  const dbRef = useRef<SqlJsDatabase | null>(null);

  // Initialize DB on mount
  useEffect(() => {
    initSqlJs()
      .then(() => {
        dbRef.current = createCaseDatabase(SANDBOX_SCHEMA, SANDBOX_SEED);
        setDbReady(true);
        // Run initial example
        const initialRes = executeQuery(dbRef.current, LESSONS[0].exampleQuery);
        setResult(initialRes);
      })
      .catch(err => console.error('Failed to init sqlite sandbox:', err));

    return () => {
      if (dbRef.current) {
        dbRef.current.close();
      }
    };
  }, []);

  const handleSelectLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setQuery(lesson.exampleQuery);
    if (dbRef.current) {
      const res = executeQuery(dbRef.current, lesson.exampleQuery);
      setResult(res);
    }
  };

  const handleRunQuery = () => {
    if (!dbRef.current) return;
    const res = executeQuery(dbRef.current, query);
    setResult(res);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', padding: '0.875rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/cases')}>
            ← Back to Cases
          </button>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', margin: 0, color: 'var(--text-primary)' }}>
            🎓 SQL Academy & Revision Sandbox
          </h2>
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Practice SQL queries live before launching investigations.
        </div>
      </header>

      {/* Main split layout */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '320px 1fr', overflow: 'hidden' }}>
        {/* Left Side: Navigation & Info */}
        <aside style={{ borderRight: '1px solid var(--border)', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 55px)', overflowY: 'auto' }}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', margin: '0 0 0.5rem 0' }}>
              Reference Topics
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              Select a concept to view its guide and test it in the sandbox.
            </p>
          </div>

          <div style={{ flex: 1, padding: '0.5rem' }}>
            {LESSONS.map(l => (
              <button
                key={l.id}
                onClick={() => handleSelectLesson(l)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.75rem 1rem',
                  background: selectedLesson.id === l.id ? 'var(--accent-dim)' : 'transparent',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  color: selectedLesson.id === l.id ? 'var(--accent)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: selectedLesson.id === l.id ? 700 : 500,
                  display: 'block',
                  marginBottom: '2px',
                  transition: 'background 0.2s',
                }}
              >
                {l.title}
              </button>
            ))}
          </div>

          {/* Table guide block */}
          <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,0.15)' }}>
            <h4 style={{ fontSize: '0.8rem', color: 'var(--text-primary)', margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <span>🗃️</span> Sandbox Schema Info
            </h4>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
              <div style={{ marginBottom: '6px' }}><strong>students</strong> (student_id, name, grade_level, gpa, major)</div>
              <div style={{ marginBottom: '6px' }}><strong>courses</strong> (course_id, title, credits, instructor)</div>
              <div><strong>enrollments</strong> (student_id, course_id, semester, grade)</div>
            </div>
          </div>
        </aside>

        {/* Right Side: Interactive Sandbox & Results */}
        <main style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', height: 'calc(100vh - 55px)', overflowY: 'auto' }}>
          {/* Explanation Panel */}
          <section style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-serif)', margin: '0 0 0.5rem 0', color: 'var(--accent)' }}>
              {selectedLesson.title.substring(3)}
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: 0 }}>
              {selectedLesson.explanation}
            </p>
          </section>

          {/* Sandbox Terminal */}
          <section style={{ display: 'flex', flexDirection: 'column', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-secondary)', overflow: 'hidden' }}>
            <div style={{ padding: '0.75rem 1rem', background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>💻</span> Practice Sandbox Code Terminal
              </span>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleRunQuery}
                disabled={!dbReady}
                style={{ padding: '0.25rem 1rem', fontSize: '0.8rem' }}
              >
                Run Query (F8)
              </button>
            </div>

            <CodeMirror
              value={query}
              height="160px"
              theme={oneDark}
              extensions={[sql()]}
              onChange={v => setQuery(v)}
              className="terminal-editor"
              basicSetup={{
                lineNumbers: true,
                highlightActiveLine: true,
                autocompletion: true,
                foldGutter: false,
              }}
            />
          </section>

          {/* Results Panel */}
          <section style={{ flex: 1, display: 'flex', flexDirection: 'column', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-secondary)', overflow: 'hidden', minHeight: '200px' }}>
            <div style={{ padding: '0.75rem 1rem', background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Query Results
              </span>
              {result && !result.error && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Returned {result.rowCount} rows
                </span>
              )}
            </div>

            <div style={{ flex: 1, overflow: 'auto', padding: '1rem', background: 'rgba(0,0,0,0.1)' }}>
              {!result && (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Run a query to view output table.
                </div>
              )}

              {result && result.error && (
                <div style={{ padding: '1rem', background: 'rgba(231, 76, 60, 0.08)', border: '1px solid rgba(231, 76, 60, 0.25)', borderRadius: 'var(--radius-md)', color: 'var(--red-light)', fontSize: '0.85rem', fontFamily: 'monospace' }}>
                  {result.error}
                </div>
              )}

              {result && !result.error && result.columns.length > 0 && (
                <div className="terminal-table-wrapper" style={{ overflowX: 'auto' }}>
                  <table className="terminal-results-table">
                    <thead>
                      <tr>
                        {result.columns.map((c, idx) => (
                          <th key={idx}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx}>
                              {cell === null ? <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>NULL</span> : String(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {result && !result.error && result.columns.length === 0 && (
                <div style={{ color: 'var(--green-light)', fontSize: '0.85rem' }}>
                  Query executed successfully (no rows returned).
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
