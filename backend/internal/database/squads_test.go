package database

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/smith-dallin/manager-dashboard/internal/database/dbx"
	"github.com/smith-dallin/manager-dashboard/internal/models"
)

func testSquadRow(id int64, name string) []interface{} {
	now := time.Now()
	return []interface{}{
		id,   // id
		name, // name
		now,  // created_at
	}
}

func TestSquadRepository_GetAll(t *testing.T) {
	tests := []struct {
		name      string
		mockRows  *mockRows
		wantCount int
		wantErr   bool
	}{
		{
			name: "returns all squads",
			mockRows: &mockRows{
				data: [][]interface{}{
					testSquadRow(1, "Frontend Team"),
					testSquadRow(2, "Backend Team"),
				},
			},
			wantCount: 2,
			wantErr:   false,
		},
		{
			name: "returns empty slice when no squads",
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

			repo := NewSquadRepository(db)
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

func TestSquadRepository_GetByID(t *testing.T) {
	tests := []struct {
		name    string
		id      int64
		mockRow *mockRow
		want    *models.Squad
		wantErr bool
	}{
		{
			name: "returns squad when found",
			id:   1,
			mockRow: &mockRow{
				values: testSquadRow(1, "Frontend Team"),
			},
			want: &models.Squad{
				ID:   1,
				Name: "Frontend Team",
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

			repo := NewSquadRepository(db)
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

func TestSquadRepository_GetByName(t *testing.T) {
	tests := []struct {
		name      string
		squadName string
		mockRow   *mockRow
		wantErr   bool
	}{
		{
			name:      "returns squad when found",
			squadName: "Frontend Team",
			mockRow: &mockRow{
				values: testSquadRow(1, "Frontend Team"),
			},
			wantErr: false,
		},
		{
			name:      "returns error when not found",
			squadName: "Non-existent Team",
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

			repo := NewSquadRepository(db)
			got, err := repo.GetByName(context.Background(), tt.squadName)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByName() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if !tt.wantErr && got == nil {
				t.Error("GetByName() returned nil squad")
			}
		})
	}
}

func TestSquadRepository_Create(t *testing.T) {
	tests := []struct {
		name      string
		squadName string
		mockRow   *mockRow
		wantErr   bool
	}{
		{
			name:      "creates squad successfully",
			squadName: "New Team",
			mockRow: &mockRow{
				values: testSquadRow(3, "New Team"),
			},
			wantErr: false,
		},
		{
			name:      "returns error on database failure",
			squadName: "Duplicate Team",
			mockRow: &mockRow{
				err: errors.New("unique constraint violation"),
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

			repo := NewSquadRepository(db)
			got, err := repo.Create(context.Background(), tt.squadName)

			if (err != nil) != tt.wantErr {
				t.Errorf("Create() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if !tt.wantErr && got == nil {
				t.Error("Create() returned nil squad")
			}
		})
	}
}

func TestSquadRepository_Delete(t *testing.T) {
	tests := []struct {
		name     string
		id       int64
		affected int64
		wantErr  bool
	}{
		{
			name:     "deletes existing squad",
			id:       1,
			affected: 1,
			wantErr:  false,
		},
		{
			name:     "returns error for non-existent squad",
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

			repo := NewSquadRepository(db)
			err := repo.Delete(context.Background(), tt.id)

			if (err != nil) != tt.wantErr {
				t.Errorf("Delete() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestSquadRepository_Rename(t *testing.T) {
	tests := []struct {
		name    string
		id      int64
		newName string
		mockRow *mockRow
		wantErr bool
	}{
		{
			name:    "renames squad successfully",
			id:      1,
			newName: "Renamed Team",
			mockRow: &mockRow{
				values: testSquadRow(1, "Renamed Team"),
			},
			wantErr: false,
		},
		{
			name:    "returns error when squad not found",
			id:      999,
			newName: "Renamed Team",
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

			repo := NewSquadRepository(db)
			got, err := repo.Rename(context.Background(), tt.id, tt.newName)

			if (err != nil) != tt.wantErr {
				t.Errorf("Rename() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if !tt.wantErr && got != nil {
				if got.Name != tt.newName {
					t.Errorf("Rename() Name = %v, want %v", got.Name, tt.newName)
				}
			}
		})
	}
}

func TestSquadRepository_GetByUserID(t *testing.T) {
	tests := []struct {
		name      string
		userID    int64
		mockRows  *mockRows
		wantCount int
		wantErr   bool
	}{
		{
			name:   "returns squads for user",
			userID: 1,
			mockRows: &mockRows{
				data: [][]interface{}{
					testSquadRow(1, "Frontend Team"),
					testSquadRow(2, "Backend Team"),
				},
			},
			wantCount: 2,
			wantErr:   false,
		},
		{
			name:   "returns empty slice when user has no squads",
			userID: 999,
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

			repo := NewSquadRepository(db)
			got, err := repo.GetByUserID(context.Background(), tt.userID)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByUserID() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if len(got) != tt.wantCount {
				t.Errorf("GetByUserID() count = %v, want %v", len(got), tt.wantCount)
			}
		})
	}
}

func TestSquadRepository_GetSquadIDsByUserID(t *testing.T) {
	tests := []struct {
		name      string
		userID    int64
		mockRows  *mockRows
		wantCount int
		wantErr   bool
	}{
		{
			name:   "returns squad IDs for user",
			userID: 1,
			mockRows: &mockRows{
				data: [][]interface{}{
					{int64(1)},
					{int64(2)},
				},
			},
			wantCount: 2,
			wantErr:   false,
		},
		{
			name:   "returns empty slice when user has no squads",
			userID: 999,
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

			repo := NewSquadRepository(db)
			got, err := repo.GetSquadIDsByUserID(context.Background(), tt.userID)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetSquadIDsByUserID() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if len(got) != tt.wantCount {
				t.Errorf("GetSquadIDsByUserID() count = %v, want %v", len(got), tt.wantCount)
			}
		})
	}
}

func TestSquadRepository_GetSquadsByIDs(t *testing.T) {
	tests := []struct {
		name      string
		ids       []int64
		mockRows  *mockRows
		wantCount int
		wantErr   bool
	}{
		{
			name: "returns squads for given IDs",
			ids:  []int64{1, 2},
			mockRows: &mockRows{
				data: [][]interface{}{
					testSquadRow(1, "Frontend Team"),
					testSquadRow(2, "Backend Team"),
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

			repo := NewSquadRepository(db)
			got, err := repo.GetSquadsByIDs(context.Background(), tt.ids)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetSquadsByIDs() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if len(got) != tt.wantCount {
				t.Errorf("GetSquadsByIDs() count = %v, want %v", len(got), tt.wantCount)
			}
		})
	}
}

func TestSquadRepository_GetByUserIDs(t *testing.T) {
	tests := []struct {
		name    string
		userIDs []int64
		wantErr bool
	}{
		{
			name:    "returns empty map for empty user IDs",
			userIDs: []int64{},
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{}

			repo := NewSquadRepository(db)
			got, err := repo.GetByUserIDs(context.Background(), tt.userIDs)

			if (err != nil) != tt.wantErr {
				t.Errorf("GetByUserIDs() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if got == nil {
				t.Error("GetByUserIDs() returned nil map")
			}
		})
	}
}

func TestNewSquadRepository(t *testing.T) {
	db := &mockDB{}
	repo := NewSquadRepository(db)

	if repo == nil {
		t.Error("NewSquadRepository() returned nil")
	}

	if repo.db != db {
		t.Error("NewSquadRepository() did not set db correctly")
	}
}
