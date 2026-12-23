package delivery

import (
	"github.com/mex-memory/mex/native/delivery/entries"
	"github.com/mex-memory/mex/native/internal/contract"
	"testing"
)

func TestInspectionControls(t *testing.T) {
	const separate = "Describe how the firstInvoiceDate computes the earliest available business day. Do not change the rebate policy."
	const claim = "Keep rebate calculations independent from invoice totals."
	for _, c := range []struct {
		name, prompt, mode string
		deferRead          bool
	}{
		{"scope", separate, "", true},
		{"sole practice sentinel", separate, "unchecked", true},
		{"warm cannot distinguish", separate, "light", false},
		{"unknown practice metadata", separate, "practice", false},
		{"followed", separate, "followed", false},
		{"confirmed", separate, "confirmed", false},
		{"team", separate, "team", false},
		{"file", separate, "exact", false},
		{"pattern", separate, "pattern", false},
		{"context", separate, "edit", false},
		{"subagent", separate, "subagent", false},
		{"empty", separate, "empty", false},
		{"no question", "Change the payment calendar formula for estimated dates. Leave rebate calculations alone.", "", false},
		{"direct", "Explain why rebate balances can increase after settlement. Do not change the rebate policy.", "", false},
		{"one word", "Explain when totals appear on the monthly payroll ledger. Do not change the rebate policy.", "", false},
		{"explicit API", "Trace how ledgerForCustomer selects a region from the payment calendar. Leave the rebate policy unchanged.", "api", false},
		{"paired terms", "Describe how readInvoiceTotals locates the correct tax code. Leave the rebate policy unchanged.", "", false},
		{"two instructions", "Describe how the payment calendar computes the earliest available date. Also fix stale rebates. Do not modify the invoice.", "", false},
		{"asks for policy", "Explain how we should migrate payment calendar dates. Do not change the rebate policy.", "", false},
		{"no exclusion", "Explain why the calendar uses the regional deadline.", "", false},
	} {
		t.Run(c.name, func(t *testing.T) {
			e := &entries.Entry{ID: "mx_deep0000000", Kind: "rule", Scope: []string{"billing/**"}, OneLine: claim, Status: "active", Source: entries.Source{Type: "review", Producer: "learn-deeper", Label: "Learned, trial. Learned from 1 PR"}}
			it := entries.Item{Entry: e, Level: "personal"}
			v := toolView{name: contract.ToolRead, rel: "billing/weekly.go", output: &contract.ToolOutput{OK: true, Text: "func total(){}"}}
			switch c.mode {
			case "unchecked":
				e.Practice = &entries.Practice{Verdict: "unchecked"}
			case "light":
				it.HasPractice = true
			case "practice":
				e.Practice = &entries.Practice{Verdict: "unchecked", Form: "co-change"}
			case "followed":
				e.Practice = &entries.Practice{Verdict: "followed"}
			case "confirmed":
				e.Source.Label = "Learned from 1 PR"
			case "team":
				it.Level = "team"
			case "exact":
				e.Scope = []string{"billing/weekly.go"}
			case "pattern":
				e.When = []entries.Trigger{{Type: "anti"}}
			case "edit":
				v.name = contract.ToolEdit
			case "subagent":
				v.subagent = true
			case "empty":
				v.output.Text = ""
			case "api":
				e.OneLine = "Use `ledgerForCustomer` when looking up rebate rates."
			}
			before := focusNotes(c.prompt, []entries.Item{it})
			after := inspectFocus(c.prompt, []entries.Item{it}, true)
			was := before.applies(0, &it, v, true, nil)
			now := after.applies(0, &it, v, true, nil)
			if (was && !now) != c.deferRead {
				t.Errorf("was=%v now=%v before=%v after=%v", was, now, before, after)
			}
			if after.applies(0, &it, v, false, nil) {
				t.Error("promoted unrelated advice")
			}
		})
	}
}
