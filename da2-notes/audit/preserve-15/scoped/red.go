package delivery

import (
	"testing"
)

func TestScopedTrialWaitsForTheCondition(t *testing.T) {
	const claim = "When parsing invoice totals in `billing/`, preserve the currency code."
	for _, agent := range []string{"claude-code", "codex"} {
		t.Run(agent, func(t *testing.T) {
			f := newFixture(t)
			f.agent = agent
			f.heldLearned(spec{id: "mx_review1", kind: "rule", level: "personal", scope: "billing/**", source: "review", evidence: "review", producer: "learn-deeper", label: "Learned, trial. Learned from 1 PR", oneLine: claim})
			f.start("startup")
			visit := func(rel, text string) string {
				t.Helper()
				p := f.file(rel, text)
				tool := read(p, text)
				if agent == "codex" {
					tool = shell("cat "+rel, text, true)
				}
				return f.send(f.event(postKind(agent), tool))
			}
			mustBeEmpty(t, visit("billing/invoice_totals.go", "var currencyCode string"))
			mustBeEmpty(t, visit("billing/shared.go", "return invoice(totals)"))
			mustBeEmpty(t, visit("billing/shared.go", "return invoiceTotalizer()"))
			mustBeEmpty(t, visit("billing/shared.go", "import `billing/invoice_totals`"))
			mustBeEmpty(t, visit("billing/guide.md", "invoice_totals"))
			mustHave(t, visit("billing/shared.go", "return invoiceTotals"), claim)
			mustBeEmpty(t, visit("billing/ledger.py", "invoice_totals = total()"))
			f.session = "another"
			mustHave(t, visit("billing/ledger.py", "invoice_totals = total()"), claim)
			f.session = "edit"
			mustBeEmpty(t, visit("billing/shared.go", "package billing"))
			mustHave(t, f.send(f.event(postKind(agent), edit(f.file("billing/shared.go", "package billing"), "package other"))), claim)
			f.session = "stale"
			f.file("policy.json", "{\"active\":false}")
			mustBeEmpty(t, visit("billing/shared.go", "return invoiceTotals"))
		})
	}
}
