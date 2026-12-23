const fs=require('node:fs'), path=require('node:path'),cp=require('node:child_process')
const root=path.join(__dirname,'startup-a','native')
const replace=(f,t)=>{let p=path.join(root,f),src=fs.readFileSync(p,'utf8');fs.writeFileSync(p,t(src))}
// Overlay the work in this branch, never the unrelated working tree.
for(const f of cp.execFileSync('git',['ls-files','-m','-o','--exclude-standard','native'],{encoding:'utf8'}).trim().split('\n')){
 if(f.startsWith('native/')&&f.endsWith('.go'))fs.copyFileSync(f,path.join(root,f.slice(7)))
}
const files=['pattern/names.go','brief/coverage.go','internal/gitstate/position.go','record/project.go','record/advisories.go','index/imports.go','graph/store.go']
for(const file of files)replace(file,src=>{
 src=src.replaceAll('\r\n','\n')
 if(!src.includes('"sync"'))src=src.replace('"regexp"','"regexp"\n"sync"')
 const names=[]
 src=src.replace(/^((?:var |\s+)(\w+)\s*= )(regexp\.MustCompile\(.*\))$/gm,(line,start,name,init)=>{
 names.push(name);return start+'sync.OnceValue(func() *regexp.Regexp {return '+init+'})'
 })
 if(file==='pattern/names.go')src=src.replace('params = []*regexp.Regexp{','params = sync.OnceValue(func() []*regexp.Regexp {return []*regexp.Regexp{').replace('\n\t}\n)\n\n// patternWords','\n\t}})\n)\n\n// patternWords').replace('range params {','range params() {')
 for(const name of names)src=src.replace(new RegExp('\\b'+name+'\\.','g'),name+'().')
 console.log(file,names.length)
 return src
})
cp.execFileSync('gofmt',['-w',...files],{cwd:root})
