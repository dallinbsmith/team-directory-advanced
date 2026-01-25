// Package testing provides test utilities for integration tests.
// Use build tag 'integration' to run integration tests:
//
//	go test -tags=integration ./...
package testing

import (
	"context"
	"fmt"
	"os"
	"testing"
	"time"

	"github.com/smith-dallin/manager-dashboard/internal/database"
	"github.com/smith-dallin/manager-dashboard/internal/database/dbx"
)

// TestDB wraps a database connection for testing
type TestDB struct {
	DB       dbx.DB
	Cleanup  func()
	IsSQLite bool
}

// SetupTestDB creates a test database connection.
// It uses DATABASE_URL environment variable if set, otherwise falls back to SQLite.
//
// Usage in tests:
//
//	func TestSomething(t *testing.T) {
//	    testDB := testing.SetupTestDB(t)
//	    defer testDB.Cleanup()
//	    // use testDB.DB for queries
//	}
func SetupTestDB(t *testing.T) *TestDB {
	t.Helper()

	dbURL := os.Getenv("TEST_DATABASE_URL")
	if dbURL == "" {
		dbURL = os.Getenv("DATABASE_URL")
	}

	if dbURL != "" {
		return setupPostgresTestDB(t, dbURL)
	}

	return setupSQLiteTestDB(t)
}

// setupPostgresTestDB connects to a PostgreSQL database for testing
func setupPostgresTestDB(t *testing.T, dbURL string) *TestDB {
	t.Helper()

	cfg := &dbx.PoolConfig{
		MaxConns:        5,
		MinConns:        1,
		MaxConnLifetime: time.Minute * 5,
		MaxConnIdleTime: time.Minute,
	}

	db, err := dbx.NewPostgresDB(context.Background(), dbURL, cfg, nil)
	if err != nil {
		t.Fatalf("Failed to connect to test database: %v", err)
	}

	// Run migrations
	if err := database.RunMigrations(dbURL); err != nil {
		db.Close()
		t.Fatalf("Failed to run migrations: %v", err)
	}

	return &TestDB{
		DB:       db,
		IsSQLite: false,
		Cleanup: func() {
			// Clean up test data but don't drop tables
			cleanupTestData(context.Background(), db)
			db.Close()
		},
	}
}

// setupSQLiteTestDB creates an in-memory SQLite database for testing
func setupSQLiteTestDB(t *testing.T) *TestDB {
	t.Helper()

	// Use unique file for each test to avoid conflicts
	dbPath := fmt.Sprintf("/tmp/test_%d_%s.db", time.Now().UnixNano(), t.Name())

	db, err := dbx.NewSQLiteDB(dbPath)
	if err != nil {
		t.Fatalf("Failed to create SQLite test database: %v", err)
	}

	// Run SQLite migrations
	if err := database.RunSQLiteMigrations(db.DB()); err != nil {
		db.Close()
		os.Remove(dbPath)
		t.Fatalf("Failed to run SQLite migrations: %v", err)
	}

	return &TestDB{
		DB:       db,
		IsSQLite: true,
		Cleanup: func() {
			db.Close()
			os.Remove(dbPath)
		},
	}
}

// cleanupTestData removes all test data from tables (for PostgreSQL)
func cleanupTestData(ctx context.Context, db dbx.DB) {
	tables := []string{
		"meeting_attendees",
		"meetings",
		"tasks",
		"time_off_requests",
		"invitations",
		"user_squads",
		"users",
		"squads",
		"departments",
		"org_jira_settings",
		"mock_jira_issues",
	}

	for _, table := range tables {
		db.Exec(ctx, "DELETE FROM "+table)
	}
}

// SeedTestUser creates a test user and returns its ID
func SeedTestUser(ctx context.Context, db dbx.DB, email, firstName, lastName, role string) (int64, error) {
	query := `
		INSERT INTO users (auth0_id, email, first_name, last_name, role, title, department, is_active, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, 'Test Title', 'Engineering', true, datetime('now'), datetime('now'))
		RETURNING id
	`
	// For PostgreSQL, use NOW() instead of datetime('now')
	if !isSQLite(db) {
		query = `
			INSERT INTO users (auth0_id, email, first_name, last_name, role, title, department, is_active, created_at, updated_at)
			VALUES ($1, $2, $3, $4, $5, 'Test Title', 'Engineering', true, NOW(), NOW())
			RETURNING id
		`
	}

	var id int64
	err := db.QueryRow(ctx, query, "auth0|"+email, email, firstName, lastName, role).Scan(&id)
	return id, err
}

// SeedTestDepartment creates a test department
func SeedTestDepartment(ctx context.Context, db dbx.DB, name string) error {
	query := `INSERT INTO departments (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`
	_, err := db.Exec(ctx, query, name)
	return err
}

// SeedTestSquad creates a test squad and returns its ID
func SeedTestSquad(ctx context.Context, db dbx.DB, name string) (int64, error) {
	query := `INSERT INTO squads (name) VALUES ($1) RETURNING id`
	var id int64
	err := db.QueryRow(ctx, query, name).Scan(&id)
	return id, err
}

// isSQLite checks if the database is SQLite (simple heuristic)
func isSQLite(db dbx.DB) bool {
	// Try a SQLite-specific query
	_, err := db.Exec(context.Background(), "SELECT sqlite_version()")
	return err == nil
}

// AssertNoError fails the test if err is not nil
func AssertNoError(t *testing.T, err error, msg string) {
	t.Helper()
	if err != nil {
		t.Fatalf("%s: %v", msg, err)
	}
}

// AssertEqual fails the test if got != want
func AssertEqual[T comparable](t *testing.T, got, want T, msg string) {
	t.Helper()
	if got != want {
		t.Errorf("%s: got %v, want %v", msg, got, want)
	}
}

// AssertNotNil fails the test if v is nil
func AssertNotNil(t *testing.T, v interface{}, msg string) {
	t.Helper()
	if v == nil {
		t.Fatalf("%s: expected non-nil value", msg)
	}
}
