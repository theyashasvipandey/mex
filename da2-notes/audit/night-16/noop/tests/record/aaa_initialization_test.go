package record

import (
	"regexp"
	"sync"
	"testing"
)

func TestInitializerAccess(t *testing.T) {
	checks := []struct {
		name, want string
		f          func() *regexp.Regexp
	}{
		{"adviceID()", `^advice\.[a-f0-9]{24}$`, func() *regexp.Regexp { return adviceID() }},
		{"rootHash()", `^[0-9a-f]{40,64}$`, func() *regexp.Regexp { return rootHash() }},
	}
	var wg sync.WaitGroup
	for range 8 {
		wg.Go(func() {
			for _, c := range checks {
				first := c.f()
				if first == nil || first.String() != c.want || first != c.f() {
					t.Errorf("non-stable or changed: %s", c.name)
				}
			}
		})
	}
	wg.Wait()
}
