package check

import (
	"errors"
	"io/fs"
	"path"
	"strings"

	"github.com/mex-memory/mex/native/delivery/entries"
)

// The ordinary source check ignores whitespace. A line locator cannot: blank
// lines can move the entire notice. Use the recorded file hashes (allowing
// checkout line endings), even for cached verdicts and confirmed trials.
func (ev *Evaluator) currentPackage(e *entries.Entry, rel string) bool {
	doc := e.Source.Ref
	if !safeRelative(doc) || !safeRelative(rel) || !strings.HasSuffix(rel, ".py") {
		return false
	}
	dir := path.Dir(doc)
	manifest := path.Join(dir, "pyproject.toml")
	root := ev.files.root
	if root == nil || dir != "." && !strings.HasPrefix(rel, dir+"/") {
		return false
	}
	// A newly added nested package has a different owner even before the next
	// index or weekly pass. Bound the walk and reject symlinked directories.
	if strings.Count(rel, "/") >= 32 {
		return false
	}
	if info, err := root.Lstat(rel); err != nil || !info.Mode().IsRegular() {
		return false
	}
	for at := path.Dir(rel); at != "."; at = path.Dir(at) {
		if ev.overdue() {
			return false
		}
		info, err := root.Lstat(at)
		if err != nil || !info.IsDir() {
			return false
		}
		if at != dir && (dir == "." || strings.HasPrefix(at, dir+"/")) {
			if _, err := root.Lstat(path.Join(at, "pyproject.toml")); !errors.Is(err, fs.ErrNotExist) {
				return false
			}
		}
	}
	for _, file := range []string{doc, manifest} {
		info, err := root.Lstat(file)
		if err != nil || !info.Mode().IsRegular() || info.Size() > 96<<10 {
			return false
		}
	}
	var source, name, link bool
	for _, c := range e.Checks {
		if c.Role != Complete {
			continue
		}
		switch {
		case c.Kind == "source" && c.Target["file"] == doc:
			raw := ev.files.read(doc)
			if raw.err != nil || !raw.same(c.Files[doc]) {
				return false
			}
			source = true
		case c.Kind == "key" && c.Target["file"] == manifest:
			// A tool setting can change independently of the project.
			// Recheck changed keys even when a cached verdict is available.
			raw := ev.files.read(manifest)
			if raw.err != nil || c.Files[manifest] == "" || !raw.same(c.Files[manifest]) && ev.key(Check(c)).Status != Pass {
				return false
			}
			switch str(c.Target, "pointer") {
			case "/project/name":
				name = str(c.Saw, "value") != ""
			case "/project/readme", "/project/readme/file":
				link = str(c.Saw, "value") == path.Base(doc)
			}
		}
	}
	return source && name && link
}
