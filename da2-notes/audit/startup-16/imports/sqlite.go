package main
import (
  "os"
  "io"
  _ "modernc.org/sqlite"
)
func main(){_,_ = io.WriteString(os.Stdout,"0.9.0-beta.2.1\n"); os.Exit(0)}
