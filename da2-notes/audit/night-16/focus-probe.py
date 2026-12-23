def make(path,target):
 t=path.read_text(encoding='utf8')
 def change(a,b):
  nonlocal t
  assert t.count(a)==1,(a,t.count(a))
  t=t.replace(a,b)
 change('memberRead\n\tlinkedRead', 'memberRead\n\tlaterFolderRead\n\tlinkedRead')
 change('question, distinct := reviewQuestion(work)', '''// A new feature can bring secondary obligations that the author
	// has not mentioned. Don't infer irrelevance from missing words
	// alone when a review lacks an explicit applicability condition.
	creating := adding && len(excluded) == 0
	inspect := inspectionRequest().MatchString(work) && (len(excluded) != 0 || explanationOnly().MatchString(work))
	direct := words
	if len(excluded) > 0 {
		// Words such as "leave" introduce the exclusion, not the task.
		direct = subjectTerms(work)
	}
	question, distinct := reviewQuestion(work)''')
 change('if !deferUnrelatedReview(e, work, words, excluded) {\n\t\t\t\t\tcontinue\n\t\t\t\t}\n\t\t\t\taction = laterRead', '''if creating || !deferUnrelatedReview(e, work, direct, inspect) {
					continue
				}
				action = laterRead
				if inspect {
					action = laterFolderRead
				}''')
 change('// Some provisional reviews lead with',r'''// Require both a question about current behavior and an explicit
// boundary before treating a task as inspection only.
var inspectionRequest = lazy(`(?i)^(?:please\s+)?(?:only\s+)?(?:explain|describe|check|trace|review|inspect)\b`)
var explanationOnly = lazy(`(?i)(?:^|[.!?]\s+)only\s+(?:explain|describe)\b`)

// Some provisional reviews lead with''')
 change('deferUnrelatedReview(e *entries.Entry, work string, words, excluded map[string]bool)', 'deferUnrelatedReview(e *entries.Entry, work string, words map[string]bool, inspect bool)')
 change('if scope != "**" && !strings.HasSuffix(scope, "/**") {','if !inspect && scope != "**" && !strings.HasSuffix(scope, "/**") {')
 change('for word := range subject {\n\t\t// A connective','shared := 0\n\tfor word := range subject {\n\t\t// A connective')
 change('if words[word] && !excluded[word] {\n\t\t\treturn false\n\t\t}', '''if words[word] {
			shared++
			if !inspect || shared >= 2 {
				return false
			}
		}''')
 change('case laterRead:\n\t\treturn false','case laterRead:\n\t\treturn false\n\tcase laterFolderRead:\n\t\treturn normal && scopeTier(it, v.rel) == tierFile')
 with target.open('x',encoding='utf8',newline='\n')as f:f.write(t)
from pathlib import Path
n=Path.cwd()
(n/'focus').mkdir(exist_ok=True)
make(n.parents[1]/'join/native/delivery/task_read.go',n/'focus/task_read.go')
