# Database setup & CI validation (local + CI)

This document explains how to run the local DB setup script and how CI validates schema imports.

## Local script: `scripts/setup-local-db.sh`

Purpose: create a local MySQL database, import the canonical `Database.sql`, and provide safe defaults.

Key flags:
- `-p <password>` : supply MySQL password (or set `DB_PASSWORD` in `lexcora-backend/.env`). The script is non-interactive and will fail if no password is provided.
- `-d <dbname>` : target database name (default: `lexcora-dev`)
- `-f <sql-file>`: SQL file to import (default: `lexcora-backend/src/config/Database.sql`)
- `-n` : dry-run — show planned actions without executing them
- `-F` : force — DROP the target DB and recreate it before import
- `-B` : backup — when used with `-F`, create a `backups/` directory and store a `mysqldump` of the target DB before dropping it
- `-v` : verbose

Example (safe):
- Dry-run using `.env` credentials:
  ```bash
  ./scripts/setup-local-db.sh -n -v
  ```

Example (force with backup):
  ```bash
  ./scripts/setup-local-db.sh -F -B -p "yourpassword" -d lexcora-dev
  ```

Notes:
- The backup requires `mysqldump` on your PATH. If not found, the script will warn and proceed without creating a backup.
- On Windows prefer running under Git Bash or WSL. A PowerShell wrapper can be added on request.

## CI workflow: `.github/workflows/validate-db-import.yml`

- The workflow spins up MySQL services for multiple versions (`8.0` and `5.7`) to validate compatibility.
- Add a repository secret `MYSQL_ROOT_PASSWORD` (used by the workflow) before enabling it.
- On failure the job attempts to create a DB dump and uploads it as an artifact named `db-dumps` for debugging.

## Best practices implemented
- Non-interactive scripts for automation and CI compatibility
- Dry-run mode to preview destructive actions
- Optional backups before destructive operations
- CI artifacts on failure to aid debugging

If you'd like, I can also add:
- a PowerShell wrapper for native Windows usage
- automatic retention / rotation for `backups/` files in the repo (or store backups outside the repo)
- an integration test that runs some basic queries after import
