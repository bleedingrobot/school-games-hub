#!/usr/bin/env bash
# The database without Docker, for a cloud container that can't start Supabase (22 Dec 2026: Docker Hub refused): plain
# PostgreSQL 16 with small stand-ins for Supabase's own parts (sign-in, the scheduler, Realtime, Storage), every migration
# applied, and pgTAP tests run on throw-away copies. The PR's "Database checks" on real Supabase are still the ones that count.
#
#   scripts/plain-db.sh up                        make it (about a minute), or apply migrations added since
#   scripts/plain-db.sh test <file> [<file>…]     run test files, each on its own copy, side by side
#   scripts/plain-db.sh psql [args]               look around
#   scripts/plain-db.sh down                      stop and delete it
#
# Needs: apt-get install postgresql-16 postgresql-16-pgtap. After editing a migration that is already in, run down then up.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=/usr/lib/postgresql/16/bin
DIR="${PLAIN_DB_DIR:-/tmp/plain-db}"
PORT="${PLAIN_DB_PORT:-54390}"
export PGHOST="$DIR" PGPORT="$PORT" PGUSER=postgres PGOPTIONS='-c client_min_messages=warning'
as_pg() { if [ "$(id -u)" = 0 ]; then su postgres -s /bin/bash -c "$1"; else bash -c "$1"; fi; }

case "${1:-}" in
up)
  if [ ! -d "$DIR/data" ]; then
    mkdir -p "$DIR"; [ "$(id -u)" = 0 ] && chown postgres "$DIR"
    as_pg "$BIN/initdb -D $DIR/data -U postgres -A trust --locale=C.UTF-8 -E UTF8 > $DIR/init.log"
  fi
  as_pg "$BIN/pg_ctl -D $DIR/data status" > /dev/null || \
    as_pg "$BIN/pg_ctl -D $DIR/data -l $DIR/log -w -o '-p $PORT -k $DIR -c listen_addresses= -c fsync=off -c full_page_writes=off -c max_locks_per_transaction=512' start" > /dev/null
  if ! psql -d hub -c '' 2> /dev/null; then
    psql -q -d postgres -c 'create database hub'
    psql -q -v ON_ERROR_STOP=1 -d hub <<'SQL'
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create role supabase_auth_admin nologin; create role authenticator noinherit login; create role dashboard_user nologin;
grant anon, authenticated, service_role to postgres, authenticator;
create schema extensions; create schema auth; create schema cron; create schema realtime; create schema storage;
grant usage on schema public, extensions, auth, realtime, storage to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter database hub set search_path to "$user", public, extensions;
create extension pgcrypto with schema extensions;
create table auth.users (instance_id uuid, id uuid primary key default gen_random_uuid(), aud text, role text, email text, encrypted_password text,
  raw_app_meta_data jsonb, raw_user_meta_data jsonb, is_super_admin boolean, email_confirmed_at timestamptz, last_sign_in_at timestamptz,
  created_at timestamptz default now(), updated_at timestamptz default now(), is_anonymous boolean not null default false);
create table auth.sessions (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users (id) on delete cascade, created_at timestamptz, updated_at timestamptz);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt() ->> 'sub', '')::uuid $$;
create function auth.role() returns text language sql stable as $$ select auth.jwt() ->> 'role' $$;
create table cron.job (jobid bigserial, jobname text, schedule text, command text);
create function cron.schedule(text, text, text) returns bigint language sql
  as 'delete from cron.job where jobname = $1; insert into cron.job (jobname, schedule, command) values ($1, $2, $3) returning jobid';
create function cron.unschedule(text) returns boolean language sql as 'delete from cron.job where jobname = $1; select true';
create table realtime.messages (id uuid default gen_random_uuid(), topic text, extension text, payload jsonb, event text, private boolean, inserted_at timestamptz default now());
alter table realtime.messages enable row level security;
grant select, insert on realtime.messages to anon, authenticated, service_role;
create function realtime.topic() returns text language sql stable as $$ select nullif(current_setting('realtime.topic', true), '') $$;
create function realtime.send(jsonb, text, text, boolean default true) returns void language sql as 'insert into realtime.messages (payload, event, topic, private) values ($1, $2, $3, $4)';
create table storage.buckets (id text primary key, name text, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text, owner uuid);
create publication supabase_realtime;
create table public.plain_db_applied (version text primary key);
alter table public.plain_db_applied enable row level security;
revoke all on public.plain_db_applied from anon, authenticated;
SQL
  fi
  done_=$(psql -d hub -tAc 'select version from public.plain_db_applied')
  for f in supabase/migrations/*.sql; do
    v=$(basename "$f" | cut -d_ -f1)
    if grep -qx "$v" <<< "$done_"; then continue; fi
    grep -vi 'create extension if not exists pg_cron' "$f" > "$DIR/now.sql"
    psql -q -v ON_ERROR_STOP=1 -1 -d hub -f "$DIR/now.sql" -c "insert into public.plain_db_applied values ('$v')" > /dev/null || { echo "Stopped at $f"; exit 1; }
  done
  echo "Ready, $(psql -d hub -tAc 'select count(*) from public.plain_db_applied') migrations in."
  ;;
test)
  shift
  run() {
    local name="t_$(basename "$1" .test.sql)_$$" out
    psql -q -d postgres -c "create database $name template hub" -c "alter database $name set search_path to \"\$user\", public, extensions"
    out=$(psql -qtA -d "$name" -f "$1" 2>&1 || true)
    psql -q -d postgres -c "drop database $name"
    local plan ran bad
    plan=$(grep -oE '^1\.\.[0-9]+' <<< "$out" | head -1 | cut -c4-); ran=$(grep -cE '^(not )?ok ' <<< "$out" || true); bad=$(grep -cE '^not ok ' <<< "$out" || true)
    if [ "$bad" = 0 ] && [ "$plan" = "$ran" ] && ! grep -q 'ERROR:' <<< "$out"; then echo "ok   $1 ($ran)"; else echo "FAIL $1 (planned ${plan:-?}, ran $ran, failed $bad)"; grep -E '^(not ok|#|psql)' <<< "$out" | head -40; return 1; fi
  }
  failed=0; pids=()
  for f in "$@"; do
    run "$f" & pids+=($!)
    # A copy can only be made while nobody else copies, so start them a moment apart.
    sleep 1.5
  done
  for p in "${pids[@]}"; do wait "$p" || failed=1; done
  exit $failed
  ;;
psql) shift; exec psql -d hub "$@" ;;
down) as_pg "$BIN/pg_ctl -D $DIR/data -m immediate stop" > /dev/null || true; rm -rf "$DIR" ;;
*) sed -n 2,14p "$0"; exit 1 ;;
esac
