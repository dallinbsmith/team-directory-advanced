package dbx

import (
	"reflect"
	"testing"
	"time"
)

func TestConvertSQL_ParameterPlaceholders(t *testing.T) {
	tests := []struct {
		name     string
		sql      string
		args     []any
		wantSQL  string
		wantArgs []any
	}{
		{
			name:     "converts $1 to ?",
			sql:      "SELECT * FROM users WHERE id = $1",
			args:     []any{42},
			wantSQL:  "SELECT * FROM users WHERE id = ?",
			wantArgs: []any{42},
		},
		{
			name:     "converts multiple parameters",
			sql:      "SELECT * FROM users WHERE id = $1 AND email = $2",
			args:     []any{42, "test@example.com"},
			wantSQL:  "SELECT * FROM users WHERE id = ? AND email = ?",
			wantArgs: []any{42, "test@example.com"},
		},
		{
			name:     "handles same parameter used twice",
			sql:      "SELECT * FROM users WHERE id = $1 OR parent_id = $1",
			args:     []any{42},
			wantSQL:  "SELECT * FROM users WHERE id = ? OR parent_id = ?",
			wantArgs: []any{42, 42},
		},
		{
			name:     "handles out of order parameters",
			sql:      "SELECT * FROM users WHERE name = $2 AND id = $1",
			args:     []any{42, "John"},
			wantSQL:  "SELECT * FROM users WHERE name = ? AND id = ?",
			wantArgs: []any{"John", 42},
		},
		{
			name:     "handles double-digit parameters",
			sql:      "INSERT INTO t (a,b,c,d,e,f,g,h,i,j,k) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)",
			args:     []any{1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11},
			wantSQL:  "INSERT INTO t (a,b,c,d,e,f,g,h,i,j,k) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
			wantArgs: []any{1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			gotSQL, gotArgs := convertSQL(tt.sql, tt.args)
			if gotSQL != tt.wantSQL {
				t.Errorf("convertSQL() SQL = %q, want %q", gotSQL, tt.wantSQL)
			}
			if !reflect.DeepEqual(gotArgs, tt.wantArgs) {
				t.Errorf("convertSQL() args = %v, want %v", gotArgs, tt.wantArgs)
			}
		})
	}
}

func TestConvertSQL_ANYClause(t *testing.T) {
	tests := []struct {
		name     string
		sql      string
		args     []any
		wantSQL  string
		wantArgs []any
	}{
		{
			name:     "converts = ANY($1) with int64 slice",
			sql:      "SELECT * FROM users WHERE id = ANY($1)",
			args:     []any{[]int64{1, 2, 3}},
			wantSQL:  "SELECT * FROM users WHERE id IN (?, ?, ?)",
			wantArgs: []any{int64(1), int64(2), int64(3)},
		},
		{
			name:     "converts = ANY($1) with string slice",
			sql:      "SELECT * FROM users WHERE email = ANY($1)",
			args:     []any{[]string{"a@test.com", "b@test.com"}},
			wantSQL:  "SELECT * FROM users WHERE email IN (?, ?)",
			wantArgs: []any{"a@test.com", "b@test.com"},
		},
		{
			name:     "converts empty int64 slice to IN (NULL)",
			sql:      "SELECT * FROM users WHERE id = ANY($1)",
			args:     []any{[]int64{}},
			wantSQL:  "SELECT * FROM users WHERE id IN (NULL)",
			wantArgs: []any{},
		},
		{
			name:     "converts empty string slice to IN (NULL)",
			sql:      "SELECT * FROM users WHERE email = ANY($1)",
			args:     []any{[]string{}},
			wantSQL:  "SELECT * FROM users WHERE email IN (NULL)",
			wantArgs: []any{},
		},
		{
			name:     "handles ANY with other parameters",
			sql:      "SELECT * FROM users WHERE active = $1 AND id = ANY($2)",
			args:     []any{true, []int64{1, 2}},
			wantSQL:  "SELECT * FROM users WHERE active = ? AND id IN (?, ?)",
			wantArgs: []any{true, int64(1), int64(2)},
		},
		{
			name:     "handles multiple ANY clauses",
			sql:      "SELECT * FROM users WHERE id = ANY($1) AND role = ANY($2)",
			args:     []any{[]int64{1, 2}, []string{"admin", "user"}},
			wantSQL:  "SELECT * FROM users WHERE id IN (?, ?) AND role IN (?, ?)",
			wantArgs: []any{int64(1), int64(2), "admin", "user"},
		},
		{
			name:     "handles ANY with spaces",
			sql:      "SELECT * FROM users WHERE id =  ANY(  $1  )",
			args:     []any{[]int64{1}},
			wantSQL:  "SELECT * FROM users WHERE id IN (?)",
			wantArgs: []any{int64(1)},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			gotSQL, gotArgs := convertSQL(tt.sql, tt.args)
			if gotSQL != tt.wantSQL {
				t.Errorf("convertSQL() SQL = %q, want %q", gotSQL, tt.wantSQL)
			}
			if !reflect.DeepEqual(gotArgs, tt.wantArgs) {
				t.Errorf("convertSQL() args = %v, want %v", gotArgs, tt.wantArgs)
			}
		})
	}
}

func TestConvertSQL_Functions(t *testing.T) {
	tests := []struct {
		name    string
		sql     string
		args    []any
		wantSQL string
	}{
		{
			name:    "converts NOW() to datetime('now')",
			sql:     "INSERT INTO users (created_at) VALUES (NOW())",
			args:    []any{},
			wantSQL: "INSERT INTO users (created_at) VALUES (datetime('now'))",
		},
		{
			name:    "converts now() lowercase to datetime('now')",
			sql:     "INSERT INTO users (created_at) VALUES (now())",
			args:    []any{},
			wantSQL: "INSERT INTO users (created_at) VALUES (datetime('now'))",
		},
		{
			name:    "converts ILIKE to LIKE",
			sql:     "SELECT * FROM users WHERE name ILIKE $1",
			args:    []any{"%john%"},
			wantSQL: "SELECT * FROM users WHERE name LIKE ?",
		},
		{
			name:    "converts ilike lowercase to LIKE",
			sql:     "SELECT * FROM users WHERE name ilike $1",
			args:    []any{"%john%"},
			wantSQL: "SELECT * FROM users WHERE name LIKE ?",
		},
		{
			name:    "handles multiple function conversions",
			sql:     "UPDATE users SET updated_at = NOW() WHERE name ILIKE $1",
			args:    []any{"%test%"},
			wantSQL: "UPDATE users SET updated_at = datetime('now') WHERE name LIKE ?",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			gotSQL, _ := convertSQL(tt.sql, tt.args)
			if gotSQL != tt.wantSQL {
				t.Errorf("convertSQL() SQL = %q, want %q", gotSQL, tt.wantSQL)
			}
		})
	}
}

func TestConvertSQL_ComplexQueries(t *testing.T) {
	tests := []struct {
		name     string
		sql      string
		args     []any
		wantSQL  string
		wantArgs []any
	}{
		{
			name: "complex query with multiple features",
			sql: `UPDATE users SET updated_at = NOW()
				  WHERE id = $1 AND role = ANY($2) AND name ILIKE $3`,
			args: []any{42, []string{"admin", "user"}, "%john%"},
			wantSQL: `UPDATE users SET updated_at = datetime('now')
				  WHERE id = ? AND role IN (?, ?) AND name LIKE ?`,
			wantArgs: []any{42, "admin", "user", "%john%"},
		},
		{
			name:     "query with no placeholders",
			sql:      "SELECT * FROM users",
			args:     []any{},
			wantSQL:  "SELECT * FROM users",
			wantArgs: []any{},
		},
		{
			name:     "preserves dollar sign not followed by number",
			sql:      "SELECT * FROM users WHERE salary > $USD",
			args:     []any{},
			wantSQL:  "SELECT * FROM users WHERE salary > $USD",
			wantArgs: []any{},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			gotSQL, gotArgs := convertSQL(tt.sql, tt.args)
			if gotSQL != tt.wantSQL {
				t.Errorf("convertSQL() SQL = %q, want %q", gotSQL, tt.wantSQL)
			}
			if len(tt.wantArgs) > 0 && !reflect.DeepEqual(gotArgs, tt.wantArgs) {
				t.Errorf("convertSQL() args = %v, want %v", gotArgs, tt.wantArgs)
			}
		})
	}
}

func TestConvertArgs(t *testing.T) {
	now := time.Now()

	tests := []struct {
		name     string
		args     []any
		wantArgs []any
	}{
		{
			name:     "converts time.Time to RFC3339 string",
			args:     []any{now},
			wantArgs: []any{now.Format(time.RFC3339)},
		},
		{
			name:     "converts *time.Time to RFC3339 string",
			args:     []any{&now},
			wantArgs: []any{now.Format(time.RFC3339)},
		},
		{
			name:     "converts nil *time.Time to nil",
			args:     []any{(*time.Time)(nil)},
			wantArgs: []any{nil},
		},
		{
			name:     "converts bool true to 1",
			args:     []any{true},
			wantArgs: []any{1},
		},
		{
			name:     "converts bool false to 0",
			args:     []any{false},
			wantArgs: []any{0},
		},
		{
			name:     "converts []int64 to array string",
			args:     []any{[]int64{1, 2, 3}},
			wantArgs: []any{"{1,2,3}"},
		},
		{
			name:     "converts []string to array string",
			args:     []any{[]string{"a", "b", "c"}},
			wantArgs: []any{"{a,b,c}"},
		},
		{
			name:     "converts nil []int64 to nil",
			args:     []any{([]int64)(nil)},
			wantArgs: []any{nil},
		},
		{
			name:     "passes through other types unchanged",
			args:     []any{42, "hello", 3.14},
			wantArgs: []any{42, "hello", 3.14},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			gotArgs := convertArgs(tt.args)
			if !reflect.DeepEqual(gotArgs, tt.wantArgs) {
				t.Errorf("convertArgs() = %v, want %v", gotArgs, tt.wantArgs)
			}
		})
	}
}

func TestScanTime(t *testing.T) {
	tests := []struct {
		name    string
		src     any
		wantErr bool
	}{
		{
			name:    "parses RFC3339 format",
			src:     "2024-01-15T10:30:00Z",
			wantErr: false,
		},
		{
			name:    "parses date only format",
			src:     "2024-01-15",
			wantErr: false,
		},
		{
			name:    "parses datetime with space format",
			src:     "2024-01-15 10:30:00",
			wantErr: false,
		},
		{
			name:    "handles time.Time directly",
			src:     time.Now(),
			wantErr: false,
		},
		{
			name:    "returns error for invalid format",
			src:     "invalid-date",
			wantErr: true,
		},
		{
			name:    "returns error for unsupported type",
			src:     12345,
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var dest time.Time
			err := scanTime(tt.src, &dest)
			if (err != nil) != tt.wantErr {
				t.Errorf("scanTime() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestScanBool(t *testing.T) {
	tests := []struct {
		name    string
		src     any
		want    bool
		wantErr bool
	}{
		{name: "true from bool", src: true, want: true, wantErr: false},
		{name: "false from bool", src: false, want: false, wantErr: false},
		{name: "true from int64 1", src: int64(1), want: true, wantErr: false},
		{name: "false from int64 0", src: int64(0), want: false, wantErr: false},
		{name: "true from int 1", src: 1, want: true, wantErr: false},
		{name: "false from int 0", src: 0, want: false, wantErr: false},
		{name: "true from string '1'", src: "1", want: true, wantErr: false},
		{name: "true from string 'true'", src: "true", want: true, wantErr: false},
		{name: "true from string 'TRUE'", src: "TRUE", want: true, wantErr: false},
		{name: "false from string '0'", src: "0", want: false, wantErr: false},
		{name: "error from float", src: 1.5, wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var dest bool
			err := scanBool(tt.src, &dest)
			if (err != nil) != tt.wantErr {
				t.Errorf("scanBool() error = %v, wantErr %v", err, tt.wantErr)
			}
			if !tt.wantErr && dest != tt.want {
				t.Errorf("scanBool() = %v, want %v", dest, tt.want)
			}
		})
	}
}

func TestScanInt64(t *testing.T) {
	tests := []struct {
		name    string
		src     any
		want    int64
		wantErr bool
	}{
		{name: "from int64", src: int64(42), want: 42, wantErr: false},
		{name: "from int", src: 42, want: 42, wantErr: false},
		{name: "from float64", src: 42.0, want: 42, wantErr: false},
		{name: "from string", src: "42", want: 42, wantErr: false},
		{name: "error from invalid string", src: "not-a-number", wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var dest int64
			err := scanInt64(tt.src, &dest)
			if (err != nil) != tt.wantErr {
				t.Errorf("scanInt64() error = %v, wantErr %v", err, tt.wantErr)
			}
			if !tt.wantErr && dest != tt.want {
				t.Errorf("scanInt64() = %v, want %v", dest, tt.want)
			}
		})
	}
}

func TestScanInt64Slice(t *testing.T) {
	tests := []struct {
		name    string
		src     any
		want    []int64
		wantErr bool
	}{
		{name: "from PostgreSQL array string", src: "{1,2,3}", want: []int64{1, 2, 3}, wantErr: false},
		{name: "from empty array", src: "{}", want: nil, wantErr: false},
		{name: "from empty string", src: "", want: nil, wantErr: false},
		{name: "from nil", src: nil, want: nil, wantErr: false},
		{name: "error from unsupported type", src: 123, wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var dest []int64
			err := scanInt64Slice(tt.src, &dest)
			if (err != nil) != tt.wantErr {
				t.Errorf("scanInt64Slice() error = %v, wantErr %v", err, tt.wantErr)
			}
			if !tt.wantErr && !reflect.DeepEqual(dest, tt.want) {
				t.Errorf("scanInt64Slice() = %v, want %v", dest, tt.want)
			}
		})
	}
}

func TestScanStringSlice(t *testing.T) {
	tests := []struct {
		name    string
		src     any
		want    []string
		wantErr bool
	}{
		{name: "from PostgreSQL array string", src: "{a,b,c}", want: []string{"a", "b", "c"}, wantErr: false},
		{name: "from empty array", src: "{}", want: nil, wantErr: false},
		{name: "from empty string", src: "", want: nil, wantErr: false},
		{name: "from nil", src: nil, want: nil, wantErr: false},
		{name: "error from unsupported type", src: 123, wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var dest []string
			err := scanStringSlice(tt.src, &dest)
			if (err != nil) != tt.wantErr {
				t.Errorf("scanStringSlice() error = %v, wantErr %v", err, tt.wantErr)
			}
			if !tt.wantErr && !reflect.DeepEqual(dest, tt.want) {
				t.Errorf("scanStringSlice() = %v, want %v", dest, tt.want)
			}
		})
	}
}
