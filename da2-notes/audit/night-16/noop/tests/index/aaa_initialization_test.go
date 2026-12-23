package index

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
		{"jsExtension()", `\.(js|jsx|mjs|cjs)$`, func() *regexp.Regexp { return jsExtension() }},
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
