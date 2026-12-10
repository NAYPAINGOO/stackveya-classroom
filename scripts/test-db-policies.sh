#!/usr/bin/env bash
# Runs every migration plus the permission scenario suites against a THROWAWAY
# PostgreSQL database (local or CI service container). Never point this at Supabase.
#   PGHOST/PGPORT/PGUSER/PGPASSWORD must reach a server where you may create databases.
set -euo pipefail
DB="${TEST_DB_NAME:-stackveya_policy_test}"
psql_q() { psql -v ON_ERROR_STOP=1 -q "$@"; }
psql_q -d postgres -c "drop database if exists $DB" -c "create database $DB"
psql_q -d "$DB" -f supabase/tests/00_local_auth_stub.sql
for f in supabase/migrations/*.sql supabase/seed/seed.sql; do
  echo "applying $f"; psql_q -d "$DB" -f "$f" >/dev/null
done
out=""
for t in supabase/tests/0006_classroom_scenarios.sql supabase/tests/0007_project_types_scenarios.sql; do
  out+=$(psql -q -d "$DB" -f "$t" 2>&1 | grep -E "PASS|FAIL|ERROR" | sed 's/^.*NOTICE:  //')$'\n'
done
out=$(sed '/^$/d' <<<"$out")
echo "$out"
pass=$(grep -c "^PASS" <<<"$out" || true); fail=$(grep -cE "^FAIL|ERROR" <<<"$out" || true)
echo "Policy scenarios: $pass passed, $fail failed"
psql_q -d postgres -c "drop database $DB"
[ "$fail" -eq 0 ] && [ "$pass" -gt 0 ]
