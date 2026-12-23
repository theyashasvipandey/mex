package main

import (
	"fmt"
	"os"
	"strings"
)

func main() {
	if log := os.Getenv("MEX_GATE_GH_LOG"); log != "" {
		f, err := os.OpenFile(log, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o600)
		if err == nil {
			fmt.Fprintln(f, strings.Join(os.Args[1:], " "))
			f.Close()
		}
	}
	if os.Getenv("MEX_GATE_GH") != "ok" || (len(os.Args) > 2 && os.Args[1] == "pr" && os.Args[2] == "view") {
		os.Exit(1)
	}
	fmt.Println("https://example.invalid/pull/1")
}
