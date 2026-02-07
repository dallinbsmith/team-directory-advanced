# Database Migrations

This document describes how to work with database migrations in this project.

## Overview

The application uses **PostgreSQL** as its database backend.

## Directory Structure

```
backend/internal/database/
├── migrations/              # PostgreSQL migrations
│   ├── 000001_initial_schema.up.sql
│   ├── 000001_initial_schema.down.sql
│   ├── 000002_departments_table.up.sql
│   └── 000002_departments_table.down.sql
└── database.go              # Migration runner
```

## Creating New Migrations

### Step 1: Create Migration Files

```bash
# Install golang-migrate if not already installed
go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest

# Create new migration
migrate create -ext sql -dir backend/internal/database/migrations -seq <migration_name>
```

This creates two files:
- `NNNNNN_<migration_name>.up.sql`
- `NNNNNN_<migration_name>.down.sql`

### Step 2: Write Migration SQL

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

## Running Migrations

Migrations run automatically on application startup via `database.RunMigrations()`.

```bash
# Or manually with migrate CLI
migrate -path backend/internal/database/migrations \
        -database "postgres://user:pass@localhost:5432/dbname?sslmode=disable" \
        up
```

## Troubleshooting

### Migration Failed

1. Check error message for specific issue
2. Fix the SQL syntax
3. If database is corrupted, you may need to recreate:
   ```bash
   # Drop and recreate database
   dropdb manager_dashboard
   createdb manager_dashboard
   ```

## Best Practices

1. **Keep migrations small** - One logical change per migration
2. **Never edit existing migrations** - Create new migrations for changes
3. **Use IF NOT EXISTS** - Makes migrations idempotent
4. **Test locally** - Run migrations against a local PostgreSQL before pushing
5. **Write down migrations** - Always include `.down.sql` for reversibility
