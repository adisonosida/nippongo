#!/usr/bin/env bash
# Menjalankan pengujian database pada PostgreSQL lokal (butuh psql dan server PostgreSQL 15+).
# Pemakaian:  PGHOST=localhost PGPORT=5432 PGUSER=postgres bash supabase/tests/run.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
DB=${TEST_DB:-nippongo_test}
PSQL="psql -v ON_ERROR_STOP=1 -q -X"
$PSQL -d postgres -c "drop database if exists $DB" -c "create database $DB"
$PSQL -d $DB -f supabase/tests/00_supabase_shim.sql
for f in supabase/migrations/*.sql; do echo "migrasi: $f"; $PSQL -d $DB -f "$f"; done
echo "seed..."; $PSQL -d $DB -f supabase/seed.sql
for f in supabase/tests/[1-9]*.sql; do echo "== $f"; $PSQL -d $DB -f "$f"; done
echo "SEMUA PENGUJIAN DATABASE LULUS"
