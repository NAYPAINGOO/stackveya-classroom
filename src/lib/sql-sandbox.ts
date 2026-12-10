/**
 * Content and checks for the in-browser SQL sandbox (PGlite). This module has no
 * database connection of its own: it only produces SQL text and compares result
 * rows. The sandbox component runs everything in a temporary in-memory PGlite
 * instance in the learner's browser tab (one instance per tab, nothing persisted).
 * It is never connected to Supabase or any server.
 */
/** PGlite is bundled from the npm package (see package.json); no CDN is contacted at runtime. */
export const PGLITE_PACKAGE = "@electric-sql/pglite";
export const MAX_SQL_LENGTH = 5000;
export const MAX_ROWS_SHOWN = 200;

export const SAMPLE_SCHEMA = `-- Sample data for the StackVeya SQL sandbox (temporary, in your browser only)
CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  year_of_study INT NOT NULL CHECK (year_of_study BETWEEN 1 AND 4)
);
CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  credits INT NOT NULL CHECK (credits > 0)
);
CREATE TABLE enrollments (
  student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  grade TEXT,
  PRIMARY KEY (student_id, course_id)
);
INSERT INTO students (full_name, email, year_of_study) VALUES
  ('Aina Rahman', 'aina@example.edu', 2),
  ('Ben Tan', 'ben@example.edu', 2),
  ('Chloe Lim', 'chloe@example.edu', 3),
  ('Daniel Wong', 'daniel@example.edu', 1);
INSERT INTO courses (code, title, credits) VALUES
  ('WEB201', 'Web Development', 4),
  ('DB202', 'Database Systems', 3),
  ('SE203', 'Software Engineering', 3);
INSERT INTO enrollments (student_id, course_id, grade) VALUES
  (1, 1, 'A'), (1, 2, 'B+'), (2, 1, 'B'), (3, 2, 'A-'), (3, 3, NULL);`;

export type SqlExercise = { id: string; title: string; task: string; hint: string; starter: string; solution: string; check: (rows: Record<string, unknown>[]) => string | null };

const norm = (rows: Record<string, unknown>[]) => rows.map(r => Object.values(r).map(v => (v === null ? null : String(v))));

export const sqlExercises: SqlExercise[] = [
  {
    id: "select-year2", title: "1. Filter rows", task: "List the full_name and email of every 2nd-year student, ordered by full_name.",
    hint: "Use WHERE year_of_study = 2 and ORDER BY full_name.", starter: "SELECT full_name, email\nFROM students\n-- add WHERE and ORDER BY\n;",
    solution: "SELECT full_name, email FROM students WHERE year_of_study = 2 ORDER BY full_name;",
    check: rows => JSON.stringify(norm(rows)) === JSON.stringify([["Aina Rahman", "aina@example.edu"], ["Ben Tan", "ben@example.edu"]]) ? null : "Expected 2 rows (Aina Rahman, Ben Tan) with full_name and email, in name order.",
  },
  {
    id: "join-enrollments", title: "2. Join three tables", task: "List each student's full_name with the course code they are enrolled in, ordered by full_name then code.",
    hint: "JOIN enrollments ON students.id = enrollments.student_id, then JOIN courses.", starter: "SELECT s.full_name, c.code\nFROM students s\n-- JOIN enrollments and courses\n;",
    solution: "SELECT s.full_name, c.code FROM students s JOIN enrollments e ON e.student_id = s.id JOIN courses c ON c.id = e.course_id ORDER BY s.full_name, c.code;",
    check: rows => JSON.stringify(norm(rows)) === JSON.stringify([["Aina Rahman", "DB202"], ["Aina Rahman", "WEB201"], ["Ben Tan", "WEB201"], ["Chloe Lim", "DB202"], ["Chloe Lim", "SE203"]]) ? null : "Expected 5 rows of (full_name, code) ordered by name then code.",
  },
  {
    id: "count-per-course", title: "3. Group and count", task: "Show each course code with the number of enrolled students (call it student_count), including courses with none, ordered by code.",
    hint: "LEFT JOIN enrollments, then GROUP BY c.code and COUNT(e.student_id).", starter: "SELECT c.code, COUNT(e.student_id) AS student_count\nFROM courses c\n-- LEFT JOIN and GROUP BY\n;",
    solution: "SELECT c.code, COUNT(e.student_id) AS student_count FROM courses c LEFT JOIN enrollments e ON e.course_id = c.id GROUP BY c.code ORDER BY c.code;",
    check: rows => JSON.stringify(norm(rows)) === JSON.stringify([["DB202", "2"], ["SE203", "1"], ["WEB201", "2"]]) ? null : "Expected DB202 → 2, SE203 → 1, WEB201 → 2.",
  },
  {
    id: "constraint", title: "4. See a constraint work", task: "Try to enrol student 99 (who does not exist) in course 1. Read the error, then write a query that returns students with no enrollments (should be Daniel Wong).",
    hint: "The INSERT fails because of the foreign key. For the second part use LEFT JOIN … WHERE e.student_id IS NULL.", starter: "INSERT INTO enrollments (student_id, course_id) VALUES (99, 1);",
    solution: "SELECT s.full_name FROM students s LEFT JOIN enrollments e ON e.student_id = s.id WHERE e.student_id IS NULL;",
    check: rows => JSON.stringify(norm(rows)) === JSON.stringify([["Daniel Wong"]]) ? null : "Expected one row: Daniel Wong.",
  },
];

/** Basic input guard. The database is local and disposable, so this is about usability, not security. */
export function validateSandboxSql(sql: string): string | null {
  const text = sql.trim();
  if (!text) return "Type some SQL first.";
  if (text.length > MAX_SQL_LENGTH) return `Keep each run under ${MAX_SQL_LENGTH} characters.`;
  return null;
}
