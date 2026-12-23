package graph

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
		{"baseName()", `^graph-base-[a-z0-9-]+\.db$`, func() *regexp.Regexp { return baseName() }},
		{"overlayName()", `^graph-o-[a-f0-9]{24}-[a-z0-9-]+\.db$`, func() *regexp.Regexp { return overlayName() }},
		{"fileLike()", `[/\\]|\.[A-Za-z0-9]{1,6}$`, func() *regexp.Regexp { return fileLike() }},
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
