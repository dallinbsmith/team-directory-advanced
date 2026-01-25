# Database Migrations

This document describes how to work with database migrations in this project.

## Overview

The application supports two database backends:
- **PostgreSQL** - Production and Docker development
- **SQLite** - Local development without Docker

Each backend has its own migration files that must be kept in sync.

## Directory Structure

```
backend/internal/database/
├── migrations/              # PostgreSQL migrations
│   ├── 000001_initial_schema.up.sql
│   ├── 000001_initial_schema.down.sql
│   ├── 000002_departments_table.up.sql
│   └── 000002_departments_table.down.sql
├── migrations_sqlite/       # SQLite migrations
│   ├── 000001_initial_schema.up.sql
│   └── 000001_initial_schema.down.sql
└── database.go              # Migration runner
```

## Creating New Migrations

### Step 1: Create PostgreSQL Migration

```bash
# Install golang-migrate if not already installed
go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest

# Create new migration
migrate create -ext sql -dir backend/internal/database/migrations -seq <migration_name>
```

This creates two files:
- `NNNNNN_<migration_name>.up.sql`
- `NNNNNN_<migration_name>.down.sql`

### Step 2: Write PostgreSQL SQL

Edit the `.up.sql` file with your schema changes:

```sql
-- Example: Adding a new table
CREATE TABLE IF NOT EXISTS example_table (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_example_table_name ON example_table(name);
```

Edit the `.down.sql` file to reverse the changes:

```sql
DROP INDEX IF EXISTS idx_example_table_name;
DROP TABLE IF EXISTS example_table;
```

### Step 3: Create SQLite Migration

Create the corresponding SQLite migration file:

```bash
# Create SQLite migration with same number
touch backend/internal/database/migrations_sqlite/NNNNNN_<migration_name>.up.sql
touch backend/internal/database/migrations_sqlite/NNNNNN_<migration_name>.down.sql
```

### Step 4: Convert SQL for SQLite

Convert the PostgreSQL SQL to SQLite-compatible syntax:

```sql
-- SQLite version
CREATE TABLE IF NOT EXISTS example_table (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_example_table_name ON example_table(name);
```

### Step 5: Verify Parity

Run the parity check script:

```bash
./scripts/check-migration-parity.sh
```

This will report any tables or columns missing between the two migration sets.

## Type Conversion Guide

| PostgreSQL | SQLite | Notes |
|------------|--------|-------|
| `BIGSERIAL` / `SERIAL` | `INTEGER PRIMARY KEY AUTOINCREMENT` | |
| `BIGINT` / `INT` | `INTEGER` | |
| `VARCHAR(n)` | `TEXT` | SQLite doesn't enforce length |
| `TEXT` | `TEXT` | |
| `BOOLEAN` | `INTEGER` | 0 = false, 1 = true |
| `TIMESTAMP WITH TIME ZONE` | `TEXT` | Store as ISO8601 string |
| `DATE` | `TEXT` | Store as YYYY-MM-DD |
| `NOW()` | `datetime('now')` | |
| `ARRAY[]` / `INT[]` | `TEXT` | Store as JSON or comma-separated |
| `JSONB` | `TEXT` | Store as JSON string |

## Function Conversion Guide

| PostgreSQL | SQLite |
|------------|--------|
| `NOW()` | `datetime('now')` |
| `CURRENT_TIMESTAMP` | `CURRENT_TIMESTAMP` (works in both) |
| `COALESCE(a, b)` | `COALESCE(a, b)` (works in both) |
| `ANY($1::bigint[])` | Manual `IN (...)` expansion |
| `$1, $2, $3` | `$1, $2, $3` (converted at runtime to `?, ?, ?`) |

## Index Differences

PostgreSQL supports partial indexes; SQLite does not:

```sql
-- PostgreSQL
CREATE INDEX idx_active_users ON users(email) WHERE is_active = true;

-- SQLite (skip partial index or create full index)
CREATE INDEX idx_active_users ON users(email);
```

## Running Migrations

### PostgreSQL (Production/Docker)

Migrations run automatically on application startup via `database.RunMigrations()`.

```bash
# Or manually with migrate CLI
migrate -path backend/internal/database/migrations \
        -database "postgres://user:pass@localhost:5432/dbname?sslmode=disable" \
        up
```

### SQLite (Local Dev)

SQLite migrations run automatically when `LOCAL_DEV=true`:

```go
database.RunSQLiteMigrations(db)
```

## Testing Migrations

### Unit Tests

The `dbx/sqlite_test.go` file contains tests for SQL translation:

```bash
cd backend && go test ./internal/database/dbx/...
```

### Integration Tests

Run integration tests against a real database:

```bash
# With SQLite (no setup needed)
cd backend && go test -tags=integration ./...

# With PostgreSQL
TEST_DATABASE_URL=postgres://... go test -tags=integration ./...
```

## SQLite-Only Tables

Some tables exist only in SQLite for local development:

- `mock_jira_issues` - Mock Jira data for local testing

These are expected to be missing from PostgreSQL and the parity check accounts for them.

## Troubleshooting

### Migration Failed

1. Check error message for specific issue
2. Fix the SQL syntax
3. If database is corrupted, delete and recreate:
   ```bash
   # Local SQLite
   rm local.db
   go run ./cmd/seed-local
   ```

### Parity Check Fails

1. Review the missing tables/columns
2. Add missing definitions to the SQLite migration
3. Ensure type conversions are correct
4. Re-run the parity check

### Parameter Placeholder Errors

PostgreSQL uses `$1, $2` while SQLite uses `?`. The `dbx.SQLiteDB` adapter handles this conversion automatically. If you see errors like "near '$1': syntax error", ensure you're using the `dbx` layer rather than raw `database/sql`.

## Best Practices

1. **Always create both migrations** - Every PostgreSQL migration needs a SQLite equivalent
2. **Run parity check** - Before committing, verify migrations are in sync
3. **Test locally** - Run migrations against SQLite before pushing
4. **Keep migrations small** - One logical change per migration
5. **Never edit existing migrations** - Create new migrations for changes
6. **Use IF NOT EXISTS** - Makes migrations idempotent
