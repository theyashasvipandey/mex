package check

import (
	"time"

	"github.com/mex-memory/mex/native/delivery/entries"
	"github.com/mex-memory/mex/native/graph"
	"github.com/mex-memory/mex/native/index"
	"github.com/mex-memory/mex/native/internal/judgement"
	"github.com/mex-memory/mex/native/internal/rulechange"
	pathscope "github.com/mex-memory/mex/native/internal/scope"
	localrecord "github.com/mex-memory/mex/native/record"
)

// Production limits for deciding learned rules inside a hook. A rule whose
// stored verdict is current costs a key, not an evaluation, so neither limit
// touches it; they bound only rules evaluated here because their inputs
// changed or the stage has not reached them yet.
var (
	// LearnedRuleLimit is one rule's own evaluation. A slow rule becomes a
	// pointer without delaying the rules after it.
	LearnedRuleLimit = 25 * time.Millisecond
	// LearnedEvaluationBudget bounds all evaluations in one hook call, so a
	// call that finds many changed rules still answers within the hook's
	// budget. The rest wait for the stage that is queued for them.
	LearnedEvaluationBudget = 150 * time.Millisecond
)

// StoredVerdicts reads a checkout's stored verdicts: hooks.db's table.
type StoredVerdicts interface {
	Verdicts(projectID, checkout string) (map[string]localrecord.Verdict, error)
}

// LearnedVerdict is a learned rule's verdict for one channel.
type LearnedVerdict struct {
	// Verdict is held, changed, broken or unknown, as the stage decides it.
	Verdict string
	// Pending: the rule could not be decided within its limit here. It is
	// neither given nor named wrong; the stage is queued to decide it.
	Pending bool
	// Model: held by a model confirmation bound to these exact inputs.
	Model bool
	// Stored: the stage's stored verdict was current and decided this.
	Stored bool
	// Result is the evaluation when this call made one.
	Result *Result
}

// LearnedProof is the one way every channel decides a learned rule: start,
// anchor, hand-in, Stop and the speed bump. It reads what the background
// stage decided with every input (checkout, index, link records), and
// reuses it while the rule's key is unchanged. A rule whose key changed, or
// that has no stored verdict, is evaluated here by the stage's own evaluator,
// within LearnedRuleLimit. It never writes verdicts.
type LearnedProof struct {
	checkout, directory, project string
	ev                           *Evaluator
	closeRecords                 func()
	index                        *index.Reader
	indexTried                   bool
	asOf                         string
	graph                        *graph.Store
	graphTried                   bool
	rules                        *rulechange.Snapshot
	rulesTried                   bool
	judged                       *judgement.Reader
	judgedTried                  bool
	store                        StoredVerdicts
	stored                       map[string]localrecord.Verdict
	storedTried                  bool
	spent                        time.Duration
	decided                      map[string]LearnedVerdict
	// NeedsStage reports a rule this call could not take from the store:
	// nothing stored, a different verdict now, or over its limit.
	NeedsStage bool
}

// OpenLearnedProof opens the checkout. Everything else opens on first use.
func OpenLearnedProof(checkout, directory, project string, store StoredVerdicts) (*LearnedProof, error) {
	ev, err := NewEvaluator(checkout)
	if err != nil {
		return nil, err
	}
	closeRecords, _ := ev.useURLRecords(directory, project, false)
	return &LearnedProof{checkout: checkout, directory: directory, project: project, ev: ev, closeRecords: closeRecords,
		store: store, decided: map[string]LearnedVerdict{}}, nil
}

func (p *LearnedProof) Close() {
	if p == nil {
		return
	}
	p.judged.Close()
	if p.graph != nil {
		_ = p.graph.Close()
	}
	if p.index != nil {
		_ = p.index.Close()
	}
	p.closeRecords()
	_ = p.ev.Close()
}

func (p *LearnedProof) ensureIndex() {
	if p.indexTried {
		return
	}
	p.indexTried = true
	if p.directory == "" || p.project == "" {
		return
	}
	if ix, err := index.Open(p.directory, p.project, p.checkout); err == nil {
		p.index = ix
		p.ev.UseIndex(ix)
		p.asOf = ix.AsOf()
	}
}

func (p *LearnedProof) ensureGraph() {
	if p.graphTried {
		return
	}
	p.graphTried = true
	if p.directory == "" || p.project == "" {
		return
	}
	if g, err := graph.OpenStore(p.directory, p.project, p.checkout, nil); err == nil {
		p.graph = g
		p.ev.UseGraph(g)
	}
}

func (p *LearnedProof) storedVerdict(id string) (localrecord.Verdict, bool) {
	if !p.storedTried {
		p.storedTried = true
		if p.store != nil {
			p.stored, _ = p.store.Verdicts(p.project, p.checkout)
		}
	}
	v, ok := p.stored[id]
	return v, ok
}

// Verdict decides one learned rule. rel is the checkout-relative file the
// channel is about, "" when there is none; a live file in the rule's scope
// proves the scope without asking the index.
func (p *LearnedProof) Verdict(item *entries.Item, rel string) LearnedVerdict {
	if p == nil || item == nil || item.Entry == nil {
		return LearnedVerdict{Verdict: Unknown}
	}
	key := item.Level + "\n" + item.Entry.ID + "\n" + item.Hash
	if d, ok := p.decided[key]; ok {
		return d
	}
	d := p.decide(item, rel)
	p.decided[key] = d
	return d
}

func (p *LearnedProof) decide(item *entries.Item, rel string) LearnedVerdict {
	e := &Entry{ID: item.Entry.ID, Kind: item.Entry.Kind, Status: item.Entry.Status, When: item.Entry.When}
	for _, c := range item.Entry.Checks {
		c := Check(c)
		switch c.Kind {
		case "pattern", "symbol", "scope", "relation":
			p.ensureIndex()
		}
		if c.Kind == "relation" && str(c.Target, "query") == "calls" {
			p.ensureGraph()
		}
		e.Checks = append(e.Checks, c)
	}
	if !p.rulesTried {
		p.rulesTried = true
		p.rules = rulechange.Read(p.directory, p.project, p.checkout)
	}
	var signal *rulechange.Signal
	if item.Level != Hint {
		signal = p.rules.For(e.ID, item.Hash)
	}
	learned := item.Entry.Learned()
	if judgeEligible(e, learned) && !p.judgedTried {
		p.judgedTried = true
		p.judged = judgement.Open(p.directory, p.project, p.checkout)
	}
	l := Loaded{Hash: item.Hash, Entry: e}
	evaluation := withRuleSignal(p.ev.inputsHash(l, p.asOf), signal)
	key, modelHeld := verdictKey(l, learned, evaluation, p.judged)
	stored, ok := p.storedVerdict(e.ID)
	if ok && stored.InputsHash == key {
		// The key holds the index's state, and an index can lag the disk: a
		// held scope also needs one file in it that is still there. Until
		// the index catches up the rule is a pointer, not a stale truth.
		if stored.Verdict == Held && !p.scopesLive(e, rel) {
			return LearnedVerdict{Verdict: Unknown, Pending: true}
		}
		return LearnedVerdict{Verdict: stored.Verdict, Model: modelHeld && stored.Verdict == Held, Stored: true}
	}
	if p.spent >= LearnedEvaluationBudget {
		p.NeedsStage = true
		return LearnedVerdict{Verdict: Unknown, Pending: true}
	}
	started := time.Now()
	deadline := started.Add(LearnedRuleLimit)
	p.proveScopes(e, rel, deadline)
	p.ev.deadline = deadline
	res := p.ev.Evaluate(e)
	p.ev.deadline = time.Time{}
	p.spent += time.Since(started)
	if !time.Now().Before(deadline) {
		p.NeedsStage = true
		return LearnedVerdict{Verdict: Unknown, Pending: true}
	}
	res.EvaluationHash = evaluation
	settle(&res, signal, learned, modelHeld)
	// The stage stores this verdict under the new key, so the next call
	// reads it instead of deciding again. A crossing the person left
	// uncommitted keeps its row on purpose.
	if !ok || stored.InputsHash != uncommittedCrossing {
		p.NeedsStage = true
	}
	return LearnedVerdict{Verdict: res.Verdict, Model: res.Label != "", Result: &res}
}

// proveScopes finds one live file for each scope check, the cheapest proof a
// scope still applies: the file the channel is about, a literal path, or a
// few paths the index lists, each checked on disk. A scope without a live
// file is not proven here; its check is a floor, as in a stage that can't
// count it.
func (p *LearnedProof) proveScopes(e *Entry, rel string, deadline time.Time) {
	if p.ev.deliveryScopes == nil {
		p.ev.deliveryScopes = map[string]bool{}
	}
	for _, c := range e.Checks {
		if c.Kind != "scope" || !time.Now().Before(deadline) {
			continue
		}
		glob := str(c.Target, "glob")
		if p.ev.deliveryScopes[glob] {
			continue
		}
		witness := false
		if pathscope.Literal(glob) {
			witness = p.ev.liveFile(pathscope.Normalize(glob))
		} else if re, err := pathscope.CompileGlob(glob); err == nil {
			witness = rel != "" && re.MatchString(rel) && p.ev.liveFile(rel)
			if !witness {
				witness = p.ev.liveIndexedPath(glob)
			}
		}
		if witness {
			p.ev.deliveryScopes[glob] = true
		}
	}
}

// scopesLive reports whether every scope check has a live file, within the
// per-rule limit.
func (p *LearnedProof) scopesLive(e *Entry, rel string) bool {
	has := false
	for _, c := range e.Checks {
		has = has || c.Kind == "scope"
	}
	if !has {
		return true
	}
	p.ensureIndex()
	p.proveScopes(e, rel, time.Now().Add(LearnedRuleLimit))
	for _, c := range e.Checks {
		if c.Kind == "scope" && !p.ev.deliveryScopes[str(c.Target, "glob")] {
			return false
		}
	}
	return true
}
