package seed

import (
	"context"
	"database/sql"
	"fmt"
	"time"
)

// Seeder seeds the database with demo data for local development
type Seeder struct {
	db *sql.DB
}

// New creates a new Seeder
func New(db *sql.DB) *Seeder {
	return &Seeder{db: db}
}

// Seed seeds all demo data
func (s *Seeder) Seed(ctx context.Context) error {
	fmt.Println("Seeding database with demo data...")

	if err := s.seedDepartments(ctx); err != nil {
		return fmt.Errorf("failed to seed departments: %w", err)
	}

	if err := s.seedSquads(ctx); err != nil {
		return fmt.Errorf("failed to seed squads: %w", err)
	}

	if err := s.seedUsers(ctx); err != nil {
		return fmt.Errorf("failed to seed users: %w", err)
	}

	if err := s.seedUserSquads(ctx); err != nil {
		return fmt.Errorf("failed to seed user squads: %w", err)
	}

	if err := s.seedTimeOffRequests(ctx); err != nil {
		return fmt.Errorf("failed to seed time off requests: %w", err)
	}

	if err := s.seedTasks(ctx); err != nil {
		return fmt.Errorf("failed to seed tasks: %w", err)
	}

	if err := s.seedMeetings(ctx); err != nil {
		return fmt.Errorf("failed to seed meetings: %w", err)
	}

	if err := s.seedMockJiraIssues(ctx); err != nil {
		return fmt.Errorf("failed to seed mock Jira issues: %w", err)
	}

	if err := s.seedInvitations(ctx); err != nil {
		return fmt.Errorf("failed to seed invitations: %w", err)
	}

	fmt.Println("Database seeding completed successfully!")
	return nil
}

func (s *Seeder) seedDepartments(ctx context.Context) error {
	departments := []string{"Engineering", "Product", "Design"}

	for _, name := range departments {
		_, err := s.db.ExecContext(ctx, `INSERT OR IGNORE INTO departments (name) VALUES (?)`, name)
		if err != nil {
			return err
		}
	}
	fmt.Printf("  Seeded %d departments\n", len(departments))
	return nil
}

func (s *Seeder) seedSquads(ctx context.Context) error {
	squads := []string{
		"DEM", "DEB", "Portfolio 1", "Portfolio 2", "Scenarios", "DevOps", "KPIs",
	}

	for _, name := range squads {
		_, err := s.db.ExecContext(ctx, `INSERT OR IGNORE INTO squads (name) VALUES (?)`, name)
		if err != nil {
			return err
		}
	}
	fmt.Printf("  Seeded %d squads\n", len(squads))
	return nil
}

func (s *Seeder) seedUsers(ctx context.Context) error {
	now := time.Now().Format(time.RFC3339)
	startDate := time.Now().AddDate(-1, 0, 0).Format(time.RFC3339)

	users := []struct {
		auth0ID       string
		email         string
		firstName     string
		lastName      string
		role          string
		title         string
		department    string
		supervisor    *int
		jiraAccountID *string // Maps to mock_jira_issues assignee_account_id
	}{
		// Admin (the logged-in user) - with Jira account mapping
		{"local|admin", "admin@localhost.dev", "Local", "Admin", "admin", "Administrator", "Engineering", nil, stringPtr("local|admin")},

		// Supervisors
		{"local|sup1", "sarah.chen@localhost.dev", "Sarah", "Chen", "supervisor", "Engineering Manager", "Engineering", intPtr(1), nil},
		{"local|sup2", "michael.johnson@localhost.dev", "Michael", "Johnson", "supervisor", "Product Manager", "Product", intPtr(1), nil},
		{"local|sup3", "emily.rodriguez@localhost.dev", "Emily", "Rodriguez", "supervisor", "Design Lead", "Design", intPtr(1), nil},
		{"local|sup4", "david.kim@localhost.dev", "David", "Kim", "supervisor", "Tech Lead", "Engineering", intPtr(2), nil},
		{"local|sup5", "jennifer.smith@localhost.dev", "Jennifer", "Smith", "supervisor", "Senior Product Manager", "Product", intPtr(3), nil},

		// Engineering employees - with Jira account mappings
		{"local|eng1", "alex.wang@localhost.dev", "Alex", "Wang", "employee", "Senior Software Engineer", "Engineering", intPtr(2), stringPtr("local|eng1")},
		{"local|eng2", "jordan.taylor@localhost.dev", "Jordan", "Taylor", "employee", "Software Engineer", "Engineering", intPtr(2), stringPtr("local|eng2")},
		{"local|eng3", "casey.martinez@localhost.dev", "Casey", "Martinez", "employee", "Junior Developer", "Engineering", intPtr(5), stringPtr("local|eng3")},
		{"local|eng4", "riley.brown@localhost.dev", "Riley", "Brown", "employee", "Backend Engineer", "Engineering", intPtr(5), stringPtr("local|eng4")},
		{"local|eng5", "quinn.wilson@localhost.dev", "Quinn", "Wilson", "employee", "Frontend Engineer", "Engineering", intPtr(5), stringPtr("local|eng5")},
		{"local|eng6", "morgan.lee@localhost.dev", "Morgan", "Lee", "employee", "Full Stack Developer", "Engineering", intPtr(2), stringPtr("local|eng6")},
		{"local|eng7", "avery.garcia@localhost.dev", "Avery", "Garcia", "employee", "DevOps Engineer", "Engineering", intPtr(2), stringPtr("local|eng7")},
		{"local|eng8", "cameron.thomas@localhost.dev", "Cameron", "Thomas", "employee", "QA Engineer", "Engineering", intPtr(5), stringPtr("local|eng8")},

		// Product employees - with Jira account mappings
		{"local|prod1", "drew.anderson@localhost.dev", "Drew", "Anderson", "employee", "Product Designer", "Product", intPtr(3), stringPtr("local|prod1")},
		{"local|prod2", "jamie.moore@localhost.dev", "Jamie", "Moore", "employee", "UX Researcher", "Product", intPtr(6), stringPtr("local|prod2")},
		{"local|prod3", "taylor.jackson@localhost.dev", "Taylor", "Jackson", "employee", "Product Analyst", "Product", intPtr(6), stringPtr("local|prod3")},

		// Design employees - with Jira account mappings
		{"local|des1", "sam.white@localhost.dev", "Sam", "White", "employee", "UI Designer", "Design", intPtr(4), stringPtr("local|des1")},
		{"local|des2", "pat.harris@localhost.dev", "Pat", "Harris", "employee", "Visual Designer", "Design", intPtr(4), stringPtr("local|des2")},
		{"local|des3", "chris.martin@localhost.dev", "Chris", "Martin", "employee", "Graphic Designer", "Design", intPtr(4), stringPtr("local|des3")},
	}

	for _, u := range users {
		var supervisorID interface{} = nil
		if u.supervisor != nil {
			supervisorID = *u.supervisor
		}

		_, err := s.db.ExecContext(ctx, `
			INSERT OR IGNORE INTO users (auth0_id, email, first_name, last_name, role, title, department, supervisor_id, jira_account_id, date_started, is_active, created_at, updated_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
		`, u.auth0ID, u.email, u.firstName, u.lastName, u.role, u.title, u.department, supervisorID, u.jiraAccountID, startDate, now, now)
		if err != nil {
			return fmt.Errorf("failed to insert user %s: %w", u.email, err)
		}
	}

	fmt.Printf("  Seeded %d users\n", len(users))
	return nil
}

func (s *Seeder) seedUserSquads(ctx context.Context) error {
	// Squad IDs: 1=DEM, 2=DEB, 3=Portfolio 1, 4=Portfolio 2, 5=Scenarios, 6=DevOps, 7=KPIs
	assignments := []struct {
		userID  int
		squadID int
	}{
		{7, 1}, {7, 2},    // Alex - DEM, DEB
		{8, 1},            // Jordan - DEM
		{9, 2}, {9, 3},    // Casey - DEB, Portfolio 1
		{10, 2},           // Riley - DEB
		{11, 3},           // Quinn - Portfolio 1
		{12, 3}, {12, 4},  // Morgan - Portfolio 1, Portfolio 2
		{13, 6},           // Avery - DevOps
		{14, 5},           // Cameron - Scenarios
		{15, 4},           // Drew - Portfolio 2
		{16, 7},           // Jamie - KPIs
		{17, 7},           // Taylor - KPIs
		{18, 5},           // Sam - Scenarios
		{19, 4},           // Pat - Portfolio 2
		{20, 5},           // Chris - Scenarios
	}

	for _, a := range assignments {
		_, err := s.db.ExecContext(ctx, `INSERT OR IGNORE INTO user_squads (user_id, squad_id) VALUES (?, ?)`, a.userID, a.squadID)
		if err != nil {
			return err
		}
	}
	fmt.Printf("  Seeded %d user-squad assignments\n", len(assignments))
	return nil
}

func (s *Seeder) seedTimeOffRequests(ctx context.Context) error {
	now := time.Now()
	requests := []struct {
		userID      int
		startDate   string
		endDate     string
		requestType string
		reason      string
		status      string
		reviewerID  *int
	}{
		{7, now.AddDate(0, 0, 14).Format("2006-01-02"), now.AddDate(0, 0, 21).Format("2006-01-02"), "vacation", "Summer vacation", "approved", intPtr(2)},
		{8, now.AddDate(0, 0, 7).Format("2006-01-02"), now.AddDate(0, 0, 8).Format("2006-01-02"), "sick", "Doctor appointment", "pending", nil},
		{9, now.AddDate(0, 1, 0).Format("2006-01-02"), now.AddDate(0, 1, 5).Format("2006-01-02"), "vacation", "Family trip", "approved", intPtr(5)},
		{10, now.AddDate(0, 0, 3).Format("2006-01-02"), now.AddDate(0, 0, 3).Format("2006-01-02"), "personal", "Personal matters", "pending", nil},
		{11, now.AddDate(0, -1, 0).Format("2006-01-02"), now.AddDate(0, -1, 2).Format("2006-01-02"), "vacation", "Weekend getaway", "approved", intPtr(5)},
		{12, now.AddDate(0, 0, 30).Format("2006-01-02"), now.AddDate(0, 1, 10).Format("2006-01-02"), "vacation", "Holiday travel", "denied", intPtr(2)},
		{15, now.AddDate(0, 0, 5).Format("2006-01-02"), now.AddDate(0, 0, 6).Format("2006-01-02"), "personal", "Moving", "approved", intPtr(3)},
		{18, now.AddDate(0, 2, 0).Format("2006-01-02"), now.AddDate(0, 2, 7).Format("2006-01-02"), "vacation", "Summer break", "pending", nil},
	}

	nowStr := now.Format(time.RFC3339)
	for _, r := range requests {
		var reviewerID interface{} = nil
		var reviewedAt interface{} = nil
		if r.reviewerID != nil {
			reviewerID = *r.reviewerID
			reviewedAt = nowStr
		}

		_, err := s.db.ExecContext(ctx, `
			INSERT INTO time_off_requests (user_id, start_date, end_date, request_type, reason, status, reviewer_id, reviewed_at, created_at, updated_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`, r.userID, r.startDate, r.endDate, r.requestType, r.reason, r.status, reviewerID, reviewedAt, nowStr, nowStr)
		if err != nil {
			return err
		}
	}
	fmt.Printf("  Seeded %d time off requests\n", len(requests))
	return nil
}

func (s *Seeder) seedTasks(ctx context.Context) error {
	now := time.Now()
	nowStr := now.Format(time.RFC3339)

	tasks := []struct {
		title          string
		description    string
		status         string
		dueDate        string
		createdByID    int
		assignedUserID *int
		assignedDept   *string
	}{
		{"Review Q4 roadmap", "Quarterly planning review", "pending", now.AddDate(0, 0, 7).Format(time.RFC3339), 1, intPtr(2), nil},
		{"Update documentation", "Update API documentation", "in_progress", now.AddDate(0, 0, 3).Format(time.RFC3339), 2, intPtr(7), nil},
		{"Fix login bug", "Users getting logged out randomly", "pending", now.AddDate(0, 0, 1).Format(time.RFC3339), 5, intPtr(8), nil},
		{"Design new dashboard", "Create mockups for analytics dashboard", "completed", now.AddDate(0, -1, 0).Format(time.RFC3339), 3, intPtr(15), nil},
		{"Performance optimization", "Improve API response times", "in_progress", now.AddDate(0, 0, 14).Format(time.RFC3339), 2, intPtr(10), nil},
		{"Onboarding flow", "Improve new user onboarding", "pending", now.AddDate(0, 0, 21).Format(time.RFC3339), 3, nil, stringPtr("Product")},
		{"Security audit", "Quarterly security review", "pending", now.AddDate(0, 0, 30).Format(time.RFC3339), 1, nil, stringPtr("Engineering")},
		{"Mobile app testing", "Test release candidate", "in_progress", now.AddDate(0, 0, 2).Format(time.RFC3339), 5, intPtr(14), nil},
	}

	for _, t := range tasks {
		_, err := s.db.ExecContext(ctx, `
			INSERT INTO tasks (title, description, status, due_date, all_day, created_by_id, assignment_type, assigned_user_id, assigned_department, created_at, updated_at)
			VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)
		`, t.title, t.description, t.status, t.dueDate, t.createdByID, assignmentType(t.assignedUserID, t.assignedDept), t.assignedUserID, t.assignedDept, nowStr, nowStr)
		if err != nil {
			return err
		}
	}
	fmt.Printf("  Seeded %d tasks\n", len(tasks))
	return nil
}

func (s *Seeder) seedMeetings(ctx context.Context) error {
	now := time.Now()
	nowStr := now.Format(time.RFC3339)

	meetings := []struct {
		title       string
		description string
		startTime   string
		endTime     string
		createdByID int
		attendees   []int
	}{
		{"Daily Standup", "Engineering team standup", now.AddDate(0, 0, 1).Add(9 * time.Hour).Format(time.RFC3339), now.AddDate(0, 0, 1).Add(9*time.Hour + 15*time.Minute).Format(time.RFC3339), 2, []int{7, 8, 9, 10, 11}},
		{"Sprint Planning", "Planning for next sprint", now.AddDate(0, 0, 3).Add(10 * time.Hour).Format(time.RFC3339), now.AddDate(0, 0, 3).Add(12 * time.Hour).Format(time.RFC3339), 2, []int{1, 5, 7, 8, 9, 10}},
		{"1:1 with Sarah", "Weekly check-in", now.AddDate(0, 0, 2).Add(14 * time.Hour).Format(time.RFC3339), now.AddDate(0, 0, 2).Add(14*time.Hour + 30*time.Minute).Format(time.RFC3339), 1, []int{2}},
		{"Design Review", "Review new mockups", now.AddDate(0, 0, 4).Add(11 * time.Hour).Format(time.RFC3339), now.AddDate(0, 0, 4).Add(12 * time.Hour).Format(time.RFC3339), 4, []int{15, 18, 19}},
		{"Product Sync", "Weekly product team sync", now.AddDate(0, 0, 5).Add(13 * time.Hour).Format(time.RFC3339), now.AddDate(0, 0, 5).Add(14 * time.Hour).Format(time.RFC3339), 3, []int{6, 15, 16, 17}},
		{"All Hands", "Monthly all hands meeting", now.AddDate(0, 0, 14).Add(15 * time.Hour).Format(time.RFC3339), now.AddDate(0, 0, 14).Add(16 * time.Hour).Format(time.RFC3339), 1, []int{2, 3, 4, 5, 6}},
	}

	for _, m := range meetings {
		result, err := s.db.ExecContext(ctx, `
			INSERT INTO meetings (title, description, start_time, end_time, created_by_id, created_at, updated_at)
			VALUES (?, ?, ?, ?, ?, ?, ?)
		`, m.title, m.description, m.startTime, m.endTime, m.createdByID, nowStr, nowStr)
		if err != nil {
			return err
		}

		meetingID, _ := result.LastInsertId()
		for _, attendeeID := range m.attendees {
			_, err = s.db.ExecContext(ctx, `
				INSERT INTO meeting_attendees (meeting_id, user_id, response_status, created_at, updated_at)
				VALUES (?, ?, 'accepted', ?, ?)
			`, meetingID, attendeeID, nowStr, nowStr)
			if err != nil {
				return err
			}
		}
	}
	fmt.Printf("  Seeded %d meetings\n", len(meetings))
	return nil
}

func (s *Seeder) seedMockJiraIssues(ctx context.Context) error {
	now := time.Now()
	nowStr := now.Format(time.RFC3339)

	issues := []struct {
		issueKey          string
		projectKey        string
		projectName       string
		summary           string
		description       string
		status            string
		priority          string
		issueType         string
		assigneeAccountID string
		assigneeName      string
		labels            string
		dueDate           string
		epicKey           *string
		epicSummary       *string
	}{
		// Admin tasks - linked to Q1 Planning epic
		{"ADMIN-001", "ADMIN", "Administration", "Q1 Planning Initiative", "High-level planning for Q1 objectives", "In Progress", "Critical", "Epic", "local|admin", "Local Admin", "planning,roadmap", now.AddDate(0, 0, 30).Format("2006-01-02"), nil, nil},
		{"ADMIN-002", "ADMIN", "Administration", "Review Q1 roadmap priorities", "Align team priorities with company objectives for Q1", "In Progress", "Critical", "Task", "local|admin", "Local Admin", "planning,roadmap", now.AddDate(0, 0, 3).Format("2006-01-02"), stringPtr("ADMIN-001"), stringPtr("Q1 Planning Initiative")},
		{"ADMIN-003", "ADMIN", "Administration", "Approve budget allocation", "Review and approve department budgets for next quarter", "To Do", "High", "Task", "local|admin", "Local Admin", "budget,finance", now.AddDate(0, 0, 7).Format("2006-01-02"), stringPtr("ADMIN-001"), stringPtr("Q1 Planning Initiative")},
		{"ADMIN-004", "ADMIN", "Administration", "Performance review preparation", "Prepare materials for upcoming performance review cycle", "In Progress", "High", "Task", "local|admin", "Local Admin", "hr,reviews", now.AddDate(0, 0, 14).Format("2006-01-02"), nil, nil},
		{"ADMIN-005", "ADMIN", "Administration", "Security audit follow-up", "Address findings from recent security audit", "To Do", "Critical", "Story", "local|admin", "Local Admin", "security,compliance", now.AddDate(0, 0, 5).Format("2006-01-02"), nil, nil},
		{"ADMIN-006", "ADMIN", "Administration", "Vendor contract renewal", "Review and negotiate SaaS vendor contracts", "To Do", "Medium", "Task", "local|admin", "Local Admin", "procurement,contracts", now.AddDate(0, 0, 21).Format("2006-01-02"), nil, nil},

		// DEM Squad tickets - linked to Data Pipeline epic
		{"DEM-100", "DEM", "Data Engine Model", "Data Pipeline Modernization", "Modernize and optimize data processing pipelines", "In Progress", "Critical", "Epic", "local|eng1", "Alex Wang", "backend,data,epic", now.AddDate(0, 0, 60).Format("2006-01-02"), nil, nil},
		{"DEM-101", "DEM", "Data Engine Model", "Implement data ingestion pipeline", "Build ETL pipeline for external data sources", "In Progress", "High", "Story", "local|eng1", "Alex Wang", "backend,data", now.AddDate(0, 0, 7).Format("2006-01-02"), stringPtr("DEM-100"), stringPtr("Data Pipeline Modernization")},
		{"DEM-102", "DEM", "Data Engine Model", "Add data validation layer", "Validate incoming data against schema", "To Do", "Medium", "Task", "local|eng2", "Jordan Taylor", "validation,data", now.AddDate(0, 0, 5).Format("2006-01-02"), stringPtr("DEM-100"), stringPtr("Data Pipeline Modernization")},
		{"DEM-103", "DEM", "Data Engine Model", "Fix memory leak in processor", "Memory usage grows unbounded during long runs", "In Progress", "Critical", "Bug", "local|eng1", "Alex Wang", "bug,performance", now.AddDate(0, 0, 2).Format("2006-01-02"), stringPtr("DEM-100"), stringPtr("Data Pipeline Modernization")},
		{"DEM-104", "DEM", "Data Engine Model", "Optimize query performance", "Slow queries on large datasets", "Done", "High", "Task", "local|eng2", "Jordan Taylor", "performance,database", now.AddDate(0, -1, 0).Format("2006-01-02"), stringPtr("DEM-100"), stringPtr("Data Pipeline Modernization")},

		// DEB Squad tickets - linked to API Platform epic
		{"DEB-200", "DEB", "Data Engine Backend", "API Platform Enhancement", "Improve API reliability and developer experience", "In Progress", "High", "Epic", "local|eng4", "Riley Brown", "api,platform,epic", now.AddDate(0, 0, 45).Format("2006-01-02"), nil, nil},
		{"DEB-201", "DEB", "Data Engine Backend", "API rate limiting", "Implement rate limiting for public endpoints", "In Progress", "High", "Story", "local|eng4", "Riley Brown", "api,security", now.AddDate(0, 0, 10).Format("2006-01-02"), stringPtr("DEB-200"), stringPtr("API Platform Enhancement")},
		{"DEB-202", "DEB", "Data Engine Backend", "Upgrade to Go 1.22", "Update runtime and dependencies", "To Do", "Medium", "Task", "local|eng1", "Alex Wang", "infrastructure,upgrade", now.AddDate(0, 0, 14).Format("2006-01-02"), nil, nil},
		{"DEB-203", "DEB", "Data Engine Backend", "Add GraphQL subscriptions", "Real-time updates via WebSocket", "In Progress", "High", "Story", "local|eng4", "Riley Brown", "graphql,realtime", now.AddDate(0, 0, 21).Format("2006-01-02"), stringPtr("DEB-200"), stringPtr("API Platform Enhancement")},
		{"DEB-204", "DEB", "Data Engine Backend", "Fix authentication timeout", "Sessions expire too quickly", "To Do", "Medium", "Bug", "local|eng3", "Casey Martinez", "bug,auth", now.AddDate(0, 0, 3).Format("2006-01-02"), stringPtr("DEB-200"), stringPtr("API Platform Enhancement")},

		// Portfolio 1 tickets - linked to Dashboard redesign epic
		{"PORT1-301", "PORT1", "Portfolio 1", "Dashboard redesign", "Modernize portfolio dashboard UI", "In Progress", "High", "Epic", "local|eng5", "Quinn Wilson", "frontend,ui", now.AddDate(0, 0, 30).Format("2006-01-02"), nil, nil},
		{"PORT1-302", "PORT1", "Portfolio 1", "Add export to Excel", "Users need to export data to spreadsheets", "To Do", "Medium", "Story", "local|eng3", "Casey Martinez", "export,feature", now.AddDate(0, 0, 7).Format("2006-01-02"), stringPtr("PORT1-301"), stringPtr("Dashboard redesign")},
		{"PORT1-303", "PORT1", "Portfolio 1", "Fix chart rendering bug", "Bar charts not displaying negative values", "In Progress", "High", "Bug", "local|eng5", "Quinn Wilson", "bug,charts", now.AddDate(0, 0, 1).Format("2006-01-02"), stringPtr("PORT1-301"), stringPtr("Dashboard redesign")},
		{"PORT1-304", "PORT1", "Portfolio 1", "Improve loading performance", "Initial page load takes too long", "Done", "Medium", "Task", "local|eng6", "Morgan Lee", "performance,frontend", now.AddDate(0, -1, 5).Format("2006-01-02"), stringPtr("PORT1-301"), stringPtr("Dashboard redesign")},

		// Portfolio 2 tickets - linked to Multi-currency epic
		{"PORT2-401", "PORT2", "Portfolio 2", "Multi-currency support", "Support EUR, GBP, JPY in addition to USD", "In Progress", "High", "Epic", "local|eng6", "Morgan Lee", "feature,i18n", now.AddDate(0, 1, 0).Format("2006-01-02"), nil, nil},
		{"PORT2-402", "PORT2", "Portfolio 2", "Add comparison view", "Compare two portfolios side by side", "To Do", "Medium", "Story", "local|prod1", "Drew Anderson", "feature,comparison", now.AddDate(0, 0, 14).Format("2006-01-02"), stringPtr("PORT2-401"), stringPtr("Multi-currency support")},
		{"PORT2-403", "PORT2", "Portfolio 2", "Historical data import", "Import data from legacy system", "In Progress", "High", "Story", "local|des2", "Pat Harris", "data,migration", now.AddDate(0, 0, 10).Format("2006-01-02"), stringPtr("PORT2-401"), stringPtr("Multi-currency support")},

		// Scenarios Squad tickets - linked to What-if analysis epic
		{"SCEN-501", "SCEN", "Scenarios", "What-if analysis engine", "Build core scenario modeling engine", "In Progress", "Critical", "Epic", "local|eng8", "Cameron Thomas", "core,modeling", now.AddDate(0, 0, 45).Format("2006-01-02"), nil, nil},
		{"SCEN-502", "SCEN", "Scenarios", "Monte Carlo simulation", "Add Monte Carlo method for risk analysis", "To Do", "High", "Story", "local|des1", "Sam White", "simulation,risk", now.AddDate(0, 0, 21).Format("2006-01-02"), stringPtr("SCEN-501"), stringPtr("What-if analysis engine")},
		{"SCEN-503", "SCEN", "Scenarios", "Scenario templates", "Pre-built templates for common scenarios", "To Do", "Medium", "Story", "local|des3", "Chris Martin", "templates,ux", now.AddDate(0, 0, 28).Format("2006-01-02"), stringPtr("SCEN-501"), stringPtr("What-if analysis engine")},
		{"SCEN-504", "SCEN", "Scenarios", "Fix calculation rounding", "Rounding errors in multi-step calculations", "In Progress", "High", "Bug", "local|eng8", "Cameron Thomas", "bug,calculations", now.AddDate(0, 0, 3).Format("2006-01-02"), stringPtr("SCEN-501"), stringPtr("What-if analysis engine")},

		// DevOps tickets - linked to Infrastructure Modernization epic
		{"DEVOPS-600", "DEVOPS", "DevOps", "Infrastructure Modernization", "Upgrade and modernize deployment infrastructure", "In Progress", "High", "Epic", "local|eng7", "Avery Garcia", "infrastructure,epic", now.AddDate(0, 0, 60).Format("2006-01-02"), nil, nil},
		{"DEVOPS-601", "DEVOPS", "DevOps", "Kubernetes cluster upgrade", "Upgrade to k8s 1.29", "In Progress", "High", "Task", "local|eng7", "Avery Garcia", "kubernetes,infrastructure", now.AddDate(0, 0, 7).Format("2006-01-02"), stringPtr("DEVOPS-600"), stringPtr("Infrastructure Modernization")},
		{"DEVOPS-602", "DEVOPS", "DevOps", "Set up staging environment", "Mirror production for testing", "Done", "High", "Story", "local|eng7", "Avery Garcia", "infrastructure,staging", now.AddDate(0, -2, 0).Format("2006-01-02"), stringPtr("DEVOPS-600"), stringPtr("Infrastructure Modernization")},
		{"DEVOPS-603", "DEVOPS", "DevOps", "Implement blue-green deployments", "Zero-downtime deployment strategy", "To Do", "Medium", "Story", "local|eng7", "Avery Garcia", "deployment,ci-cd", now.AddDate(0, 0, 21).Format("2006-01-02"), stringPtr("DEVOPS-600"), stringPtr("Infrastructure Modernization")},
		{"DEVOPS-604", "DEVOPS", "DevOps", "Monitoring and alerting", "Set up Datadog integration", "In Progress", "Medium", "Task", "local|eng7", "Avery Garcia", "monitoring,observability", now.AddDate(0, 0, 5).Format("2006-01-02"), stringPtr("DEVOPS-600"), stringPtr("Infrastructure Modernization")},

		// KPIs Squad tickets - linked to Executive dashboard epic
		{"KPI-701", "KPI", "KPIs", "Executive dashboard", "C-level KPI overview dashboard", "In Progress", "Critical", "Epic", "local|prod2", "Jamie Moore", "dashboard,executive", now.AddDate(0, 0, 14).Format("2006-01-02"), nil, nil},
		{"KPI-702", "KPI", "KPIs", "Automated report generation", "Weekly PDF reports via email", "To Do", "High", "Story", "local|prod3", "Taylor Jackson", "reports,automation", now.AddDate(0, 0, 21).Format("2006-01-02"), stringPtr("KPI-701"), stringPtr("Executive dashboard")},
		{"KPI-703", "KPI", "KPIs", "Custom KPI builder", "Let users define custom metrics", "In Progress", "High", "Story", "local|prod2", "Jamie Moore", "feature,customization", now.AddDate(0, 0, 28).Format("2006-01-02"), stringPtr("KPI-701"), stringPtr("Executive dashboard")},
		{"KPI-704", "KPI", "KPIs", "Fix YoY calculation", "Year-over-year showing wrong percentages", "To Do", "High", "Bug", "local|prod3", "Taylor Jackson", "bug,calculations", now.AddDate(0, 0, 2).Format("2006-01-02"), stringPtr("KPI-701"), stringPtr("Executive dashboard")},
		{"KPI-705", "KPI", "KPIs", "Add drill-down capability", "Click on KPI to see breakdown", "To Do", "Medium", "Story", "local|prod2", "Jamie Moore", "feature,ux", now.AddDate(0, 0, 35).Format("2006-01-02"), stringPtr("KPI-701"), stringPtr("Executive dashboard")},
	}

	for _, i := range issues {
		_, err := s.db.ExecContext(ctx, `
			INSERT INTO mock_jira_issues (issue_key, project_key, project_name, summary, description, status, priority, issue_type, assignee_account_id, assignee_name, labels, due_date, epic_key, epic_summary, created_at, updated_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`, i.issueKey, i.projectKey, i.projectName, i.summary, i.description, i.status, i.priority, i.issueType, i.assigneeAccountID, i.assigneeName, i.labels, i.dueDate, i.epicKey, i.epicSummary, nowStr, nowStr)
		if err != nil {
			return err
		}
	}
	fmt.Printf("  Seeded %d mock Jira issues\n", len(issues))
	return nil
}

func (s *Seeder) seedInvitations(ctx context.Context) error {
	now := time.Now()
	nowStr := now.Format(time.RFC3339)
	expiresAt := now.AddDate(0, 0, 7).Format(time.RFC3339)

	invitations := []struct {
		email      string
		role       string
		department string
		token      string
	}{
		{"new.hire1@example.com", "employee", "Engineering", "inv-token-001"},
		{"new.hire2@example.com", "employee", "Product", "inv-token-002"},
		{"new.manager@example.com", "supervisor", "Engineering", "inv-token-003"},
		{"contractor@example.com", "employee", "Design", "inv-token-004"},
		{"intern@example.com", "employee", "Engineering", "inv-token-005"},
	}

	for _, inv := range invitations {
		_, err := s.db.ExecContext(ctx, `
			INSERT INTO invitations (email, role, department, token, invited_by_id, status, expires_at, created_at, updated_at)
			VALUES (?, ?, ?, ?, 1, 'pending', ?, ?, ?)
		`, inv.email, inv.role, inv.department, inv.token, expiresAt, nowStr, nowStr)
		if err != nil {
			return err
		}
	}
	fmt.Printf("  Seeded %d pending invitations\n", len(invitations))
	return nil
}

func intPtr(i int) *int {
	return &i
}

func stringPtr(s string) *string {
	return &s
}

func assignmentType(userID *int, dept *string) string {
	if userID != nil {
		return "user"
	}
	if dept != nil {
		return "department"
	}
	return "user"
}
