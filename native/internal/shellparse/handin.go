package shellparse

import "strings"

// HandsIn reports a command that hands work in: a commit, a push, or opening
// a pull or merge request. Chained commands and a leading cd count, because
// Segments already splits them. A dry run does not hand anything in. The
// parser does not unwrap a shell that only prints the command.
func HandsIn(command string) bool {
	for _, seg := range Segments(command) {
		if segmentHandsIn(seg) {
			return true
		}
	}
	return false
}

func segmentHandsIn(seg string) bool {
	words := skipAssign(Words(blankRedirects(seg)))
	if len(words) == 0 {
		return false
	}
	prog := strings.TrimSuffix(strings.ToLower(baseName(words[0])), ".exe")
	switch prog {
	case "git":
		sub, args := gitInvocation(words)
		if sub != "commit" && sub != "push" {
			return false
		}
		return !gitDryRun(sub, args)
	case "gh":
		return namedCreate(words[1:], "pr", "create")
	case "glab":
		return namedCreate(words[1:], "mr", "create")
	}
	return false
}

func gitDryRun(sub string, args []string) bool {
	for _, arg := range args {
		if arg == "--" {
			break
		}
		if arg == "--dry-run" || arg == "--dry-run=true" {
			return true
		}
		// git push -n is a dry run. git commit -n is --no-verify, which still commits.
		if sub == "push" && arg == "-n" {
			return true
		}
	}
	return false
}

// namedCreate matches `gh pr create` or `glab mr create`, skipping flags.
// A flag we know takes a value consumes the next word. --dry-run does not create.
func namedCreate(args []string, group, action string) bool {
	var plain []string
	for i := 0; i < len(args); i++ {
		arg := args[i]
		if arg == "--" {
			break
		}
		if arg == "--dry-run" || arg == "--dry-run=true" {
			return false
		}
		if strings.HasPrefix(arg, "-") {
			if !strings.Contains(arg, "=") && flagTakesValue(arg) && i+1 < len(args) {
				i++
			}
			continue
		}
		plain = append(plain, strings.ToLower(arg))
	}
	return len(plain) >= 2 && plain[0] == group && plain[1] == action
}

func flagTakesValue(flag string) bool {
	switch flag {
	case "-R", "--repo", "-H", "--hostname", "--jq", "--template", "-t", "--title", "-b", "--body",
		"-F", "--body-file", "-a", "--assignee", "-l", "--label", "-p", "--project", "-m", "--milestone",
		"-B", "--base", "--head", "--reviewer", "--source-branch", "--target-branch":
		return true
	}
	return false
}
