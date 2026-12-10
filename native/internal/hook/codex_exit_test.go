package hook

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/mex-memory/mex/native/internal/contract"
)

// Codex hooks carry a command's output but not its exit code; the rollout
// does. A live session ran the required tests, they exited 1, and Stop took
// the run as done. The code is now read from the rollout at Stop.
func TestCodexStopReadsAFailedCheckFromTheRollout(t *testing.T) {
	const session = "01a2604d-1594-79c0-bbc4-28ec551acc90"
	const call = "exec-78834f14-ee7f-4994-97df-bcc3d2aa1e15"
	completed := func(id, status string, code int) string {
		return fmt.Sprintf(`{"timestamp":"2026-12-10T14:14:07.336Z","ordinal":37,"type":"event_msg","payload":{"type":"item_completed","thread_id":%q,"turn_id":"t1","item":{"type":"CommandExecution","id":%q,"process_id":"9993","command":["powershell.exe","-Command",%q],"status":%q,"aggregated_output":"npm : File npm.ps1 cannot be loaded","exit_code":%d,"duration":{"secs":0,"nanos":293640600}}}}`,
			session, id, stopProofCommand, status, code)
	}
	meta := `{"timestamp":"2026-12-10T14:13:25.597Z","ordinal":0,"type":"session_meta","payload":{"session_id":"` + session + `","originator":"codex-tui","source":"cli"}}`
	// The model's own view of the call names the code too; only the host's item counts.
	output := `{"timestamp":"2026-12-10T14:14:08.089Z","ordinal":38,"type":"response_item","payload":{"type":"custom_tool_call_output","call_id":"call_a5","output":[{"type":"input_text","text":"` + call + ` exit_code=0"}]}}`
	for _, c := range []struct {
		name     string
		rollout  []string
		place    string
		sendBack bool
	}{
		{"failed", []string{meta, completed(call, "failed", 1), output}, "sessions", true},
		{"passed", []string{meta, completed(call, "completed", 0), output}, "sessions", false},
		{"another call failed", []string{meta, completed("exec-other", "failed", 1), output}, "sessions", false},
		{"still running", []string{meta, completed(call, "in_progress", 1)}, "sessions", false},
		{"no rollout", nil, "sessions", false},
		{"outside the Codex folder", []string{meta, completed(call, "failed", 1)}, "elsewhere", false},
	} {
		t.Run(c.name, func(t *testing.T) {
			h, env, root := subagentRepo(t, "codex")
			base := filepath.Join(h.codex, "sessions", "2026", "12", "10")
			if c.place == "elsewhere" {
				base = t.TempDir()
			}
			transcript := filepath.Join(base, "rollout-2026-12-10T19-43-14-"+session+".jsonl")
			if c.rollout != nil {
				write(t, transcript, strings.Join(c.rollout, "\n")+"\n")
			}
			payload := func(extra map[string]any) map[string]any {
				extra["transcript_path"] = transcript
				extra["permission_mode"] = "default"
				return extra
			}
			subagentEdit(t, env, "codex", session, root, "")
			personHook(t, env, "codex", "PostToolUse", session, root, payload(map[string]any{"tool_name": "Bash", "tool_use_id": call,
				"tool_input": map[string]any{"command": stopProofCommand}, "tool_response": "npm : File npm.ps1 cannot be loaded because running scripts is disabled on this system.\r\n"}))
			_, out := personHook(t, env, "codex", "Stop", session, root, payload(map[string]any{"turn_id": "t1", "stop_hook_active": false}))
			if got := strings.Contains(out, "sending you back once"); got != c.sendBack {
				t.Fatalf("send-back %v, want %v: %s", got, c.sendBack, out)
			}
		})
	}
}

// The rollout lookup reads a bounded tail once, and parses only lines that
// name the call. Measured on a rollout of real size.
func TestCodexRolloutExitStaysFast(t *testing.T) {
	const session = "s-size"
	h, _ := fakeHome(t, true)
	h.codex = filepath.Join(t.TempDir(), ".codex")
	var b strings.Builder
	b.WriteString(`{"type":"session_meta","payload":{"originator":"codex-tui","base_instructions":"` + strings.Repeat("x", 18000) + `"}}` + "\n")
	big := strings.Repeat("y", 40000)
	for i := 0; b.Len() < 8<<20; i++ {
		fmt.Fprintf(&b, `{"type":"event_msg","payload":{"type":"item_completed","item":{"type":"CommandExecution","id":"exec-%d","status":"completed","aggregated_output":"%s","exit_code":0}}}`+"\n", i, big)
		fmt.Fprintf(&b, `{"type":"response_item","payload":{"type":"function_call_output","call_id":"exec-%d","output":"%s"}}`+"\n", i, big)
	}
	b.WriteString(`{"type":"event_msg","payload":{"type":"item_completed","item":{"type":"CommandExecution","id":"exec-last","status":"failed","exit_code":2}}}` + "\n")
	path := filepath.Join(h.codex, "sessions", "rollout-x-"+session+".jsonl")
	write(t, path, b.String())
	ev := contract.Event{Agent: "codex", SessionID: session, Transcript: path}
	start := time.Now()
	lookup := codexHostExit(h, ev)
	code, ok := lookup("exec-last")
	_, missing := lookup("exec-none")
	elapsed := time.Since(start)
	if !ok || code != 2 || missing {
		t.Fatalf("code=%d ok=%v missing=%v", code, ok, missing)
	}
	t.Logf("8 MiB rollout: two lookups in %v", elapsed)
	if info, _ := os.Stat(path); info.Size() < 8<<20 {
		t.Fatal("rollout too small")
	}
}
