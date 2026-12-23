package main
import (
  "os"
  "io"
  _ "golang.org/x/sys/windows"
)
func main(){_,_ = io.WriteString(os.Stdout,"0.9.0-beta.2.1\n"); os.Exit(0)}
