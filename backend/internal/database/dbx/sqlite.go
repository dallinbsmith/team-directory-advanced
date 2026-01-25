package dbx

import (
	"context"
	"database/sql"
	"fmt"
	"os"
	"path/filepath"
	"reflect"
	"regexp"
	"strings"
	"time"

	_ "modernc.org/sqlite"
)

// SQLiteDB wraps sql.DB to implement the DB interface with PostgreSQL SQL compatibility.
type SQLiteDB struct {
	db *sql.DB
}

// NewSQLiteDB creates a new SQLite database wrapper.
func NewSQLiteDB(dbPath string) (*SQLiteDB, error) {
	dir := filepath.Dir(dbPath)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return nil, fmt.Errorf("failed to create database directory: %w", err)
	}

	dsn := dbPath + "?_pragma=foreign_keys(1)&_pragma=journal_mode(WAL)"
	db, err := sql.Open("sqlite", dsn)
	if err != nil {
		return nil, fmt.Errorf("failed to open SQLite database: %w", err)
	}

	db.SetMaxOpenConns(1)
	db.SetMaxIdleConns(1)
	db.SetConnMaxLifetime(time.Hour)

	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("failed to ping SQLite database: %w", err)
	}

	return &SQLiteDB{db: db}, nil
}

// DB returns the underlying sql.DB for migrations.
func (s *SQLiteDB) DB() *sql.DB {
	return s.db
}

func (s *SQLiteDB) Query(ctx context.Context, sqlStr string, args ...any) (Rows, error) {
	convertedSQL, expandedArgs := convertSQL(sqlStr, args)
	convertedArgs := convertArgs(expandedArgs)
	rows, err := s.db.QueryContext(ctx, convertedSQL, convertedArgs...)
	if err != nil {
		return nil, err
	}
	return &sqliteRows{rows: rows}, nil
}

func (s *SQLiteDB) QueryRow(ctx context.Context, sqlStr string, args ...any) Row {
	convertedSQL, expandedArgs := convertSQL(sqlStr, args)
	convertedArgs := convertArgs(expandedArgs)
	row := s.db.QueryRowContext(ctx, convertedSQL, convertedArgs...)
	return &sqliteRow{row: row}
}

func (s *SQLiteDB) Exec(ctx context.Context, sqlStr string, args ...any) (Result, error) {
	convertedSQL, expandedArgs := convertSQL(sqlStr, args)
	convertedArgs := convertArgs(expandedArgs)
	result, err := s.db.ExecContext(ctx, convertedSQL, convertedArgs...)
	if err != nil {
		return nil, err
	}
	affected, _ := result.RowsAffected()
	return &sqliteResult{affected: affected}, nil
}

func (s *SQLiteDB) Begin(ctx context.Context) (Tx, error) {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	return &sqliteTx{tx: tx}, nil
}

func (s *SQLiteDB) Ping(ctx context.Context) error {
	return s.db.PingContext(ctx)
}

func (s *SQLiteDB) Close() {
	s.db.Close()
}

// sqliteRows wraps sql.Rows with type conversion support.
type sqliteRows struct {
	rows *sql.Rows
}

func (r *sqliteRows) Next() bool {
	return r.rows.Next()
}

func (r *sqliteRows) Scan(dest ...any) error {
	wrappedDest := make([]any, len(dest))
	for i, d := range dest {
		wrappedDest[i] = &sqliteScanner{dest: d}
	}
	return r.rows.Scan(wrappedDest...)
}

func (r *sqliteRows) Close() {
	r.rows.Close()
}

func (r *sqliteRows) Err() error {
	return r.rows.Err()
}

func (r *sqliteRows) Columns() ([]string, error) {
	return r.rows.Columns()
}

// sqliteRow wraps sql.Row with type conversion support.
type sqliteRow struct {
	row *sql.Row
}

func (r *sqliteRow) Scan(dest ...any) error {
	wrappedDest := make([]any, len(dest))
	for i, d := range dest {
		wrappedDest[i] = &sqliteScanner{dest: d}
	}
	err := r.row.Scan(wrappedDest...)
	if err == sql.ErrNoRows {
		return ErrNoRows
	}
	return err
}

// sqliteResult wraps the result of an Exec operation.
type sqliteResult struct {
	affected int64
}

func (r *sqliteResult) RowsAffected() int64 {
	return r.affected
}

// sqliteTx wraps sql.Tx to implement the Tx interface.
type sqliteTx struct {
	tx *sql.Tx
}

func (t *sqliteTx) Query(ctx context.Context, sqlStr string, args ...any) (Rows, error) {
	convertedSQL, expandedArgs := convertSQL(sqlStr, args)
	convertedArgs := convertArgs(expandedArgs)
	rows, err := t.tx.QueryContext(ctx, convertedSQL, convertedArgs...)
	if err != nil {
		return nil, err
	}
	return &sqliteRows{rows: rows}, nil
}

func (t *sqliteTx) QueryRow(ctx context.Context, sqlStr string, args ...any) Row {
	convertedSQL, expandedArgs := convertSQL(sqlStr, args)
	convertedArgs := convertArgs(expandedArgs)
	row := t.tx.QueryRowContext(ctx, convertedSQL, convertedArgs...)
	return &sqliteRow{row: row}
}

func (t *sqliteTx) Exec(ctx context.Context, sqlStr string, args ...any) (Result, error) {
	convertedSQL, expandedArgs := convertSQL(sqlStr, args)
	convertedArgs := convertArgs(expandedArgs)
	result, err := t.tx.ExecContext(ctx, convertedSQL, convertedArgs...)
	if err != nil {
		return nil, err
	}
	affected, _ := result.RowsAffected()
	return &sqliteResult{affected: affected}, nil
}

func (t *sqliteTx) Commit(ctx context.Context) error {
	return t.tx.Commit()
}

func (t *sqliteTx) Rollback(ctx context.Context) error {
	return t.tx.Rollback()
}

// sqliteScanner handles type conversions from SQLite to Go types.
type sqliteScanner struct {
	dest any
}

func (s *sqliteScanner) Scan(src any) error {
	if src == nil {
		return setNil(s.dest)
	}

	switch d := s.dest.(type) {
	case *time.Time:
		return scanTime(src, d)
	case **time.Time:
		t := new(time.Time)
		if err := scanTime(src, t); err != nil {
			return err
		}
		*d = t
		return nil
	case *bool:
		return scanBool(src, d)
	case *int64:
		return scanInt64(src, d)
	case **int64:
		i := new(int64)
		if err := scanInt64(src, i); err != nil {
			return err
		}
		*d = i
		return nil
	case *[]int64:
		return scanInt64Slice(src, d)
	case *string:
		return scanString(src, d)
	case **string:
		str := new(string)
		if err := scanString(src, str); err != nil {
			return err
		}
		*d = str
		return nil
	case *[]string:
		return scanStringSlice(src, d)
	default:
		return scanDefault(src, s.dest)
	}
}

func setNil(dest any) error {
	switch d := dest.(type) {
	case **time.Time:
		*d = nil
	case **int64:
		*d = nil
	case **string:
		*d = nil
	case *[]int64:
		*d = nil
	case *[]string:
		*d = nil
	}
	return nil
}

func scanTime(src any, dest *time.Time) error {
	switch v := src.(type) {
	case time.Time:
		*dest = v
	case string:
		formats := []string{
			time.RFC3339,
			time.RFC3339Nano,
			"2006-01-02T15:04:05Z07:00",
			"2006-01-02 15:04:05",
			"2006-01-02",
		}
		for _, f := range formats {
			if t, err := time.Parse(f, v); err == nil {
				*dest = t
				return nil
			}
		}
		return fmt.Errorf("cannot parse time: %s", v)
	default:
		return fmt.Errorf("cannot convert %T to time.Time", src)
	}
	return nil
}

func scanBool(src any, dest *bool) error {
	switch v := src.(type) {
	case bool:
		*dest = v
	case int64:
		*dest = v != 0
	case int:
		*dest = v != 0
	case string:
		*dest = v == "1" || strings.ToLower(v) == "true"
	default:
		return fmt.Errorf("cannot convert %T to bool", src)
	}
	return nil
}

func scanInt64(src any, dest *int64) error {
	switch v := src.(type) {
	case int64:
		*dest = v
	case int:
		*dest = int64(v)
	case float64:
		*dest = int64(v)
	case string:
		var i int64
		_, err := fmt.Sscanf(v, "%d", &i)
		if err != nil {
			return err
		}
		*dest = i
	default:
		return fmt.Errorf("cannot convert %T to int64", src)
	}
	return nil
}

func scanInt64Slice(src any, dest *[]int64) error {
	switch v := src.(type) {
	case string:
		if v == "" || v == "{}" {
			*dest = nil
			return nil
		}
		v = strings.Trim(v, "{}")
		if v == "" {
			*dest = nil
			return nil
		}
		parts := strings.Split(v, ",")
		result := make([]int64, 0, len(parts))
		for _, p := range parts {
			var i int64
			if _, err := fmt.Sscanf(strings.TrimSpace(p), "%d", &i); err == nil {
				result = append(result, i)
			}
		}
		*dest = result
	case nil:
		*dest = nil
	default:
		return fmt.Errorf("cannot convert %T to []int64", src)
	}
	return nil
}

func scanString(src any, dest *string) error {
	switch v := src.(type) {
	case string:
		*dest = v
	case []byte:
		*dest = string(v)
	default:
		*dest = fmt.Sprintf("%v", src)
	}
	return nil
}

func scanStringSlice(src any, dest *[]string) error {
	switch v := src.(type) {
	case string:
		if v == "" || v == "{}" {
			*dest = nil
			return nil
		}
		v = strings.Trim(v, "{}")
		if v == "" {
			*dest = nil
			return nil
		}
		*dest = strings.Split(v, ",")
	case nil:
		*dest = nil
	default:
		return fmt.Errorf("cannot convert %T to []string", src)
	}
	return nil
}

func scanDefault(src, dest any) error {
	switch d := dest.(type) {
	case *any:
		*d = src
		return nil
	case sql.Scanner:
		return d.Scan(src)
	}

	switch s := src.(type) {
	case int64:
		switch d := dest.(type) {
		case *int:
			*d = int(s)
			return nil
		case *int32:
			*d = int32(s)
			return nil
		}
	case string:
		switch d := dest.(type) {
		case *string:
			*d = s
			return nil
		}
	}

	// Use reflection to handle custom string-based types (e.g., type Role string)
	destVal := reflect.ValueOf(dest)
	if destVal.Kind() == reflect.Ptr && destVal.Elem().Kind() == reflect.String {
		switch s := src.(type) {
		case string:
			destVal.Elem().SetString(s)
			return nil
		case []byte:
			destVal.Elem().SetString(string(s))
			return nil
		}
	}

	// Handle custom int-based types
	if destVal.Kind() == reflect.Ptr && destVal.Elem().Kind() == reflect.Int {
		switch s := src.(type) {
		case int64:
			destVal.Elem().SetInt(s)
			return nil
		case int:
			destVal.Elem().SetInt(int64(s))
			return nil
		}
	}

	return fmt.Errorf("unsupported scan: %T -> %T", src, dest)
}

// convertSQL converts PostgreSQL SQL to SQLite SQL.
// It handles: $1 -> ?, = ANY($1) -> IN (?, ?, ...), NOW() -> datetime('now'), ILIKE -> LIKE
func convertSQL(sqlStr string, args []any) (string, []any) {
	var result strings.Builder
	var expandedArgs []any

	anyRe := regexp.MustCompile(`=\s*ANY\s*\(\s*\$(\d+)\s*\)`)
	anyMatches := anyRe.FindAllStringSubmatchIndex(sqlStr, -1)
	anyParamPositions := make(map[int]bool)

	for _, loc := range anyMatches {
		anyParamPositions[loc[0]] = true
	}

	i := 0
	for i < len(sqlStr) {
		if anyParamPositions[i] {
			for _, loc := range anyMatches {
				if loc[0] == i {
					numStr := sqlStr[loc[2]:loc[3]]
					var n int
					fmt.Sscanf(numStr, "%d", &n)
					idx := n - 1

					if idx >= 0 && idx < len(args) {
						switch v := args[idx].(type) {
						case []int64:
							if len(v) == 0 {
								result.WriteString("IN (NULL)")
							} else {
								result.WriteString("IN (")
								for j, val := range v {
									if j > 0 {
										result.WriteString(", ")
									}
									result.WriteString("?")
									expandedArgs = append(expandedArgs, val)
								}
								result.WriteString(")")
							}
						case []string:
							if len(v) == 0 {
								result.WriteString("IN (NULL)")
							} else {
								result.WriteString("IN (")
								for j, val := range v {
									if j > 0 {
										result.WriteString(", ")
									}
									result.WriteString("?")
									expandedArgs = append(expandedArgs, val)
								}
								result.WriteString(")")
							}
						default:
							result.WriteString("IN (?)")
							expandedArgs = append(expandedArgs, args[idx])
						}
					} else {
						result.WriteString("IN (?)")
					}
					i = loc[1]
					break
				}
			}
			continue
		}

		if sqlStr[i] == '$' && i+1 < len(sqlStr) {
			j := i + 1
			for j < len(sqlStr) && sqlStr[j] >= '0' && sqlStr[j] <= '9' {
				j++
			}
			if j > i+1 {
				numStr := sqlStr[i+1 : j]
				var n int
				fmt.Sscanf(numStr, "%d", &n)
				idx := n - 1

				result.WriteString("?")
				if idx >= 0 && idx < len(args) {
					expandedArgs = append(expandedArgs, args[idx])
				}
				i = j
				continue
			}
		}

		result.WriteByte(sqlStr[i])
		i++
	}

	finalSQL := result.String()
	finalSQL = strings.ReplaceAll(finalSQL, "NOW()", "datetime('now')")
	finalSQL = strings.ReplaceAll(finalSQL, "now()", "datetime('now')")
	finalSQL = strings.ReplaceAll(finalSQL, " ILIKE ", " LIKE ")
	finalSQL = strings.ReplaceAll(finalSQL, " ilike ", " LIKE ")

	return finalSQL, expandedArgs
}

// convertArgs handles type conversions for SQLite.
func convertArgs(args []any) []any {
	result := make([]any, len(args))
	for i, arg := range args {
		switch v := arg.(type) {
		case time.Time:
			result[i] = v.Format(time.RFC3339)
		case *time.Time:
			if v != nil {
				result[i] = v.Format(time.RFC3339)
			} else {
				result[i] = nil
			}
		case []int64:
			if v == nil {
				result[i] = nil
			} else {
				parts := make([]string, len(v))
				for j, n := range v {
					parts[j] = fmt.Sprintf("%d", n)
				}
				result[i] = "{" + strings.Join(parts, ",") + "}"
			}
		case []string:
			if v == nil {
				result[i] = nil
			} else {
				result[i] = "{" + strings.Join(v, ",") + "}"
			}
		case bool:
			if v {
				result[i] = 1
			} else {
				result[i] = 0
			}
		default:
			result[i] = arg
		}
	}
	return result
}
