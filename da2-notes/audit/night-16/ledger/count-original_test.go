package record

import (
	"strings"
	"testing"
)

func TestStartupRepeatedDeliveryAvoidsUnchangedEpochWrites(t *testing.T) {
	h, err := openHooks(testLocation(t), testBudget)
	if err != nil {
		t.Fatal(err)
	}
	defer h.Close()
	if _, err := h.db.Exec("CREATE TEMP TABLE updates(n INTEGER); CREATE TEMP TRIGGER count_updates BEFORE UPDATE ON epochs BEGIN INSERT INTO updates VALUES(1); END"); err != nil {
		t.Fatal(err)
	}
	req := deliveryRequest()
	req.Reason, req.OnceEntry = "startup", "mex:start-brief"
	req.Candidates = []DeliveryCandidate{{EntryID: req.OnceEntry, Moment: "start-brief", Form: "one-line", Action: "given", Tokens: 75}}
	for i := 0; i < 3; i++ {
		want := 0
		if i == 0 {
			want = 1
		}
		if res, err := h.CheckAndMark(req); err != nil || res.Epoch.TokensSent != 75 || len(res.Receipts) != want {
			t.Fatalf("start %d: %+v, %v", i, res, err)
		}
	}
	req.Reason, req.OnceEntry, req.Candidates = "", "", nil
	req.Commands = []string{strings.Repeat("a", 64)}
	if _, err := h.CheckAndMark(req); err != nil {
		t.Fatal(err)
	}
	var writes int
	if err := h.db.QueryRow("SELECT count(*) FROM updates").Scan(&writes); err != nil || writes != 1 {
		t.Fatalf("%d epoch updates for one start, two repeats and a successful command: %v", writes, err)
	}
}

