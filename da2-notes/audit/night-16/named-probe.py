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
	creating := adding && len(excluded) == 0 && directAddition().MatchString(work)
	direct := words
	if len(excluded) > 0 {
		// Words such as "leave" introduce the exclusion, not the task.
		direct = subjectTerms(work)
	}
	question, distinct := reviewQuestion(work)''')
 change('if !deferUnrelatedReview(e, work, words, excluded) {\n\t\t\t\t\tcontinue\n\t\t\t\t}\n\t\t\t\taction = laterRead', '''if !deferUnrelatedReview(e, work, direct, creating) {
					continue
				}
				action = laterFolderRead''')
 change('// Some provisional reviews lead with',r'''var directAddition = lazy(`(?i)(?:^|[.!?]\s+)(?:please\s+)?(?:add|create|implement|introduce)\s+`)

// Some provisional reviews lead with''')
 change('deferUnrelatedReview(e *entries.Entry, work string, words, excluded map[string]bool)', 'deferUnrelatedReview(e *entries.Entry, work string, words map[string]bool, creating bool)')
 change('''for _, scope := range e.Scope {
		if scope != "**" && !strings.HasSuffix(scope, "/**") {
			return false
		}
	}''','''folder := false
	for _, scope := range e.Scope {
		if scope == "**" || strings.HasSuffix(scope, "/**") {
			folder = true
		} else if strings.ContainsAny(scope, "*?[]{}") {
			return false
		}
	}
	if !folder {return false}''')
 change('case "includ", "them", "rather":','case "includ", "them", "rather", "out":')
 change('if words[word] && !excluded[word] {','if words[word] {')
 change('case laterRead:\n\t\treturn false','case laterRead:\n\t\treturn false\n\tcase laterFolderRead:\n\t\treturn normal && scopeTier(it, v.rel) == tierFile')
 change('if namesSymbol(work, e.OneLine) {\n\t\treturn false\n\t}\n\tsubject := subjectTerms(e.OneLine)', '''// An explicit addition to a named component may need advice
	// that is not in the task vocabulary. Keep the usual file test.
	if creating {
		for _, scope := range e.Scope {
			dir, ok := strings.CutSuffix(scope, "/**")
			if !ok {continue}
			name:=rank.Tokens(path.Base(dir))
			if len(name)==1 && len(name[0])>=4 && words[name[0]] {
				return false
			}
		}
	}
	if namesSymbol(work, e.OneLine) {
		return false
	}
	subject := subjectTerms(e.OneLine)''')
 with target.open('x',encoding='utf8',newline='\n')as f:f.write(t)
from pathlib import Path
n=Path.cwd()
(n/'focus').mkdir(exist_ok=True)
make(n.parents[1]/'join/native/delivery/task_read.go',n/'focus/named.go')
