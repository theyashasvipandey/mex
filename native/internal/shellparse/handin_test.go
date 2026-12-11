package shellparse

import "testing"

func TestHandsIn(t *testing.T) {
	yes := []string{
		"git commit -m save",
		"git commit --amend",
		"git -C repo commit -m save",
		"git push origin main",
		"git push",
		"npm test && git commit -m save",
		"cd src && git commit -m save",
		"git commit -m save && git push",
		`gh pr create --title "Add the check"`,
		"gh -R acme/app pr create",
		"glab mr create",
		"git.exe commit -m save",
	}
	no := []string{
		"",
		"git status",
		"git commit --dry-run",
		"git commit -m save --dry-run",
		"git push --dry-run",
		"git push -n origin",
		"git commit-tree HEAD",
		"git show",
		"echo git commit",
		"npm test",
		"gh pr list",
		"gh pr create --dry-run",
		"glab mr list",
	}
	for _, command := range yes {
		if !HandsIn(command) {
			t.Errorf("expected a hand-in: %s", command)
		}
	}
	for _, command := range no {
		if HandsIn(command) {
			t.Errorf("expected no hand-in: %s", command)
		}
	}
}
