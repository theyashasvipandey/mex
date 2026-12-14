package record

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"testing"
)

// Return a deadline in place of a successful COMMIT, as a driver may do
// when its cancellation watcher wins the race with returning the result.
type lateCommitConnection struct{ driver.Conn }

func (c lateCommitConnection) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {
	result, err := c.Conn.(driver.ExecerContext).ExecContext(ctx, query, args)
	if err == nil && query == "COMMIT" {
		return nil, context.DeadlineExceeded
	}
	return result, err
}

type deadlineConnection struct {
	source driver.Driver
	dsn    string
}

func (c deadlineConnection) Driver() driver.Driver { return c.source }
func (c deadlineConnection) Connect(context.Context) (driver.Conn, error) {
	conn, err := c.source.Open(c.dsn)
	if err != nil {
		return nil, err
	}
	return lateCommitConnection{conn}, nil
}

func TestDeliveryCommitTimeoutAfterSuccessReturnsAllReceipts(t *testing.T) {
	location := testLocation(t)
	h, err := openHooks(location, testBudget)
	if err != nil {
		t.Fatal(err)
	}
	defer h.Close()
	uri, err := databaseURI(location.Hooks)
	if err != nil {
		t.Fatal(err)
	}
	original := h.db
	h.db = sql.OpenDB(deadlineConnection{original.Driver(), uri.String()})
	h.db.SetMaxOpenConns(1)
	defer func() { h.db.Close(); h.db = original }()
	req := deliveryRequest()
	req.Candidates = req.Candidates[:1]
	req.Budget = 3000
	for i := 1; i < 13; i++ {
		c := req.Candidates[0]
		c.EntryID += string(rune('a' + i))
		req.Candidates = append(req.Candidates, c)
	}
	result, err := h.CheckAndMark(req)
	if err != nil {
		t.Fatal(err)
	}
	if len(result.Receipts) != len(req.Candidates) {
		t.Fatalf("got %d receipts", len(result.Receipts))
	}
	for _, r := range result.Receipts {
		var action string
		if err := original.QueryRow("SELECT action FROM deliveries WHERE id=?", r.ID).Scan(&action); err != nil || action != "given" {
			t.Fatalf("receipt missing or not given: %s %v", action, err)
		}
	}
}

func TestDeliveryCommitDeadlineRequiresDurableReceipt(t *testing.T) {
	// Simulate both sides of the driver's cancellation race. An open
	// transaction can see its own rows even if the write will roll back.
	for _, tc := range []struct {
		name, finish, block string
		err                 error
		want                bool
	}{
		{"late deadline", "COMMIT", "block", context.DeadlineExceeded, true},
		{"still open", "", "block", context.DeadlineExceeded, false},
		{"rolled back", "ROLLBACK", "block", context.DeadlineExceeded, false},
		{"different block", "COMMIT", "different", context.DeadlineExceeded, false},
		{"other error", "COMMIT", "block", errors.New("write failed"), false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			h, err := openHooks(testLocation(t), testBudget)
			if err != nil {
				t.Fatal(err)
			}
			defer h.Close()
			ctx := context.Background()
			c, err := h.db.Conn(ctx)
			if err != nil {
				t.Fatal(err)
			}
			defer c.Close()
			defer c.ExecContext(ctx, "ROLLBACK")
			exec := func(query string) {
				if _, err := c.ExecContext(ctx, query); err != nil {
					t.Fatal(err)
				}
			}
			exec("CREATE TEMP TABLE deliveries(id TEXT PRIMARY KEY, block_id TEXT)")
			exec("BEGIN IMMEDIATE")
			exec("INSERT INTO deliveries VALUES('receipt','block')")
			if tc.finish != "" {
				exec(tc.finish)
			}
			if confirmedDelivery(c, nil, tc.err) {
				t.Fatal("empty receipt list confirmed")
			}
			if got := confirmedDelivery(c, []Receipt{{ID: "receipt", BlockID: tc.block}}, tc.err); got != tc.want {
				t.Fatalf("confirmed = %v, want %v", got, tc.want)
			}
		})
	}
}
