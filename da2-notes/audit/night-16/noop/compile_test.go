package initcost

import (
	"regexp"
	"strings"
	"testing"
)

var saved [21]*regexp.Regexp
var words map[string]bool

func BenchmarkPattern(b *testing.B) {
	for b.Loop() {
		words = map[string]bool{}
		for _, w := range strings.Fields(`
	break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var
	bool byte rune string int int8 int16 int32 int64 uint uint8 uint16 uint32 uint64 uintptr float32 float64 complex64 complex128 error any nil true false iota
	len cap make new append copy delete panic recover print println close min max clear
	async await catch class debugger do enum export extends finally function implements in instanceof let null private protected public static super this throw try typeof void while with yield undefined
	number boolean object symbol bigint unknown never readonly as from of keyof declare namespace module require get set
	and assert def del elif except global is lambda nonlocal not or pass raise self cls str float list dict tuple
	True False None Self String Vec Option Some Ok Err Result Box
	fn mut pub impl use mod match loop where crate trait dyn ref move unsafe extern i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64
	TODO FIXME
`) {
			words[w] = true
		}
		saved[0] = regexp.MustCompile(`\$\$\$\w*|\$[A-Z_][A-Z0-9_]*`)
		saved[1] = regexp.MustCompile(`[A-Za-z_\x80-\xff][A-Za-z0-9_\x80-\xff]*`)
		saved[2] = regexp.MustCompile(`([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*:=`)
		saved[3] = regexp.MustCompile(`\b(?:var|let|const|val|let\s+mut)\s+([A-Za-z_]\w*)`)
		saved[4] = regexp.MustCompile(`\b(?:var|let|const)\s*[{\[]([^}\]]*)[}\]]`)
		saved[5] = regexp.MustCompile(`\bfor\s*\(?\s*(?:const|let|var)?\s*([A-Za-z_]\w*)(?:\s*,\s*([A-Za-z_]\w*))?\s*(?::=|\bin\b|\bof\b)`)
		saved[6] = regexp.MustCompile(`(?m)^\s*([A-Za-z_]\w*)\s*[-+*/|&]?=[^=]`)
		saved[7] = regexp.MustCompile(`\bfunc\s*\(([^()]*)\)\s*[A-Za-z_]`)
		saved[8] = regexp.MustCompile(`\bfunc\s*(?:\([^()]*\)\s*)?[A-Za-z_]\w*\s*(?:\[[^\]]*\])?\s*\(([^()]*)\)`)
		saved[9] = regexp.MustCompile(`\bfunc\s*\(([^()]*)\)\s*[^A-Za-z_\s]`)
		saved[10] = regexp.MustCompile(`\bfunction\b[^(]*\(([^()]*)\)`)
		saved[11] = regexp.MustCompile(`\(([^()]*)\)\s*(?::\s*[^=;{]+)?=>`)
		saved[12] = regexp.MustCompile(`\b([A-Za-z_]\w*)\s*=>`)
		saved[13] = regexp.MustCompile(`\bdef\s+\w+\s*\(([^()]*)\)`)
		saved[14] = regexp.MustCompile(`\bfn\s+\w+\s*(?:<[^>]*>)?\s*\(([^()]*)\)`)
		saved[15] = regexp.MustCompile(`(?m)(?:\bfunc\s+(?:\([^)\n]*\)\s*)?|\b(?:function|fn|def|class|struct|interface|trait|enum)\s+|\btype\s+)([A-Za-z_][A-Za-z0-9_]*)`)
		saved[16] = regexp.MustCompile(`(?m)\bimport\s+([A-Za-z_][A-Za-z0-9_]*)\s+from\b`)
		saved[17] = regexp.MustCompile(`\bimport\s*(?:type\s*)?\{([^}]*)\}`)
		saved[18] = regexp.MustCompile(`(?m)^\s*(?:import|from\s+\S+\s+import)\s+([^\n#]+)`)
		saved[19] = regexp.MustCompile(`(?:^|\s)(?:[A-Za-z_$][\w$]*\.)+[A-Za-z_$][\w$]*\s*\(`)
		saved[20] = regexp.MustCompile(`^[A-Za-z_$][\w$]{2,}\s*\(`)
	}
}
func BenchmarkExtras(b *testing.B) {
	for b.Loop() {
		saved[0] = regexp.MustCompile(`<!-- (?:mex:)?(mx_[a-z0-9]{6,64}) -->`)
		saved[1] = regexp.MustCompile(`^graph-base-[a-z0-9-]+\.db$`)
		saved[2] = regexp.MustCompile(`^graph-o-[a-f0-9]{24}-[a-z0-9-]+\.db$`)
		saved[3] = regexp.MustCompile(`[/\\]|\.[A-Za-z0-9]{1,6}$`)
		saved[4] = regexp.MustCompile(`\.(js|jsx|mjs|cjs)$`)
		saved[5] = regexp.MustCompile(`^[a-f0-9]{40}([a-f0-9]{24})?$`)
		saved[6] = regexp.MustCompile(`^advice\.[a-f0-9]{24}$`)
		saved[7] = regexp.MustCompile(`^[0-9a-f]{40,64}$`)
	}
}
