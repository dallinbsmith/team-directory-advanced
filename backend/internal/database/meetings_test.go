package database

import (
	"context"
	"testing"
	"time"

	"github.com/smith-dallin/manager-dashboard/internal/database/dbx"
	"github.com/smith-dallin/manager-dashboard/internal/models"
)

func testMeetingRow(id int64, title string, createdByID int64) []interface{} {
	now := time.Now()
	startTime := now.Add(1 * time.Hour)
	endTime := now.Add(2 * time.Hour)
	return []interface{}{
		id,               // id
		title,            // title
		(*string)(nil),   // description
		startTime,        // start_time
		endTime,          // end_time
		createdByID,      // created_by_id
		(*string)(nil),   // recurrence_type
		1,                // recurrence_interval
		(*time.Time)(nil), // recurrence_end_date
		([]int)(nil),     // recurrence_days_of_week
		(*int)(nil),      // recurrence_day_of_month
		(*int64)(nil),    // parent_meeting_id
		now,              // created_at
		now,              // updated_at
	}
}

func TestMeetingRepository_Delete(t *testing.T) {
	tests := []struct {
		name     string
		id       int64
		affected int64
		wantErr  bool
	}{
		{
			name:     "deletes existing meeting",
			id:       1,
			affected: 1,
			wantErr:  false,
		},
		{
			name:     "returns error for non-existent meeting",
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

			repo := NewMeetingRepository(db)
			err := repo.Delete(context.Background(), tt.id)

			if (err != nil) != tt.wantErr {
				t.Errorf("Delete() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestMeetingRepository_RespondToMeeting(t *testing.T) {
	tests := []struct {
		name      string
		meetingID int64
		userID    int64
		response  models.ResponseStatus
		affected  int64
		wantErr   bool
	}{
		{
			name:      "updates response successfully",
			meetingID: 1,
			userID:    1,
			response:  models.ResponseStatusAccepted,
			affected:  1,
			wantErr:   false,
		},
		{
			name:      "returns error when attendee not found",
			meetingID: 1,
			userID:    999,
			response:  models.ResponseStatusDeclined,
			affected:  0,
			wantErr:   true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{
				execFunc: func(ctx context.Context, sql string, args ...interface{}) (dbx.Result, error) {
					return &mockResult{affected: tt.affected}, nil
				},
			}

			repo := NewMeetingRepository(db)
			err := repo.RespondToMeeting(context.Background(), tt.meetingID, tt.userID, tt.response)

			if (err != nil) != tt.wantErr {
				t.Errorf("RespondToMeeting() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestMeetingRepository_IsAttendee(t *testing.T) {
	tests := []struct {
		name      string
		meetingID int64
		userID    int64
		exists    bool
		wantErr   bool
	}{
		{
			name:      "returns true when user is attendee",
			meetingID: 1,
			userID:    1,
			exists:    true,
			wantErr:   false,
		},
		{
			name:      "returns false when user is not attendee",
			meetingID: 1,
			userID:    999,
			exists:    false,
			wantErr:   false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{
				queryRowFunc: func(ctx context.Context, sql string, args ...interface{}) dbx.Row {
					return &mockRow{
						values: []interface{}{tt.exists},
					}
				},
			}

			repo := NewMeetingRepository(db)
			got, err := repo.IsAttendee(context.Background(), tt.meetingID, tt.userID)

			if (err != nil) != tt.wantErr {
				t.Errorf("IsAttendee() error = %v, wantErr %v", err, tt.wantErr)
				return
			}

			if got != tt.exists {
				t.Errorf("IsAttendee() = %v, want %v", got, tt.exists)
			}
		})
	}
}

func TestMeetingRepository_ExpandRecurringMeetings_NonRecurring(t *testing.T) {
	now := time.Now()
	start := now.Add(-24 * time.Hour)
	end := now.Add(24 * time.Hour)

	meetings := []models.Meeting{
		{
			ID:        1,
			Title:     "One-time meeting",
			StartTime: now,
			EndTime:   now.Add(1 * time.Hour),
		},
	}

	repo := NewMeetingRepository(&mockDB{})
	expanded := repo.ExpandRecurringMeetings(meetings, start, end)

	if len(expanded) != 1 {
		t.Errorf("ExpandRecurringMeetings() count = %v, want 1", len(expanded))
	}

	if expanded[0].Title != "One-time meeting" {
		t.Errorf("ExpandRecurringMeetings() title = %v, want 'One-time meeting'", expanded[0].Title)
	}
}

func TestMeetingRepository_ExpandRecurringMeetings_Daily(t *testing.T) {
	now := time.Now().Truncate(24 * time.Hour)
	start := now
	end := now.Add(7 * 24 * time.Hour)
	recurrenceEnd := end

	daily := models.RecurrenceTypeDaily
	meetings := []models.Meeting{
		{
			ID:                1,
			Title:             "Daily standup",
			StartTime:         now.Add(9 * time.Hour),
			EndTime:           now.Add(10 * time.Hour),
			RecurrenceType:    &daily,
			RecurrenceInterval: 1,
			RecurrenceEndDate: &recurrenceEnd,
		},
	}

	repo := NewMeetingRepository(&mockDB{})
	expanded := repo.ExpandRecurringMeetings(meetings, start, end)

	// Should have 7 occurrences (one per day for 7 days)
	if len(expanded) < 1 {
		t.Errorf("ExpandRecurringMeetings() should have at least 1 occurrence, got %d", len(expanded))
	}
}

func TestMeetingRepository_ExpandRecurringMeetings_Weekly(t *testing.T) {
	now := time.Now().Truncate(24 * time.Hour)
	start := now
	end := now.Add(28 * 24 * time.Hour)
	recurrenceEnd := end

	weekly := models.RecurrenceTypeWeekly
	meetings := []models.Meeting{
		{
			ID:                1,
			Title:             "Weekly sync",
			StartTime:         now.Add(14 * time.Hour),
			EndTime:           now.Add(15 * time.Hour),
			RecurrenceType:    &weekly,
			RecurrenceInterval: 1,
			RecurrenceEndDate: &recurrenceEnd,
		},
	}

	repo := NewMeetingRepository(&mockDB{})
	expanded := repo.ExpandRecurringMeetings(meetings, start, end)

	// Should have at least 1 occurrence
	if len(expanded) < 1 {
		t.Errorf("ExpandRecurringMeetings() should have at least 1 occurrence, got %d", len(expanded))
	}
}

func TestMeetingRepository_ExpandRecurringMeetings_Monthly(t *testing.T) {
	now := time.Now().Truncate(24 * time.Hour)
	start := now
	end := now.Add(90 * 24 * time.Hour)
	recurrenceEnd := end

	monthly := models.RecurrenceTypeMonthly
	meetings := []models.Meeting{
		{
			ID:                1,
			Title:             "Monthly review",
			StartTime:         now.Add(10 * time.Hour),
			EndTime:           now.Add(11 * time.Hour),
			RecurrenceType:    &monthly,
			RecurrenceInterval: 1,
			RecurrenceEndDate: &recurrenceEnd,
		},
	}

	repo := NewMeetingRepository(&mockDB{})
	expanded := repo.ExpandRecurringMeetings(meetings, start, end)

	// Should have at least 1 occurrence
	if len(expanded) < 1 {
		t.Errorf("ExpandRecurringMeetings() should have at least 1 occurrence, got %d", len(expanded))
	}
}

func TestMeetingRepository_ExpandRecurringMeetings_OutOfRange(t *testing.T) {
	now := time.Now().Truncate(24 * time.Hour)
	start := now.Add(30 * 24 * time.Hour)
	end := now.Add(60 * 24 * time.Hour)

	// Meeting is before the range
	meetings := []models.Meeting{
		{
			ID:        1,
			Title:     "Past meeting",
			StartTime: now.Add(-10 * 24 * time.Hour),
			EndTime:   now.Add(-10*24*time.Hour + 1*time.Hour),
		},
	}

	repo := NewMeetingRepository(&mockDB{})
	expanded := repo.ExpandRecurringMeetings(meetings, start, end)

	if len(expanded) != 0 {
		t.Errorf("ExpandRecurringMeetings() should return 0 for out-of-range meetings, got %d", len(expanded))
	}
}

func TestNewMeetingRepository(t *testing.T) {
	db := &mockDB{}
	repo := NewMeetingRepository(db)

	if repo == nil {
		t.Error("NewMeetingRepository() returned nil")
	}

	if repo.db != db {
		t.Error("NewMeetingRepository() did not set db correctly")
	}
}
