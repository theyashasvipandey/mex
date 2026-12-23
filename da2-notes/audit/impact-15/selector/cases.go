
func TestFocusedReviewQuestion(t *testing.T) {
	const total = "When calculating invoice totals, preserve the currency code."
	const keys = "When rotating invoice keys for the registry, write an audit record."
	for _, tc := range []struct {
		name, claim, prompt string
		want byte
	}{
		{"different aspect", total, "The invoice totals panel is ready. Which icon should represent payment disputes?", laterRead},
		{"decision about another aspect", total, "The invoice totals panel is ready. Decide which icon best represents payment disputes.", laterRead},
		{"condition", total, "The panel shows invoice totals. How should we recompute totals for refunds?", namedRead},
		{"action", total, "The panel shows invoice totals. Which currency code belongs on refunds?", namedRead},
		{"brief follow-up", total, "The panel shows invoice totals. What else matters?", namedRead},
		{"same work", total, "The panel shows invoice totals after refunds. What happens to refunds when a payment is cancelled?", namedRead},
		{"one sentence", total, "Which value belongs in invoice totals after a partial refund?", namedRead},
		{"short noun", keys, "The staging dashboard needs a help section. Which invoice key identifies an account?", usualRead},
		{"unrelated key", keys, "The staging dashboard lists invoices. Which shipment key identifies an account?", laterRead},
		{"no plural evidence", keys, "The staging dashboard needs a help section. Which invoice type identifies an account?", laterRead},
	} {
		t.Run(tc.name,func(t *testing.T){
			entry:=&entries.Entry{Kind:"rule",Status:"active",OneLine:tc.claim,Scope:[]string{"billing/**"},Source:entries.Source{Type:"review",Producer:"learn-deeper",Label:"Learned, trial. Learned from 1 PR"}}
			f:=focusNotes(tc.prompt,[]entries.Item{{Entry:entry,Level:"personal"}})
			got:=usualRead
			if len(f)>0{got=f[0]}
			if got!=tc.want{t.Fatalf("got %d, want %d",got,tc.want)}
		})
	}
}

func TestFocusedQuestionDefersOnlyUnrelatedRead(t *testing.T){
	const claim="When calculating invoice totals, preserve the currency code."
	for _,host:=range []string{"claude-code","codex"}{
		t.Run(host,func(t *testing.T){
			f:=newFixture(t)
			f.agent=host
			const rel="billing/summary.go"
			f.heldLearned(spec{id:"mx_summary1",kind:"rule",level:"personal",scope:rel,source:"review",evidence:"review",producer:"learn-deeper",label:"Learned, trial. Learned from 1 PR",oneLine:claim})
			f.start("startup")
			content:="func invoiceTotals() {}"
			file:=f.file(rel,content)
			visit:=func()string{
				t.Helper()
				tool:=read(file,content)
				if host=="codex"{tool=shell("cat "+rel,content,true)}
				return f.send(f.event(postKind(host),tool))
			}
			f.task("The invoice totals panel is ready. Which icon should represent payment disputes?")
			mustBeEmpty(t,visit())
			f.task("The invoice totals panel is ready. Which currency code belongs on refunds?")
			mustHave(t,visit(),claim)
			mustBeEmpty(t,visit())
		})
	}
}
