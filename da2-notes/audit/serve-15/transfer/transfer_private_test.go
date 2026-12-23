package delivery

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"os"
	"testing"

	"github.com/mex-memory/mex/native/internal/contract"
)

func TestTransferLocked(t *testing.T) {
	load := func(name, digest string, dest any) {
		t.Helper()
		data, err := os.ReadFile("C:/mex-test-tmp/da2/audit/serve-15/transfer/" + name)
		if err != nil || fmt.Sprintf("%x", sha256.Sum256(data)) != digest {
			t.Fatalf("unverified input %s: %v", name, err)
		}
		if err := json.Unmarshal(data, dest); err != nil {
			t.Fatal(err)
		}
	}
	var challenge struct {
		Hosts []string
		Cases []struct {
			ID, Repo, Rel, Claim, Body, Label, Text, TextSha string
			Scope                                            []string
			Evidence                                         []struct {
				PR    int
				Quote string
			}
		}
	}
	var intent struct{ Cases map[string]string }
	load("challenge.json", "c27e91fa86b19f5946ce2a760684e9d2b624c315a40efcb7db916236f8a459ec", &challenge)
	load("intent.json", "edfbcf852a59f2ca450113f287b19dbe6fc1c7ca7e655cc4502bb56a0fd03a5b", &intent)
	if len(challenge.Cases) != 10 || len(intent.Cases) != 10 || len(challenge.Hosts) != 2 {
		t.Fatal("incomplete cases")
	}
	for _, c := range challenge.Cases {
		if len(c.Scope) != 1 || c.Claim == "" || intent.Cases[c.ID] == "" || c.Body != c.Claim || fmt.Sprintf("%x", sha256.Sum256([]byte(c.Text))) != c.TextSha {
			t.Fatal("case mismatch: " + c.ID)
		}
		for _, host := range challenge.Hosts {
			for _, mode := range []string{"control", "typed"} {
				t.Run(c.ID+"/"+host+"/"+mode, func(t *testing.T) {
					f := newFixture(t)
					f.agent = host
					file := f.file(c.Rel, c.Text)
					source := "InsForge/InsForge"
					if c.Repo == "paparazzi" {
						source = "cashapp/paparazzi"
					}
					f.heldLearned(spec{id: "mx_review1", kind: "rule", level: "personal", scope: c.Scope[0], source: "review", evidence: "review", producer: "learn-deeper", label: c.Label, text: c.Body, oneLine: c.Claim,
						ref: fmt.Sprintf("https://github.com/%s/pull/%d", source, c.Evidence[0].PR), sourceQuote: c.Evidence[0].Quote})
					startup := f.start("startup")
					prompt := ""
					if mode == "typed" {
						ev := f.event(contract.Prompt)
						ev.Prompt = &contract.PromptIn{Typed: true, Text: intent.Cases[c.ID]}
						prompt = f.send(ev)
					}
					tool := read(file, c.Text)
					if host == "codex" {
						tool = shell("cat "+c.Rel, c.Text, true)
					}
					response := f.send(f.event(postKind(host), tool))
					data, err := json.Marshal(map[string]any{"id": c.ID, "mode": mode, "host": host, "read": response, "prompt": prompt, "startup": startup, "deliveries": f.rows("")})
					if err != nil {
						t.Fatal(err)
					}
					t.Logf("TRANSFER_ROW %s", data)
				})
			}
		}
	}
}
