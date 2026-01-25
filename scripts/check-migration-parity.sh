#!/bin/bash
# Migration Parity Check Script
# Compares PostgreSQL and SQLite migrations for table/column consistency

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
PG_MIGRATIONS="$PROJECT_ROOT/backend/internal/database/migrations"
SQLITE_MIGRATIONS="$PROJECT_ROOT/backend/internal/database/migrations_sqlite"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "Migration Parity Check"
echo "======================"
echo ""

# Extract table names from SQL files
extract_tables() {
    local dir="$1"
    grep -h "CREATE TABLE" "$dir"/*.up.sql 2>/dev/null | \
        sed -E 's/.*CREATE TABLE( IF NOT EXISTS)? ([a-z_]+).*/\2/' | \
        sort -u
}

# Extract column definitions for a table
extract_columns() {
    local dir="$1"
    local table="$2"

    # This is a simplified extraction - looks for column definitions
    awk -v table="$table" '
        BEGIN { in_table = 0 }
        /CREATE TABLE.*'$table'/ { in_table = 1; next }
        in_table && /^\);/ { in_table = 0 }
        in_table && /^[[:space:]]+[a-z_]+ / {
            match($0, /^[[:space:]]+([a-z_]+)/, arr)
            if (arr[1] != "" && arr[1] !~ /^(PRIMARY|UNIQUE|FOREIGN|INDEX|REFERENCES|CHECK|CONSTRAINT)$/) {
                print arr[1]
            }
        }
    ' "$dir"/*.up.sql 2>/dev/null | sort -u
}

echo "Extracting tables from PostgreSQL migrations..."
PG_TABLES=$(extract_tables "$PG_MIGRATIONS")
echo "Found: $(echo "$PG_TABLES" | wc -l | tr -d ' ') tables"

echo ""
echo "Extracting tables from SQLite migrations..."
SQLITE_TABLES=$(extract_tables "$SQLITE_MIGRATIONS")
echo "Found: $(echo "$SQLITE_TABLES" | wc -l | tr -d ' ') tables"

echo ""
echo "Table Comparison"
echo "----------------"

# Compare tables
MISSING_IN_SQLITE=""
MISSING_IN_PG=""
EXTRA_IN_SQLITE=""

for table in $PG_TABLES; do
    if ! echo "$SQLITE_TABLES" | grep -q "^$table$"; then
        MISSING_IN_SQLITE="$MISSING_IN_SQLITE $table"
    fi
done

for table in $SQLITE_TABLES; do
    if ! echo "$PG_TABLES" | grep -q "^$table$"; then
        # Check if it's an expected SQLite-only table
        if [[ "$table" == "mock_jira_issues" ]]; then
            echo -e "${YELLOW}[INFO]${NC} $table - SQLite-only table (expected for local dev)"
        else
            EXTRA_IN_SQLITE="$EXTRA_IN_SQLITE $table"
        fi
    fi
done

if [ -n "$MISSING_IN_SQLITE" ]; then
    echo -e "${RED}[ERROR]${NC} Tables missing in SQLite:"
    for table in $MISSING_IN_SQLITE; do
        echo "  - $table"
    done
fi

if [ -n "$EXTRA_IN_SQLITE" ]; then
    echo -e "${YELLOW}[WARN]${NC} Extra tables in SQLite (not in PostgreSQL):"
    for table in $EXTRA_IN_SQLITE; do
        echo "  - $table"
    done
fi

# Compare columns for matching tables
echo ""
echo "Column Comparison"
echo "-----------------"

COLUMN_MISMATCHES=0

for table in $PG_TABLES; do
    if echo "$SQLITE_TABLES" | grep -q "^$table$"; then
        PG_COLS=$(extract_columns "$PG_MIGRATIONS" "$table")
        SQLITE_COLS=$(extract_columns "$SQLITE_MIGRATIONS" "$table")

        MISSING_COLS=""
        for col in $PG_COLS; do
            if ! echo "$SQLITE_COLS" | grep -q "^$col$"; then
                MISSING_COLS="$MISSING_COLS $col"
            fi
        done

        if [ -n "$MISSING_COLS" ]; then
            echo -e "${RED}[ERROR]${NC} $table - Missing columns in SQLite:$MISSING_COLS"
            COLUMN_MISMATCHES=$((COLUMN_MISMATCHES + 1))
        fi
    fi
done

# Summary
echo ""
echo "Summary"
echo "-------"

ERRORS=0
if [ -n "$MISSING_IN_SQLITE" ]; then
    echo -e "${RED}[FAIL]${NC} Tables missing in SQLite:$MISSING_IN_SQLITE"
    ERRORS=$((ERRORS + 1))
fi

if [ $COLUMN_MISMATCHES -gt 0 ]; then
    echo -e "${RED}[FAIL]${NC} $COLUMN_MISMATCHES tables have column mismatches"
    ERRORS=$((ERRORS + 1))
fi

if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}[PASS]${NC} All migrations are in sync (with expected exceptions)"
    exit 0
else
    echo ""
    echo -e "${RED}Migration parity check failed!${NC}"
    echo "Please ensure SQLite migrations match PostgreSQL migrations."
    echo ""
    echo "To fix:"
    echo "1. Review the missing tables/columns above"
    echo "2. Update migrations_sqlite/*.up.sql to include missing definitions"
    echo "3. Ensure type conversions are correct (BIGSERIAL -> INTEGER, TIMESTAMP -> TEXT, etc.)"
    exit 1
fi
