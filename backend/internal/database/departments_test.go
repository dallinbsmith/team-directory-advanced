package database

import (
	"context"
	"testing"
	"time"

	"github.com/smith-dallin/manager-dashboard/internal/database/dbx"
	"github.com/smith-dallin/manager-dashboard/internal/models"
)

func testDepartmentRow(id int64, name string) []interface{} {
	now := time.Now()
	return []interface{}{
		id,   // id
		name, // name
		now,  // created_at
		now,  // updated_at
	}
}

func TestDepartmentRepository_GetAll(t *testing.T) {
	tests := []struct {
		name      string
		mockRows  *mockRows
		wantCount int
		wantErr   bool
	}{
		{
			name: "returns all departments",
			mockRows: &mockRows{
				data: [][]interface{}{
					testDepartmentRow(1, "Engineering"),
					testDepartmentRow(2, "Product"),
					testDepartmentRow(3, "Design"),
				},
			},
			wantCount: 3,
			wantErr:   false,
		},
		{
			name: "returns empty slice when no departments",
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

			repo := NewDepartmentRepository(db)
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

func TestDepartmentRepository_GetAllNames(t *testing.T) {
	tests := []struct {
		name      string
		mockRows  *mockRows
		wantCount int
		wantErr   bool
	}{
		{
			name: "returns all department names",
			mockRows: &mockRows{
				data: [][]interface{}{
					{"Design"},
					{"Engineering"},
					{"Product"},
				},
			},
			wantCount: 3,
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

			repo := NewDepartmentRepository(db)
			got, err := repo.GetAllNames(context.Background())

			if (err != nil) != tt.wantErr {
				t.Errorf("GetAllNames() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if len(got) != tt.wantCount {
				t.Errorf("GetAllNames() count = %v, want %v", len(got), tt.wantCount)
			}
		})
	}
}

func TestDepartmentRepository_GetByID(t *testing.T) {
	tests := []struct {
		name    string
		id      int64
		mockRow *mockRow
		want    *models.Department
		wantErr bool
	}{
		{
			name: "returns department when found",
			id:   1,
			mockRow: &mockRow{
				values: testDepartmentRow(1, "Engineering"),
			},
			want: &models.Department{
				ID:   1,
				Name: "Engineering",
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

			repo := NewDepartmentRepository(db)
			got, err := repo.GetByID(context.Background(), tt.id)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByID() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if tt.want != nil && got != nil {
				if got.ID != tt.want.ID {
					t.Errorf("GetByID() ID = %v, want %v", got.ID, tt.want.ID)
				}
				if got.Name != tt.want.Name {
					t.Errorf("GetByID() Name = %v, want %v", got.Name, tt.want.Name)
				}
			}
		})
	}
}

func TestDepartmentRepository_GetByName(t *testing.T) {
	tests := []struct {
		name     string
		deptName string
		mockRow  *mockRow
		wantErr  bool
	}{
		{
			name:     "returns department when found",
			deptName: "Engineering",
			mockRow: &mockRow{
				values: testDepartmentRow(1, "Engineering"),
			},
			wantErr: false,
		},
		{
			name:     "returns error when not found",
			deptName: "Non-existent",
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

			repo := NewDepartmentRepository(db)
			got, err := repo.GetByName(context.Background(), tt.deptName)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByName() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if !tt.wantErr && got == nil {
				t.Error("GetByName() returned nil department")
			}
		})
	}
}

func TestDepartmentRepository_Create(t *testing.T) {
	tests := []struct {
		name     string
		deptName string
		mockRow  *mockRow
		wantErr  bool
	}{
		{
			name:     "creates department successfully",
			deptName: "New Department",
			mockRow: &mockRow{
				values: testDepartmentRow(4, "New Department"),
			},
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{
				queryRowFunc: func(ctx context.Context, sql string, args ...interface{}) dbx.Row {
					return tt.mockRow
				},
			}

			repo := NewDepartmentRepository(db)
			got, err := repo.Create(context.Background(), tt.deptName)

			if (err != nil) != tt.wantErr {
				t.Errorf("Create() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if !tt.wantErr && got == nil {
				t.Error("Create() returned nil department")
			}
		})
	}
}

func TestNewDepartmentRepository(t *testing.T) {
	db := &mockDB{}
	repo := NewDepartmentRepository(db)

	if repo == nil {
		t.Error("NewDepartmentRepository() returned nil")
	}

	if repo.db != db {
		t.Error("NewDepartmentRepository() did not set db correctly")
	}
}
