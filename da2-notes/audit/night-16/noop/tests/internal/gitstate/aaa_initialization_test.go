package gitstate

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
		{"oid()", `^[a-f0-9]{40}([a-f0-9]{24})?$`, func() *regexp.Regexp { return oid() }},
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
