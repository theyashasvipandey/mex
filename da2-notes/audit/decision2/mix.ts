import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {parseEntry} from '../../join/src/knowledge/entry'
import {SETS} from '../../nr/lib/sets.mjs'
import assert from 'node:assert/strict'
const root='../audit/decision2/'
const current=JSON.parse(readFileSync(SETS.dev.entries.cur+'/otel-python-contrib/entries.json','utf8'))
const path=root+'case-p10Wdh/.mex/projects/g-5ffbc3ee2e56fd8c5220b127/notes/mx_deepc85e7d05c29444407e6bd44b9701ad9d.md'
const added=parseEntry(readFileSync(path,'utf8'))
assert.equal(current.length,96)
assert.ok(!current.some(row=>row.mex.id===added.mex.id||row.text===added.text))
const entries=[...current,added]
console.log(entries.length,added.text)
const save=(path,v)=>{if(existsSync(path))assert.equal(readFileSync(path,'utf8'),v);else writeFileSync(path,v,{flag:'wx'})}
save(root+'mix.json',JSON.stringify(entries))
const driver=readFileSync('../audit/one-third.mjs','utf8')
 .replaceAll('from "../nr/','from "../../nr/').replaceAll('from "./','from "../')
 .replaceAll('await import("../" + folder','await import("../../" + folder')
 .replace('path.resolve(import.meta.dirname, "..")','path.resolve(import.meta.dirname, "../..")')
 .replace('path.join(import.meta.dirname, "practice")','path.join(import.meta.dirname, "../practice")')
 .replace('const entriesFile = path.join(S.entries.cur, kit, "entries.json");','const entriesFile = path.join(import.meta.dirname, "mix.json");')
assert.ok(driver.includes('const entriesFile = path.join(import.meta.dirname, "mix.json");'))
save(root+'augmented.mjs',driver)
