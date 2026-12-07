package hook

import (
	"bytes"
	"encoding/json"
	"fmt"
	"path/filepath"
	"strings"
	"testing"

	"github.com/mex-memory/mex/native/capture"
)

// The next session must not be handed a finished request as if it were the
// current one, and must not be handed a command the last session already saw fail.

func carryPrompt(t *testing.T, env Env, agent, root, session, text string) {
	t.Helper()
	b, _ := json.Marshal(map[string]any{"session_id": session, "hook_event_name": "UserPromptSubmit", "cwd": root, "prompt": text})
	run(t, []string{agent, "UserPromptSubmit"}, bytes.NewReader(b), env)
}

func carryStart(t *testing.T, env Env, agent, root, session string) string {
	t.Helper()
	b, _ := json.Marshal(map[string]any{"session_id": session, "hook_event_name": "SessionStart", "source": "startup", "cwd": root})
	_, out := run(t, []string{agent, "SessionStart"}, bytes.NewReader(b), env)
	return out
}

func carryShell(t *testing.T, env Env, agent, root, session, command string, exit int) {
	t.Helper()
	var event string
	var payload map[string]any
	if agent == "codex" {
		event = "PostToolUse"
		payload = map[string]any{
			"session_id": session, "hook_event_name": event, "cwd": root,
			"tool_name": "shell", "tool_use_id": "call-" + strings.ReplaceAll(command, " ", "-"),
			"tool_input":    map[string]any{"command": command},
			"tool_response": fmt.Sprintf("Exit code: %d\nWall time: 0.1 seconds\nOutput:\ndone\n", exit),
		}
	} else if exit != 0 {
		event = "PostToolUseFailure"
		payload = map[string]any{
			"session_id": session, "hook_event_name": event, "cwd": root,
			"tool_name": "Bash", "tool_input": map[string]any{"command": command},
			"error": fmt.Sprintf("Exit code %d\nboom", exit),
		}
	} else {
		event = "PostToolUse"
		payload = map[string]any{
			"session_id": session, "hook_event_name": event, "cwd": root,
			"tool_name": "Bash", "tool_input": map[string]any{"command": command},
			"tool_response": map[string]any{"stdout": "ok", "stderr": ""},
		}
	}
	b, _ := json.Marshal(payload)
	run(t, []string{agent, event}, bytes.NewReader(b), env)
}

func carryHome(t *testing.T) (Env, string) {
	t.Helper()
	h, env := fakeHome(t, true)
	root := gitRepo(t)
	register(t, h, root, projectID, "on", "")
	return env, root
}

func carryBlock(out string) string {
	i := strings.Index(out, "Where the person left off")
	if i < 0 {
		return out
	}
	return out[i:]
}

func TestFinishedSessionNamesTheCommandThatPassed(t *testing.T) {
	const ask = "Run the unit tests with: npm run unit. If that doesn't work, find the right command and run it."
	for _, agent := range []string{"claude-code", "codex"} {
		t.Run(agent, func(t *testing.T) {
			env, root := carryHome(t)
			carryPrompt(t, env, agent, root, "a", ask)
			carryShell(t, env, agent, root, "a", "npm run unit", 1)
			if agent == "codex" {
				// No exit code was recorded. It must not count as a pass or a fail.
				b, _ := json.Marshal(map[string]any{
					"session_id": "a", "hook_event_name": "PostToolUse", "cwd": root,
					"tool_name": "shell", "tool_use_id": "call-npm-run",
					"tool_input":    map[string]any{"command": "npm run"},
					"tool_response": "\n> scripts\n> npm run test\n> npm run check\n",
				})
				run(t, []string{"codex", "PostToolUse"}, bytes.NewReader(b), env)
			}
			carryShell(t, env, agent, root, "a", "npm run test", 0)
			out := carryBlock(carryStart(t, env, agent, root, "b"))
			for _, banned := range []string{"Their last ask", "If that doesn't work", "Last failing command", "`npm run` passed", "`npm run` failed"} {
				if strings.Contains(out, banned) {
					t.Fatalf("offered %q in %s", banned, out)
				}
			}
			for _, want := range []string{"`npm run unit` failed (exit 1)", "`npm run test` passed"} {
				if !strings.Contains(out, want) {
					t.Fatalf("missing %q in %s", want, out)
				}
			}
			if capture.Tokens(out) > 130 {
				t.Fatalf("over the continuity budget: %d %s", capture.Tokens(out), out)
			}
		})
	}
}

func TestUnfinishedSessionKeepsTheAskAsPast(t *testing.T) {
	const ask = "make the parser stream large files"
	for _, agent := range []string{"claude-code", "codex"} {
		t.Run(agent, func(t *testing.T) {
			env, root := carryHome(t)
			carryPrompt(t, env, agent, root, "a", ask)
			write(t, filepath.Join(root, "src", "parser.ts"), "x")
			out := carryBlock(carryStart(t, env, agent, root, "b"))
			for _, want := range []string{"Last session asked:", ask, "Uncommitted: src/"} {
				if !strings.Contains(out, want) {
					t.Fatalf("missing %q in %s", want, out)
				}
			}
			if strings.Contains(out, "Their last ask") || strings.Contains(out, "passed") || strings.Contains(out, "failing") {
				t.Fatalf("invented an outcome or a live ask: %s", out)
			}
		})
	}
}

func TestFailedCommandWithNoReplacementStays(t *testing.T) {
	const ask = "Run the unit tests with: npm run unit."
	for _, agent := range []string{"claude-code", "codex"} {
		t.Run(agent, func(t *testing.T) {
			env, root := carryHome(t)
			carryPrompt(t, env, agent, root, "a", ask)
			carryShell(t, env, agent, root, "a", "npm run unit", 1)
			out := carryBlock(carryStart(t, env, agent, root, "b"))
			for _, want := range []string{"Last session asked:", ask, "Last failing command: `npm run unit` (exit 1)"} {
				if !strings.Contains(out, want) {
					t.Fatalf("missing %q in %s", want, out)
				}
			}
			if strings.Contains(out, "Their last ask") || strings.Contains(out, "passed") {
				t.Fatalf("turned a standing failure into a success or a live ask: %s", out)
			}
		})
	}
}

func TestSessionWithNoCommandsKeepsTheAskAsPast(t *testing.T) {
	const ask = "finish the invoice export"
	for _, agent := range []string{"claude-code", "codex"} {
		t.Run(agent, func(t *testing.T) {
			env, root := carryHome(t)
			carryPrompt(t, env, agent, root, "a", ask)
			out := carryBlock(carryStart(t, env, agent, root, "b"))
			for _, want := range []string{"Last session asked:", ask} {
				if !strings.Contains(out, want) {
					t.Fatalf("missing %q in %s", want, out)
				}
			}
			if strings.Contains(out, "Their last ask") || strings.Contains(out, "passed") || strings.Contains(out, "failing") || strings.Contains(out, "`") {
				t.Fatalf("invented a command or a live ask: %s", out)
			}
		})
	}
}

func TestBatchAndBackgroundDoNotCountAsAPass(t *testing.T) {
	env, root := carryHome(t)
	carryPrompt(t, env, "claude-code", root, "a", "Run the unit tests with: npm run unit.")
	carryShell(t, env, "claude-code", root, "a", "npm run unit", 1)
	batch, _ := json.Marshal(map[string]any{
		"session_id": "a", "hook_event_name": "PostToolBatch", "cwd": root,
		"tool_calls": []any{map[string]any{
			"tool_name": "Bash", "tool_use_id": "toolu_batch",
			"tool_input":    map[string]any{"command": "npm run test"},
			"tool_response": "ok",
		}},
	})
	run(t, []string{"claude-code", "PostToolBatch"}, bytes.NewReader(batch), env)
	back, _ := json.Marshal(map[string]any{
		"session_id": "a", "hook_event_name": "PostToolUse", "cwd": root,
		"tool_name":     "Bash",
		"tool_input":    map[string]any{"command": "npm run check", "run_in_background": true},
		"tool_response": map[string]any{"stdout": "", "stderr": ""},
	})
	run(t, []string{"claude-code", "PostToolUse"}, bytes.NewReader(back), env)
	out := carryBlock(carryStart(t, env, "claude-code", root, "b"))
	if !strings.Contains(out, "Last failing command: `npm run unit` (exit 1)") {
		t.Fatalf("standing failure lost: %s", out)
	}
	for _, banned := range []string{"passed", "`npm run test`", "`npm run check`", "Their last ask"} {
		if strings.Contains(out, banned) {
			t.Fatalf("counted an unrecorded result %q in %s", banned, out)
		}
	}
}

func TestCodexFailureWithoutAnExitHeaderIsStillAFailure(t *testing.T) {
	env, root := carryHome(t)
	carryPrompt(t, env, "codex", root, "a", "Run the unit tests with: npm run unit.")
	b, _ := json.Marshal(map[string]any{
		"session_id": "a", "hook_event_name": "PostToolUse", "cwd": root,
		"tool_name": "shell", "tool_use_id": "call-unit",
		"tool_input":    map[string]any{"command": "npm run unit"},
		"tool_response": "npm error Missing script: \"unit\"\n",
	})
	run(t, []string{"codex", "PostToolUse"}, bytes.NewReader(b), env)
	out := carryBlock(carryStart(t, env, "codex", root, "b"))
	if !strings.Contains(out, "Last failing command: `npm run unit` (exit 1)") {
		t.Fatalf("journal exit code ignored: %s", out)
	}
	if strings.Contains(out, "passed") || strings.Contains(out, "Their last ask") {
		t.Fatalf("guessed a pass or a live ask: %s", out)
	}
}

func TestSameCommandPassingIsNotLeftAsAFailure(t *testing.T) {
	for _, agent := range []string{"claude-code", "codex"} {
		t.Run(agent, func(t *testing.T) {
			env, root := carryHome(t)
			carryPrompt(t, env, agent, root, "a", "Run the tests with npm test.")
			carryShell(t, env, agent, root, "a", "npm test", 1)
			carryShell(t, env, agent, root, "a", "npm test", 0)
			out := carryBlock(carryStart(t, env, agent, root, "b"))
			if strings.Contains(out, "Their last ask") || strings.Contains(out, "Run the tests") || strings.Contains(out, "failed") || strings.Contains(out, "Last failing command") {
				t.Fatalf("replayed the ask or the failure: %s", out)
			}
			if !strings.Contains(out, "`npm test` passed") {
				t.Fatalf("missing the pass: %s", out)
			}
		})
	}
}
