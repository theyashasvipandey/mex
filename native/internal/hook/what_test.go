package hook

import (
	"encoding/json"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/mex-memory/mex/native/internal/contract"
	localrecord "github.com/mex-memory/mex/native/record"
)

func TestWhatConsumesOnlyExactTypedMainPrompt(t *testing.T) {
	for _, tc := range []struct {
		text  string
		typed bool
		sub   string
		want  bool
	}{{" MEX WHAT ", true, "", true}, {"mex what", false, "", false}, {"mex what", true, "child", false}, {"please mex what", true, "", false}} {
		ev := contract.Event{Kind: contract.Prompt, SessionID: "s", AgentID: tc.sub, Prompt: &contract.PromptIn{Text: tc.text, Typed: tc.typed}}
		if whatPrompt(ev) != tc.want {
			t.Fatal(tc)
		}
	}
}

func TestWhatPromptHasNoModelContext(t *testing.T) {
	h, _ := fakeHome(t, true)
	root := repo(t, t.TempDir())
	register(t, h, root, projectID, "on", "")
	payload, _ := json.Marshal(map[string]string{"session_id": "s", "cwd": root, "prompt": " MEX WHAT "})
	out := string(handle("claude-code", "UserPromptSubmit", payload, true, h, time.Now()))
	if !strings.Contains(out, `"decision":"block"`) || !strings.Contains(out, `"reason":"MEX · This session gave`) || strings.Contains(out, "additionalContext") {
		t.Fatal(out)
	}
	summary, err := localrecord.ReadWhat(filepath.Join(h.mex, "hooks.db"), "s", projectID, root)
	if err != nil || summary.Gave != 0 {
		t.Fatal(summary, err)
	}
}

func TestWhatPersonLineUsesSingularAndPlural(t *testing.T) {
	for _, tc := range []struct {
		summary localrecord.WhatSummary
		want    string
	}{
		{localrecord.WhatSummary{Gave: 1, Withheld: 1, Replaced: 1}, "This session gave 1 item, withheld 1 and shortened 1 output"},
		{localrecord.WhatSummary{Partial: true, Gave: 0, Withheld: 2, Replaced: 3}, "This session gave at least 0 items, withheld at least 2 and shortened at least 3 outputs"},
	} {
		if got := whatPersonLine(tc.summary); got != tc.want {
			t.Fatalf("got %q, want %q", got, tc.want)
		}
	}
}

func TestWhatSummaryLineUsesSingularAndPlural(t *testing.T) {
	for _, tc := range []struct {
		count          int
		items, outputs string
	}{
		{1, "gave 1 item ·", "replaced 1 long output ·"},
		{2, "gave 2 items ·", "replaced 2 long outputs ·"},
	} {
		got := (localrecord.WhatSummary{Gave: tc.count, Replaced: tc.count}).Line()
		if !strings.Contains(got, tc.items) || !strings.Contains(got, tc.outputs) {
			t.Fatal(got)
		}
	}
}
