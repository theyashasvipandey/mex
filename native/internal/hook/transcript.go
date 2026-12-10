package hook

import (
	"bytes"
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"sync"

	"github.com/mex-memory/mex/native/internal/contract"
)

// transcriptPart reads at most limit bytes of this session's own host
// transcript under directory: its start (head) or its whole last lines.
// Anything unexpected reads nothing.
func transcriptPart(directory string, ev contract.Event, limit int64, head bool) ([]byte, bool) {
	path := ev.Transcript
	name := filepath.Base(path)
	if directory == "" || !filepath.IsAbs(path) || safeName(ev.SessionID) != ev.SessionID ||
		(ev.Agent == "claude-code" && name != ev.SessionID+".jsonl") ||
		(ev.Agent == "codex" && !strings.HasSuffix(name, "-"+ev.SessionID+".jsonl")) {
		return nil, false
	}
	rel, err := filepath.Rel(directory, path)
	if err != nil {
		return nil, false
	}
	root, err := os.OpenRoot(directory)
	if err != nil {
		return nil, false
	}
	defer root.Close()
	expected, err := root.Lstat(rel)
	if err != nil || !expected.Mode().IsRegular() || expected.Size() == 0 {
		return nil, false
	}
	f, err := root.Open(rel)
	if err != nil {
		return nil, false
	}
	defer f.Close()
	if info, err := f.Stat(); err != nil || !os.SameFile(expected, info) || info.Size() != expected.Size() {
		return nil, false
	}
	offset := max(int64(0), expected.Size()-limit)
	if head {
		offset = 0
	}
	part := make([]byte, min(limit, expected.Size()))
	n, err := f.ReadAt(part, offset)
	if err != nil && n != len(part) {
		return nil, false
	}
	if !head && offset > 0 {
		first := bytes.IndexByte(part, '\n')
		if first < 0 {
			return nil, false
		}
		part = part[first+1:]
	}
	return part, true
}

// codexExitTail bounds the rollout read at Stop. A turn's commands sit at
// the end; one further back stays unknown, as it was before.
const codexExitTail = 2 << 20

// codexHostExit reads a command's exit code from the Codex rollout. The hook
// payload has none; the rollout's item_completed event for the call has it,
// and it is written before the PostToolUse hook runs. The tail is read once,
// and only when a check asks.
func codexHostExit(h home, ev contract.Event) func(string) (int, bool) {
	if ev.Agent != "codex" || ev.Transcript == "" || h.codex == "" {
		return nil
	}
	tail := sync.OnceValue(func() []byte {
		part, _ := transcriptPart(filepath.Join(h.codex, "sessions"), ev, codexExitTail, false)
		return part
	})
	type found struct {
		code int
		ok   bool
	}
	seen := map[string]found{}
	return func(callID string) (int, bool) {
		if f, done := seen[callID]; done {
			return f.code, f.ok
		}
		code, ok := rolloutExit(tail(), callID)
		seen[callID] = found{code, ok}
		return code, ok
	}
}

var commandExecution = []byte(`"CommandExecution"`)

// rolloutExit finds the call's finished command, newest first. A line is
// parsed only when it names both the item type and the call.
func rolloutExit(tail []byte, callID string) (int, bool) {
	if callID == "" || len(tail) == 0 {
		return 0, false
	}
	id, _ := json.Marshal(callID)
	for len(tail) > 0 {
		start := bytes.LastIndexByte(tail[:len(tail)-1], '\n') + 1
		line := tail[start:]
		tail = tail[:start]
		if !bytes.Contains(line, id) || !bytes.Contains(line, commandExecution) {
			continue
		}
		var row struct {
			Type    string `json:"type"`
			Payload struct {
				Type string `json:"type"`
				Item struct {
					Type     string `json:"type"`
					ID       string `json:"id"`
					Status   string `json:"status"`
					ExitCode *int   `json:"exit_code"`
				} `json:"item"`
			} `json:"payload"`
		}
		if json.Unmarshal(line, &row) != nil {
			continue
		}
		item := row.Payload.Item
		if row.Type != "event_msg" || row.Payload.Type != "item_completed" || item.Type != "CommandExecution" ||
			item.ID != callID || item.ExitCode == nil || (item.Status != "completed" && item.Status != "failed") {
			continue
		}
		return *item.ExitCode, true
	}
	return 0, false
}
