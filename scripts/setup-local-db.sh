#!/usr/bin/env bash
set -euo pipefail

# setup-local-db.sh
# Automate local MySQL database creation and schema import using credentials in lexcora-backend/.env

ENV_FILE="lexcora-backend/.env"
DEFAULT_SQL_FILE="lexcora-backend/src/config/Database.sql"
SQL_FILE="$DEFAULT_SQL_FILE"

# Defaults (may be overwritten by .env or flags)
DB_HOST="127.0.0.1"
DB_PORT="3306"
DB_USER="root"
DB_NAME="lexcora-dev"
DB_PASSWORD=""

usage() {
  cat <<EOF
Usage: $0 [-h host] [-P port] [-u user] [-p password] [-d dbname] [-f sql-file] [-e env-file] [-n] [-F] [-v]

Options:
  -h host       MySQL host (default: from $ENV_FILE or $DB_HOST)
  -P port       MySQL port (default: from $ENV_FILE or $DB_PORT)
  -u user       MySQL user (default: from $ENV_FILE or $DB_USER)
  -p password   MySQL password (prefer providing this or setting DB_PASSWORD in $ENV_FILE)
  -d dbname     Database name to create/import (default: lexcora-dev or from $ENV_FILE)
  -f sql-file   SQL file to import (default: $DEFAULT_SQL_FILE)
  -e env-file   .env file to read DB credentials from (default: $ENV_FILE)
  -n            Dry-run: show commands that would run without executing them
  -F            Force import even if target database already contains tables
  -v            Verbose logging

Notes:
  - The script will not prompt for a password. Provide it via -p or set DB_PASSWORD in the .env file.
  - The database will be created with CHARSET=utf8mb4 and COLLATION=utf8mb4_0900_ai_ci.
  - By default the script will skip importing if the database already has tables; use -F to force import.
  - Use -B to create a local backup (mysqldump) before any destructive action (recommended).
EOF
}

# Flags: dry-run, force, verbose, backup
DRY_RUN=false
FORCE=false
VERBOSE=false
BACKUP=false

# parse flags
while getopts "h:P:u:p:d:f:e:nFvB:?" opt; do
  case "$opt" in
    h) DB_HOST="$OPTARG" ;;
    P) DB_PORT="$OPTARG" ;;
    u) DB_USER="$OPTARG" ;;
    p) DB_PASSWORD="$OPTARG" ;;
    d) DB_NAME="$OPTARG" ;;
    f) SQL_FILE="$OPTARG" ;;
    e) ENV_FILE="$OPTARG" ;;
    n) DRY_RUN=true ;;
    F) FORCE=true ;;
    v) VERBOSE=true ;;
    B) BACKUP=true ;;
    ?) usage; exit 1 ;;
  esac
done

# helper to run or echo commands
run_cmd() {
  if [ "$DRY_RUN" = true ]; then
    echo "[DRY-RUN] $*"
  else
    if [ "$VERBOSE" = true ]; then
      echo "[RUN] $*"
    fi
    eval "$*"
  fi
}

# Ensure mysql client exists
if ! command -v mysql >/dev/null 2>&1; then
  echo "⚠️  mysql client not found in PATH. Install MySQL client before running this script." >&2
  exit 2
fi

# Load DB_* variables from .env if present (but do not rely on it if flags override)
if [ -f "$ENV_FILE" ]; then
  # Read lines starting with DB_ and export them safely
  while IFS='=' read -r key val; do
    # strip surrounding whitespace
    key="$(echo "$key" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
    val="$(echo "$val" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
    # ignore commented lines
    case "$key" in
      \#*|"") continue ;;
    esac
    case "$key" in
      DB_*) # export only DB_ vars
        # remove possible surrounding quotes from val
        val="$(echo "$val" | sed -e 's/^\"//' -e 's/\"$//' -e "s/^'//" -e "s/'$//")"
        eval "export $key=\"$val\""
        ;;
    esac
  done < <(grep -E '^[[:space:]]*DB_' "$ENV_FILE" || true)

  # Set defaults from exported env vars if not provided via flags
  DB_HOST="${DB_HOST:-${DB_HOST}}"
  DB_PORT="${DB_PORT:-${DB_PORT}}"
  DB_USER="${DB_USER:-${DB_USER}}"
  DB_NAME="${DB_NAME:-${DB_NAME}}"
  DB_PASSWORD="${DB_PASSWORD:-${DB_PASSWORD:-}}"
fi

# If user didn't pass password flag, try DB_PASSWORD from environment
DB_PASSWORD="${DB_PASSWORD:-${DB_PASSWORD:-}}"

# Fail if we still don't have a password (to avoid interactive prompt)
if [ -z "$DB_PASSWORD" ]; then
  echo "❌ No database password supplied. Provide it via -p or define DB_PASSWORD in $ENV_FILE." >&2
  exit 3
fi

# Validate SQL file exists
if [ ! -f "$SQL_FILE" ]; then
  echo "❌ SQL file not found: $SQL_FILE" >&2
  exit 4
fi

echo "🔧 Preparing to ensure database '$DB_NAME' on $DB_HOST:$DB_PORT as user '$DB_USER'..."

# Check if database already has tables
if ! TABLE_COUNT=$(mysql -N -s -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" --password="$DB_PASSWORD" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '$DB_NAME';" 2>/dev/null); then
  TABLE_COUNT=0
fi

if [ "$TABLE_COUNT" -gt 0 ]; then
  echo "⚠️  Database '$DB_NAME' already contains $TABLE_COUNT tables."
  if [ "$FORCE" = true ]; then
    # Backup if requested
    if [ "$BACKUP" = true ]; then
      BACKUP_DIR="backups"
      TIMESTAMP=$(date +"%Y%m%d-%H%M%S")
      mkdir -p "$BACKUP_DIR"
      BACKUP_FILE="$BACKUP_DIR/${DB_NAME}-${TIMESTAMP}.sql"
      if command -v mysqldump >/dev/null 2>&1; then
        echo "🔒 Backing up existing DB to $BACKUP_FILE..."
        run_cmd mysqldump -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" --password=\"$DB_PASSWORD\" "$DB_NAME" "">\"$BACKUP_FILE\" || true
      else
        echo "⚠️ mysqldump not found; skipping backup." >&2
      fi
    fi

    echo "⚠️  Force enabled: dropping and recreating database '$DB_NAME'..."
    run_cmd mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" --password=\"$DB_PASSWORD\" -e "DROP DATABASE IF EXISTS \`$DB_NAME\`;"
    run_cmd mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" --password=\"$DB_PASSWORD\" -e "CREATE DATABASE \`$DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"
  else
    echo "❌ Skipping import to avoid overwriting existing data. Re-run with -F to force a fresh import (will DROP the database)." >&2
    echo "Run with -n (dry-run) to see what would happen without making changes." >&2
    exit 0
  fi
else
  echo "🔧 Creating database '$DB_NAME' (if missing) with proper charset and collation..."
  run_cmd mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" --password=\"$DB_PASSWORD\" -e "CREATE DATABASE IF NOT EXISTS \`$DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"
fi

if [ "$DRY_RUN" = true ]; then
  echo "✅ Dry-run mode: would import '$SQL_FILE' into database '$DB_NAME' (use -F to force a real import)."
  echo "Planned import command: mysql -h $DB_HOST -P $DB_PORT -u $DB_USER --password=**** $DB_NAME < $SQL_FILE"
  exit 0
fi

echo "✅ Importing schema from '$SQL_FILE' into '$DB_NAME'..."
run_cmd mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" --password=\"$DB_PASSWORD\" "$DB_NAME" < "$SQL_FILE"

if [ "$DRY_RUN" != true ]; then
  echo "✅ Import complete. Verifying by listing tables in '$DB_NAME':"
  run_cmd mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" --password=\"$DB_PASSWORD\" -e "SHOW TABLES IN \`$DB_NAME\`;"
fi

echo "🎉 Done."
exit 0
