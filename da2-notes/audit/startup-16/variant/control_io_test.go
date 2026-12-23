package hook

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestControlFileBoundary(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "controls.json")
	value := struct {
		Capture bool `json:"capture"`
	}{}
	if err := readControl(path, &value); !errors.Is(err, os.ErrNotExist) {
		t.Fatalf("missing control: %v", err)
	}
	if err := readControl(dir, &value); err == nil || errors.Is(err, os.ErrNotExist) {
		t.Fatalf("control directory: %v", err)
	}
	body := "{\"capture\":true}"
	if err := os.WriteFile(path, []byte(body+strings.Repeat(" ", 4096-len(body))), 0600); err != nil {
		t.Fatal(err)
	}
	if err := readControl(path, &value); err != nil || !value.Capture {
		t.Fatalf("valid control: %v, %#v", err, value)
	}
	if err := os.WriteFile(path, []byte(body+strings.Repeat(" ", 4097-len(body))), 0600); err != nil {
		t.Fatal(err)
	}
	if err := readControl(path, &value); err == nil || errors.Is(err, os.ErrNotExist) {
		t.Fatalf("oversize control: %v", err)
	}
}

func TestControlLink(t *testing.T) {
	dir := t.TempDir()
	target := filepath.Join(dir, "target")
	path := filepath.Join(dir, "controls.json")
	if err := os.WriteFile(target, []byte("{\"version\":1,\"capture\":true,\"off\":false}"), 0600); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(target, path); err != nil {
		t.Skipf("symlink unavailable: %v", err)
	}
	h := home{mex: dir}
	if !h.controls().Off {
		t.Fatal("control followed link")
	}
	if err := os.Remove(target); err != nil {
		t.Fatal(err)
	}
	if !h.controls().Off {
		t.Fatal("dangling link treated as missing file")
	}
}

func BenchmarkReadControlFile(b *testing.B) {
	d := b.TempDir()
	path := filepath.Join(d, "controls.json")
	if err := os.WriteFile(path, []byte("{\"version\":1,\"off\":false,\"capture\":true}"), 0600); err != nil {
		b.Fatal(err)
	}
	for b.Loop() {
		var value controls
		if err := readControl(path, &value); err != nil || !value.Capture {
			b.Fatal(err)
		}
	}
}

func BenchmarkMissingControlFile(b *testing.B) {
	p := filepath.Join(b.TempDir(), "hook-capture", "g-x.json")
	for b.Loop() {
		var value controls
		if err := readControl(p, &value); !errors.Is(err, os.ErrNotExist) {
			b.Fatal(err)
		}
	}
}
