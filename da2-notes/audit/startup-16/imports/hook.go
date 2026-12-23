package main
import (
  "os"
  "io"
  _ "github.com/mex-memory/mex/native/internal/hook"
)
func main(){_,_ = io.WriteString(os.Stdout,"0.9.0-beta.2.1\n"); os.Exit(0)}
