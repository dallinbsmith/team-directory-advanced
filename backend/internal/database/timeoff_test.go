package database

import (
	"context"
	"testing"
	"time"

	"github.com/smith-dallin/manager-dashboard/internal/database/dbx"
	"github.com/smith-dallin/manager-dashboard/internal/models"
)

func TestTimeOffRepository_Review(t *testing.T) {
	tests := []struct {
		name     string
		id       int64
		affected int64
		wantErr  bool
	}{
		{
			name:     "reviews pending request successfully",
			id:       1,
			affected: 1,
			wantErr:  false,
		},
		{
			name:     "returns error when request not found or already reviewed",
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

			repo := NewTimeOffRepository(db)
			req := &models.ReviewTimeOffRequestInput{
				Status:        models.TimeOffStatusApproved,
				ReviewerNotes: nil,
			}
			err := repo.Review(context.Background(), tt.id, 1, req)

			if (err != nil) != tt.wantErr {
				t.Errorf("Review() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestTimeOffRepository_Cancel(t *testing.T) {
	tests := []struct {
		name     string
		id       int64
		userID   int64
		affected int64
		wantErr  bool
	}{
		{
			name:     "cancels pending request successfully",
			id:       1,
			userID:   1,
			affected: 1,
			wantErr:  false,
		},
		{
			name:     "returns error when request not found or not yours",
			id:       999,
			userID:   1,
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

			repo := NewTimeOffRepository(db)
			err := repo.Cancel(context.Background(), tt.id, tt.userID)

			if (err != nil) != tt.wantErr {
				t.Errorf("Cancel() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestTimeOffRepository_GetApprovedForUsers_EmptyUserIDs(t *testing.T) {
	db := &mockDB{}
	repo := NewTimeOffRepository(db)

	got, err := repo.GetApprovedForUsers(context.Background(), []int64{}, time.Now(), time.Now().Add(24*time.Hour))

	if err != nil {
		t.Errorf("GetApprovedForUsers() error = %v, want nil", err)
	}

	if len(got) != 0 {
		t.Errorf("GetApprovedForUsers() count = %v, want 0", len(got))
	}
}

func TestNewTimeOffRepository(t *testing.T) {
	db := &mockDB{}
	repo := NewTimeOffRepository(db)

	if repo == nil {
		t.Error("NewTimeOffRepository() returned nil")
	}

	if repo.db != db {
		t.Error("NewTimeOffRepository() did not set db correctly")
	}
}

func TestCountBusinessDays(t *testing.T) {
	tests := []struct {
		name  string
		start time.Time
		end   time.Time
		want  int
	}{
		{
			name:  "counts weekdays only",
			start: time.Date(2024, 1, 8, 0, 0, 0, 0, time.UTC),  // Monday
			end:   time.Date(2024, 1, 12, 0, 0, 0, 0, time.UTC), // Friday
			want:  5,
		},
		{
			name:  "excludes weekend",
			start: time.Date(2024, 1, 13, 0, 0, 0, 0, time.UTC), // Saturday
			end:   time.Date(2024, 1, 14, 0, 0, 0, 0, time.UTC), // Sunday
			want:  0,
		},
		{
			name:  "full week including weekend",
			start: time.Date(2024, 1, 8, 0, 0, 0, 0, time.UTC),  // Monday
			end:   time.Date(2024, 1, 14, 0, 0, 0, 0, time.UTC), // Sunday
			want:  5,
		},
		{
			name:  "same day weekday",
			start: time.Date(2024, 1, 10, 0, 0, 0, 0, time.UTC), // Wednesday
			end:   time.Date(2024, 1, 10, 0, 0, 0, 0, time.UTC), // Wednesday
			want:  1,
		},
		{
			name:  "same day weekend",
			start: time.Date(2024, 1, 13, 0, 0, 0, 0, time.UTC), // Saturday
			end:   time.Date(2024, 1, 13, 0, 0, 0, 0, time.UTC), // Saturday
			want:  0,
		},
		{
			name:  "end before start returns 0",
			start: time.Date(2024, 1, 12, 0, 0, 0, 0, time.UTC),
			end:   time.Date(2024, 1, 8, 0, 0, 0, 0, time.UTC),
			want:  0,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := CountBusinessDays(tt.start, tt.end)
			if got != tt.want {
				t.Errorf("CountBusinessDays() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestCountOverlappingBusinessDays(t *testing.T) {
	tests := []struct {
		name       string
		timeOff    *models.TimeOffRequest
		rangeStart time.Time
		rangeEnd   time.Time
		want       int
	}{
		{
			name: "full overlap",
			timeOff: &models.TimeOffRequest{
				StartDate: time.Date(2024, 1, 8, 0, 0, 0, 0, time.UTC),
				EndDate:   time.Date(2024, 1, 12, 0, 0, 0, 0, time.UTC),
			},
			rangeStart: time.Date(2024, 1, 8, 0, 0, 0, 0, time.UTC),
			rangeEnd:   time.Date(2024, 1, 12, 0, 0, 0, 0, time.UTC),
			want:       5,
		},
		{
			name: "partial overlap at start",
			timeOff: &models.TimeOffRequest{
				StartDate: time.Date(2024, 1, 8, 0, 0, 0, 0, time.UTC),
				EndDate:   time.Date(2024, 1, 10, 0, 0, 0, 0, time.UTC),
			},
			rangeStart: time.Date(2024, 1, 9, 0, 0, 0, 0, time.UTC),
			rangeEnd:   time.Date(2024, 1, 12, 0, 0, 0, 0, time.UTC),
			want:       2, // Tue-Wed
		},
		{
			name: "no overlap",
			timeOff: &models.TimeOffRequest{
				StartDate: time.Date(2024, 1, 15, 0, 0, 0, 0, time.UTC),
				EndDate:   time.Date(2024, 1, 17, 0, 0, 0, 0, time.UTC),
			},
			rangeStart: time.Date(2024, 1, 8, 0, 0, 0, 0, time.UTC),
			rangeEnd:   time.Date(2024, 1, 12, 0, 0, 0, 0, time.UTC),
			want:       0,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := CountOverlappingBusinessDays(tt.timeOff, tt.rangeStart, tt.rangeEnd)
			if got != tt.want {
				t.Errorf("CountOverlappingBusinessDays() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestCalculateTimeOffImpact(t *testing.T) {
	tests := []struct {
		name     string
		dueDate  *time.Time
		timeOff  []models.TimeOffRequest
		wantNil  bool
	}{
		{
			name:     "nil due date returns nil",
			dueDate:  nil,
			timeOff:  []models.TimeOffRequest{},
			wantNil:  true,
		},
		{
			name: "past due date returns nil",
			dueDate: func() *time.Time {
				t := time.Now().Add(-48 * time.Hour)
				return &t
			}(),
			timeOff: []models.TimeOffRequest{},
			wantNil: true,
		},
		{
			name: "no time off returns nil",
			dueDate: func() *time.Time {
				t := time.Now().Add(7 * 24 * time.Hour)
				return &t
			}(),
			timeOff: []models.TimeOffRequest{},
			wantNil: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := CalculateTimeOffImpact(tt.dueDate, tt.timeOff)
			if tt.wantNil && got != nil {
				t.Errorf("CalculateTimeOffImpact() = %v, want nil", got)
			}
		})
	}
}
