package dbx

import (
	"context"
)

// DB is the primary database interface that abstracts both PostgreSQL and SQLite.
// All repositories should depend on this interface, not concrete implementations.
type DB interface {
	Query(ctx context.Context, sql string, args ...any) (Rows, error)
	QueryRow(ctx context.Context, sql string, args ...any) Row
	Exec(ctx context.Context, sql string, args ...any) (Result, error)
	Begin(ctx context.Context) (Tx, error)
	Ping(ctx context.Context) error
	Close()
}

// Rows represents a result set from a query returning multiple rows.
type Rows interface {
	Next() bool
	Scan(dest ...any) error
	Close()
	Err() error
	Columns() ([]string, error)
}

// Row represents a single row result from QueryRow.
type Row interface {
	Scan(dest ...any) error
}

// Result represents the result of an Exec operation.
type Result interface {
	RowsAffected() int64
}

// Tx represents a database transaction.
type Tx interface {
	Query(ctx context.Context, sql string, args ...any) (Rows, error)
	QueryRow(ctx context.Context, sql string, args ...any) Row
	Exec(ctx context.Context, sql string, args ...any) (Result, error)
	Commit(ctx context.Context) error
	Rollback(ctx context.Context) error
}

// ErrNoRows is returned when a query expects a row but finds none.
// Both PostgreSQL and SQLite adapters convert their native "no rows" errors to this.
var ErrNoRows = &noRowsError{}

type noRowsError struct{}

func (e *noRowsError) Error() string {
	return "no rows in result set"
}

// IsNoRows checks if an error is the ErrNoRows error.
func IsNoRows(err error) bool {
	if err == nil {
		return false
	}
	if err == ErrNoRows {
		return true
	}
	if _, ok := err.(*noRowsError); ok {
		return true
	}
	return err.Error() == "no rows in result set"
}
