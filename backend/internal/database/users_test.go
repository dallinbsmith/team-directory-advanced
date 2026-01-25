package database

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/smith-dallin/manager-dashboard/internal/database/dbx"
	"github.com/smith-dallin/manager-dashboard/internal/models"
)

// mockRow implements dbx.Row for testing
type mockRow struct {
	values []interface{}
	err    error
}

func (m *mockRow) Scan(dest ...interface{}) error {
	if m.err != nil {
		return m.err
	}
	for i, d := range dest {
		if i >= len(m.values) {
			break
		}
		switch v := d.(type) {
		case *int64:
			if val, ok := m.values[i].(int64); ok {
				*v = val
			}
		case *string:
			if val, ok := m.values[i].(string); ok {
				*v = val
			}
		case **string:
			if val, ok := m.values[i].(*string); ok {
				*v = val
			} else if val, ok := m.values[i].(string); ok {
				*v = &val
			}
		case *models.Role:
			if val, ok := m.values[i].(string); ok {
				*v = models.Role(val)
			}
		case *bool:
			if val, ok := m.values[i].(bool); ok {
				*v = val
			}
		case *time.Time:
			if val, ok := m.values[i].(time.Time); ok {
				*v = val
			}
		case **time.Time:
			if val, ok := m.values[i].(*time.Time); ok {
				*v = val
			}
		case **int64:
			if val, ok := m.values[i].(*int64); ok {
				*v = val
			}
		}
	}
	return nil
}

// mockRows implements dbx.Rows for testing
type mockRows struct {
	data    [][]interface{}
	index   int
	closed  bool
	scanErr error
}

func (m *mockRows) Next() bool {
	if m.closed || m.index >= len(m.data) {
		return false
	}
	m.index++
	return true
}

func (m *mockRows) Scan(dest ...interface{}) error {
	if m.scanErr != nil {
		return m.scanErr
	}
	row := m.data[m.index-1]
	for i, d := range dest {
		if i >= len(row) {
			break
		}
		switch v := d.(type) {
		case *int64:
			if val, ok := row[i].(int64); ok {
				*v = val
			}
		case *string:
			if val, ok := row[i].(string); ok {
				*v = val
			}
		case **string:
			if val, ok := row[i].(*string); ok {
				*v = val
			}
		case *models.Role:
			if val, ok := row[i].(string); ok {
				*v = models.Role(val)
			}
		case *bool:
			if val, ok := row[i].(bool); ok {
				*v = val
			}
		case *time.Time:
			if val, ok := row[i].(time.Time); ok {
				*v = val
			}
		case **time.Time:
			if val, ok := row[i].(*time.Time); ok {
				*v = val
			}
		case **int64:
			if val, ok := row[i].(*int64); ok {
				*v = val
			}
		}
	}
	return nil
}

func (m *mockRows) Close()               { m.closed = true }
func (m *mockRows) Err() error           { return nil }
func (m *mockRows) Columns() ([]string, error) { return nil, nil }

// mockResult implements dbx.Result for testing
type mockResult struct {
	affected int64
}

func (m *mockResult) RowsAffected() int64 { return m.affected }

// mockDB implements dbx.DB for testing
type mockDB struct {
	queryRowFunc func(ctx context.Context, sql string, args ...interface{}) dbx.Row
	queryFunc    func(ctx context.Context, sql string, args ...interface{}) (dbx.Rows, error)
	execFunc     func(ctx context.Context, sql string, args ...interface{}) (dbx.Result, error)
}

func (m *mockDB) QueryRow(ctx context.Context, sql string, args ...interface{}) dbx.Row {
	if m.queryRowFunc != nil {
		return m.queryRowFunc(ctx, sql, args...)
	}
	return &mockRow{err: errors.New("not implemented")}
}

func (m *mockDB) Query(ctx context.Context, sql string, args ...interface{}) (dbx.Rows, error) {
	if m.queryFunc != nil {
		return m.queryFunc(ctx, sql, args...)
	}
	return nil, errors.New("not implemented")
}

func (m *mockDB) Exec(ctx context.Context, sql string, args ...interface{}) (dbx.Result, error) {
	if m.execFunc != nil {
		return m.execFunc(ctx, sql, args...)
	}
	return nil, errors.New("not implemented")
}

func (m *mockDB) Begin(ctx context.Context) (dbx.Tx, error) {
	return nil, errors.New("not implemented")
}

func (m *mockDB) Ping(ctx context.Context) error { return nil }
func (m *mockDB) Close()                         {}

// Helper to create test user data
func testUserRow(id int64, email, firstName, lastName string, role models.Role) []interface{} {
	now := time.Now()
	return []interface{}{
		id,                  // id
		"auth0|" + email,    // auth0_id
		email,               // email
		firstName,           // first_name
		lastName,            // last_name
		string(role),        // role
		"Engineer",          // title
		"Engineering",       // department
		(*string)(nil),      // avatar_url
		(*int64)(nil),       // supervisor_id
		(*time.Time)(nil),   // date_started
		true,                // is_active
		now,                 // created_at
		now,                 // updated_at
		(*string)(nil),      // jira_account_id
	}
}

func TestUserRepository_GetByID(t *testing.T) {
	tests := []struct {
		name    string
		id      int64
		mockRow *mockRow
		want    *models.User
		wantErr bool
	}{
		{
			name: "returns user when found",
			id:   1,
			mockRow: &mockRow{
				values: testUserRow(1, "john@example.com", "John", "Doe", models.RoleEmployee),
			},
			want: &models.User{
				ID:        1,
				Auth0ID:   "auth0|john@example.com",
				Email:     "john@example.com",
				FirstName: "John",
				LastName:  "Doe",
				Role:      models.RoleEmployee,
			},
			wantErr: false,
		},
		{
			name: "returns error when not found",
			id:   999,
			mockRow: &mockRow{
				err: dbx.ErrNoRows,
			},
			want:    nil,
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{
				queryRowFunc: func(ctx context.Context, sql string, args ...interface{}) dbx.Row {
					return tt.mockRow
				},
			}

			repo := NewUserRepository(db)
			got, err := repo.GetByID(context.Background(), tt.id)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByID() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if tt.want != nil && got != nil {
				if got.ID != tt.want.ID {
					t.Errorf("GetByID() ID = %v, want %v", got.ID, tt.want.ID)
				}
				if got.Email != tt.want.Email {
					t.Errorf("GetByID() Email = %v, want %v", got.Email, tt.want.Email)
				}
				if got.FirstName != tt.want.FirstName {
					t.Errorf("GetByID() FirstName = %v, want %v", got.FirstName, tt.want.FirstName)
				}
			}
		})
	}
}

func TestUserRepository_GetByEmail(t *testing.T) {
	tests := []struct {
		name    string
		email   string
		mockRow *mockRow
		wantErr bool
	}{
		{
			name:  "returns user when found",
			email: "john@example.com",
			mockRow: &mockRow{
				values: testUserRow(1, "john@example.com", "John", "Doe", models.RoleEmployee),
			},
			wantErr: false,
		},
		{
			name:  "returns error when not found",
			email: "notfound@example.com",
			mockRow: &mockRow{
				err: dbx.ErrNoRows,
			},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{
				queryRowFunc: func(ctx context.Context, sql string, args ...interface{}) dbx.Row {
					return tt.mockRow
				},
			}

			repo := NewUserRepository(db)
			got, err := repo.GetByEmail(context.Background(), tt.email)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByEmail() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if !tt.wantErr && got == nil {
				t.Error("GetByEmail() returned nil user")
			}
		})
	}
}

func TestUserRepository_GetAll(t *testing.T) {
	tests := []struct {
		name      string
		mockRows  *mockRows
		wantCount int
		wantErr   bool
	}{
		{
			name: "returns all users",
			mockRows: &mockRows{
				data: [][]interface{}{
					testUserRow(1, "john@example.com", "John", "Doe", models.RoleEmployee),
					testUserRow(2, "jane@example.com", "Jane", "Smith", models.RoleSupervisor),
				},
			},
			wantCount: 2,
			wantErr:   false,
		},
		{
			name: "returns empty slice when no users",
			mockRows: &mockRows{
				data: [][]interface{}{},
			},
			wantCount: 0,
			wantErr:   false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{
				queryFunc: func(ctx context.Context, sql string, args ...interface{}) (dbx.Rows, error) {
					return tt.mockRows, nil
				},
			}

			repo := NewUserRepository(db)
			got, err := repo.GetAll(context.Background())

			if (err != nil) != tt.wantErr {
				t.Errorf("GetAll() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if len(got) != tt.wantCount {
				t.Errorf("GetAll() count = %v, want %v", len(got), tt.wantCount)
			}
		})
	}
}

func TestUserRepository_GetByIDs(t *testing.T) {
	tests := []struct {
		name      string
		ids       []int64
		mockRows  *mockRows
		wantCount int
		wantErr   bool
	}{
		{
			name: "returns users for given IDs",
			ids:  []int64{1, 2},
			mockRows: &mockRows{
				data: [][]interface{}{
					testUserRow(1, "john@example.com", "John", "Doe", models.RoleEmployee),
					testUserRow(2, "jane@example.com", "Jane", "Smith", models.RoleSupervisor),
				},
			},
			wantCount: 2,
			wantErr:   false,
		},
		{
			name:      "returns empty slice for empty IDs",
			ids:       []int64{},
			mockRows:  nil,
			wantCount: 0,
			wantErr:   false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{
				queryFunc: func(ctx context.Context, sql string, args ...interface{}) (dbx.Rows, error) {
					if tt.mockRows != nil {
						return tt.mockRows, nil
					}
					return &mockRows{data: [][]interface{}{}}, nil
				},
			}

			repo := NewUserRepository(db)
			got, err := repo.GetByIDs(context.Background(), tt.ids)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByIDs() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if len(got) != tt.wantCount {
				t.Errorf("GetByIDs() count = %v, want %v", len(got), tt.wantCount)
			}
		})
	}
}

func TestUserRepository_Delete(t *testing.T) {
	tests := []struct {
		name       string
		id         int64
		affected   int64
		wantErr    bool
		errMessage string
	}{
		{
			name:     "deletes existing user",
			id:       1,
			affected: 1,
			wantErr:  false,
		},
		{
			name:       "returns error for non-existent user",
			id:         999,
			affected:   0,
			wantErr:    true,
			errMessage: "user not found",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{
				execFunc: func(ctx context.Context, sql string, args ...interface{}) (dbx.Result, error) {
					return &mockResult{affected: tt.affected}, nil
				},
			}

			repo := NewUserRepository(db)
			err := repo.Delete(context.Background(), tt.id)

			if (err != nil) != tt.wantErr {
				t.Errorf("Delete() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestNewUserRepository(t *testing.T) {
	db := &mockDB{}
	repo := NewUserRepository(db)

	if repo == nil {
		t.Error("NewUserRepository() returned nil")
	}

	if repo.db != db {
		t.Error("NewUserRepository() did not set db correctly")
	}
}
