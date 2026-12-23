package pattern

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
		{"metaRun()", `\$\$\$\w*|\$[A-Z_][A-Z0-9_]*`, func() *regexp.Regexp { return metaRun() }},
		{"wordRun()", `[A-Za-z_\x80-\xff][A-Za-z0-9_\x80-\xff]*`, func() *regexp.Regexp { return wordRun() }},
		{"shortVar()", `([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*:=`, func() *regexp.Regexp { return shortVar() }},
		{"declVar()", `\b(?:var|let|const|val|let\s+mut)\s+([A-Za-z_]\w*)`, func() *regexp.Regexp { return declVar() }},
		{"declDest()", `\b(?:var|let|const)\s*[{\[]([^}\]]*)[}\]]`, func() *regexp.Regexp { return declDest() }},
		{"forVar()", `\bfor\s*\(?\s*(?:const|let|var)?\s*([A-Za-z_]\w*)(?:\s*,\s*([A-Za-z_]\w*))?\s*(?::=|\bin\b|\bof\b)`, func() *regexp.Regexp { return forVar() }},
		{"assigned()", `(?m)^\s*([A-Za-z_]\w*)\s*[-+*/|&]?=[^=]`, func() *regexp.Regexp { return assigned() }},
		{"declaredSymbol()", `(?m)(?:\bfunc\s+(?:\([^)\n]*\)\s*)?|\b(?:function|fn|def|class|struct|interface|trait|enum)\s+|\btype\s+)([A-Za-z_][A-Za-z0-9_]*)`, func() *regexp.Regexp { return declaredSymbol() }},
		{"importDefault()", `(?m)\bimport\s+([A-Za-z_][A-Za-z0-9_]*)\s+from\b`, func() *regexp.Regexp { return importDefault() }},
		{"importNamed()", `\bimport\s*(?:type\s*)?\{([^}]*)\}`, func() *regexp.Regexp { return importNamed() }},
		{"importPython()", `(?m)^\s*(?:import|from\s+\S+\s+import)\s+([^\n#]+)`, func() *regexp.Regexp { return importPython() }},
		{"scopedCall()", `(?:^|\s)(?:[A-Za-z_$][\w$]*\.)+[A-Za-z_$][\w$]*\s*\(`, func() *regexp.Regexp { return scopedCall() }},
		{"namedCall()", `^[A-Za-z_$][\w$]{2,}\s*\(`, func() *regexp.Regexp { return namedCall() }},
		{"params()[0]", `\bfunc\s*\(([^()]*)\)\s*[A-Za-z_]`, func() *regexp.Regexp { return params()[0] }},
		{"params()[1]", `\bfunc\s*(?:\([^()]*\)\s*)?[A-Za-z_]\w*\s*(?:\[[^\]]*\])?\s*\(([^()]*)\)`, func() *regexp.Regexp { return params()[1] }},
		{"params()[2]", `\bfunc\s*\(([^()]*)\)\s*[^A-Za-z_\s]`, func() *regexp.Regexp { return params()[2] }},
		{"params()[3]", `\bfunction\b[^(]*\(([^()]*)\)`, func() *regexp.Regexp { return params()[3] }},
		{"params()[4]", `\(([^()]*)\)\s*(?::\s*[^=;{]+)?=>`, func() *regexp.Regexp { return params()[4] }},
		{"params()[5]", `\b([A-Za-z_]\w*)\s*=>`, func() *regexp.Regexp { return params()[5] }},
		{"params()[6]", `\bdef\s+\w+\s*\(([^()]*)\)`, func() *regexp.Regexp { return params()[6] }},
		{"params()[7]", `\bfn\s+\w+\s*(?:<[^>]*>)?\s*\(([^()]*)\)`, func() *regexp.Regexp { return params()[7] }},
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
			words := keywords()
			if len(words) != 178 {
				t.Error("wrong keyword count")
			}
			for _, k := range []string{"break", "case", "chan", "const", "continue", "default", "defer", "else", "fallthrough", "for", "func", "go", "goto", "if", "import", "interface", "map", "package", "range", "return", "select", "struct", "switch", "type", "var", "bool", "byte", "rune", "string", "int", "int8", "int16", "int32", "int64", "uint", "uint8", "uint16", "uint32", "uint64", "uintptr", "float32", "float64", "complex64", "complex128", "error", "any", "nil", "true", "false", "iota", "len", "cap", "make", "new", "append", "copy", "delete", "panic", "recover", "print", "println", "close", "min", "max", "clear", "async", "await", "catch", "class", "debugger", "do", "enum", "export", "extends", "finally", "function", "implements", "in", "instanceof", "let", "null", "private", "protected", "public", "static", "super", "this", "throw", "try", "typeof", "void", "while", "with", "yield", "undefined", "number", "boolean", "object", "symbol", "bigint", "unknown", "never", "readonly", "as", "from", "of", "keyof", "declare", "namespace", "module", "require", "get", "set", "and", "assert", "def", "del", "elif", "except", "global", "is", "lambda", "nonlocal", "not", "or", "pass", "raise", "self", "cls", "str", "float", "list", "dict", "tuple", "True", "False", "None", "Self", "String", "Vec", "Option", "Some", "Ok", "Err", "Result", "Box", "fn", "mut", "pub", "impl", "use", "mod", "match", "loop", "where", "crate", "trait", "dyn", "ref", "move", "unsafe", "extern", "i8", "i16", "i32", "i64", "i128", "isize", "u8", "u16", "u32", "u64", "u128", "usize", "f32", "f64", "TODO", "FIXME"} {
				if !words[k] || !keywords()[k] {
					t.Error(k)
				}
			}
		})
	}
	wg.Wait()
}
