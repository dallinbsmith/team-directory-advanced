package database

import (
	"context"
	"testing"
	"time"

	"github.com/smith-dallin/manager-dashboard/internal/database/dbx"
	"github.com/smith-dallin/manager-dashboard/internal/models"
)

func testTaskRow(id int64, title string, createdByID int64) []interface{} {
	now := time.Now()
	dueDate := now.Add(24 * time.Hour)
	return []interface{}{
		id,               // id
		title,            // title
		(*string)(nil),   // description
		"pending",        // status
		dueDate,          // due_date
		(*time.Time)(nil), // start_time
		(*time.Time)(nil), // end_time
		true,             // all_day
		createdByID,      // created_by_id
		"user",           // assignment_type
		(*int64)(nil),    // assigned_user_id
		(*int64)(nil),    // assigned_squad_id
		(*string)(nil),   // assigned_department
		now,              // created_at
		now,              // updated_at
	}
}

func TestTaskRepository_GetByID(t *testing.T) {
	tests := []struct {
		name    string
		id      int64
		mockRow *mockRow
		want    *models.Task
		wantErr bool
	}{
		{
			name: "returns task when found",
			id:   1,
			mockRow: &mockRow{
				values: testTaskRow(1, "Test Task", 1),
			},
			want: &models.Task{
				ID:    1,
				Title: "Test Task",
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

			repo := NewTaskRepository(db)
			got, err := repo.GetByID(context.Background(), tt.id)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByID() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if tt.want != nil && got != nil {
				if got.ID != tt.want.ID {
					t.Errorf("GetByID() ID = %v, want %v", got.ID, tt.want.ID)
				}
				if got.Title != tt.want.Title {
					t.Errorf("GetByID() Title = %v, want %v", got.Title, tt.want.Title)
				}
			}
		})
	}
}

func TestTaskRepository_Delete(t *testing.T) {
	tests := []struct {
		name     string
		id       int64
		affected int64
		wantErr  bool
	}{
		{
			name:     "deletes existing task",
			id:       1,
			affected: 1,
			wantErr:  false,
		},
		{
			name:     "returns error for non-existent task",
			id:       999,
			affected: 0,
			wantErr:  true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{
				execFunc: func(ctx context.Context, sql string, args ...interface{}) (dbx.Result, error) {
					return &mockResult{affected: tt.affected}, nil
				},
			}

			repo := NewTaskRepository(db)
			err := repo.Delete(context.Background(), tt.id)

			if (err != nil) != tt.wantErr {
				t.Errorf("Delete() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestTaskRepository_GetByDateRange(t *testing.T) {
	now := time.Now()
	start := now.Add(-24 * time.Hour)
	end := now.Add(24 * time.Hour)

	tests := []struct {
		name      string
		userID    int64
		start     time.Time
		end       time.Time
		mockRows  *mockRows
		wantCount int
		wantErr   bool
	}{
		{
			name:   "returns tasks in date range",
			userID: 1,
			start:  start,
			end:    end,
			mockRows: &mockRows{
				data: [][]interface{}{
					testTaskRow(1, "Task 1", 1),
					testTaskRow(2, "Task 2", 1),
				},
			},
			wantCount: 2,
			wantErr:   false,
		},
		{
			name:   "returns empty slice when no tasks",
			userID: 1,
			start:  start,
			end:    end,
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

			repo := NewTaskRepository(db)
			got, err := repo.GetByDateRange(context.Background(), tt.userID, tt.start, tt.end)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByDateRange() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if len(got) != tt.wantCount {
				t.Errorf("GetByDateRange() count = %v, want %v", len(got), tt.wantCount)
			}
		})
	}
}

func TestTaskRepository_GetByDateRangeForSquad(t *testing.T) {
	now := time.Now()
	start := now.Add(-24 * time.Hour)
	end := now.Add(24 * time.Hour)

	tests := []struct {
		name      string
		squadID   int64
		start     time.Time
		end       time.Time
		mockRows  *mockRows
		wantCount int
		wantErr   bool
	}{
		{
			name:    "returns squad tasks in date range",
			squadID: 1,
			start:   start,
			end:     end,
			mockRows: &mockRows{
				data: [][]interface{}{
					testTaskRow(1, "Squad Task 1", 1),
				},
			},
			wantCount: 1,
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

			repo := NewTaskRepository(db)
			got, err := repo.GetByDateRangeForSquad(context.Background(), tt.squadID, tt.start, tt.end)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByDateRangeForSquad() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if len(got) != tt.wantCount {
				t.Errorf("GetByDateRangeForSquad() count = %v, want %v", len(got), tt.wantCount)
			}
		})
	}
}

func TestTaskRepository_GetByDateRangeForDepartment(t *testing.T) {
	now := time.Now()
	start := now.Add(-24 * time.Hour)
	end := now.Add(24 * time.Hour)

	tests := []struct {
		name       string
		department string
		start      time.Time
		end        time.Time
		mockRows   *mockRows
		wantCount  int
		wantErr    bool
	}{
		{
			name:       "returns department tasks in date range",
			department: "Engineering",
			start:      start,
			end:        end,
			mockRows: &mockRows{
				data: [][]interface{}{
					testTaskRow(1, "Dept Task 1", 1),
				},
			},
			wantCount: 1,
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

			repo := NewTaskRepository(db)
			got, err := repo.GetByDateRangeForDepartment(context.Background(), tt.department, tt.start, tt.end)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByDateRangeForDepartment() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if len(got) != tt.wantCount {
				t.Errorf("GetByDateRangeForDepartment() count = %v, want %v", len(got), tt.wantCount)
			}
		})
	}
}

func TestTaskRepository_GetAllByDateRange(t *testing.T) {
	now := time.Now()
	start := now.Add(-24 * time.Hour)
	end := now.Add(24 * time.Hour)

	tests := []struct {
		name      string
		start     time.Time
		end       time.Time
		mockRows  *mockRows
		wantCount int
		wantErr   bool
	}{
		{
			name:  "returns all tasks in date range",
			start: start,
			end:   end,
			mockRows: &mockRows{
				data: [][]interface{}{
					testTaskRow(1, "Task 1", 1),
					testTaskRow(2, "Task 2", 2),
					testTaskRow(3, "Task 3", 3),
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

			repo := NewTaskRepository(db)
			got, err := repo.GetAllByDateRange(context.Background(), tt.start, tt.end)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetAllByDateRange() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if len(got) != tt.wantCount {
				t.Errorf("GetAllByDateRange() count = %v, want %v", len(got), tt.wantCount)
			}
		})
	}
}

func TestNewTaskRepository(t *testing.T) {
	db := &mockDB{}
	repo := NewTaskRepository(db)

	if repo == nil {
		t.Error("NewTaskRepository() returned nil")
	}

	if repo.db != db {
		t.Error("NewTaskRepository() did not set db correctly")
	}
}
