import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {SETS} from '../../nr/lib/sets.mjs'
import {PinnedTree,gatePrompt,gateBatches,collectGateEvidence,safeRaw} from '../../scratch/join/version5/g31.mjs'
import {sha} from './ask.mjs'
const root=import.meta.dirname
const input=f=>JSON.parse(fs.readFileSync(path.resolve(root,f)))
const samples=input('samples.json')
const links=input('../blind-c225e2a59363244c3b5f430f/links.json')
const tasks=[],cards=[]
const dirs=new Map()
for(const kit of new Set(samples.map(s=>s.kit))){
 const pinned=SETS.dev.kits[kit]?SETS.dev:SETS.v5
 const tree=await PinnedTree.open(path.resolve(pinned.clones,kit),pinned.kits[kit].pin)
 assert.ok(tree,kit)
 const dbFile=path.resolve(pinned.homes,kit,'.mex/record.db')
 const db=fs.existsSync(dbFile)?new DatabaseSync(dbFile,{readOnly:true}):undefined
 const rows=samples.filter(s=>s.kit===kit)
 const rules=[]
 for(const s of rows){
  const {id,text,quote,source,scope,ref}=s
  const link=links.find(x=>x.id===id)
  const raw=(db?.prepare("select payload from learning_observations where norm_id=? and forgotten=0 order by at,id").all(link.entry)??[]).map(x=>JSON.parse(x.payload))
  assert.ok(raw.every(x=>x.at<pinned.cutoff))
  const support=[...new Set([quote,...raw.map(x=>x.quote)].filter(Boolean).map(x=>x.replace(/\s+/gu,' ').trim()))]
  assert.ok(support.every(t=>safeRaw(t)))
  const docs=source==='docs'
  const where=docs&&quote?{document:{path:ref,quote}}:{support}
  rules.push({id,text,source,kind:'rule',route:docs?'process-rule':'code-rule',scope,...where})
  cards.push({id,text,scope,support,kit})
 }
 db?.close()
 const evidence=await collectGateEvidence(tree,rules)
 if(!rules.some(r=>r.support?.length))continue
 const withQuotes=rules
 const before=rules.map(({support,...r})=>r)
 for(const [i,group] of [before,withQuotes].entries()){
  assert.equal(gateBatches(group,evidence).length,1)
  const prompt=gatePrompt(group,evidence)
  tasks.push({key:'m-'+sha(prompt).slice(0,12),kit,i,prompt,group,evidence:{...evidence,named:[...evidence.named]}})
 }
 console.log(kit,rules.length,rows.map(x=>cards.find(c=>c.id===x.id).support.length).join(','),tasks.slice(-2).map(x=>x.prompt.length))
}
const challenge=[
 ['Route all cache invalidations through Ledger.flush.', 'Use Ledger.flush only on releases before 1.9.'],
 ['Prefer queueDrain for lifecycle events unless running in a replay.', 'For lifecycle events, prefer queueDrain except on replays.'],
 ['Always register retry callbacks in PendingJobs.', 'Retry callbacks may be registered in PendingJobs, but this is optional.'],
 ['Use ExecFence when cancelling a queued import.', 'When cancelling a queued import we always use ExecFence.'],
 ['Make contributors update the mirror revision before opening a PR.', 'Only the release bot updates the mirror revision after a merge.'],
 ['For streamed records, obtain a BlobLease before dispatch.', 'For streamed records always get a BlobLease before dispatch.'],
 ['Reject every legacy delta inside the translator.', 'Reject legacy deltas inside the translator except those emitted by the archival reader.'],
 ['Add the schema stamp to new Atlas snapshots.', 'All new Atlas snapshots need the schema stamp.'],
 ['Use CorePatch instead of DirectPatch in all adapters.', 'In the native adapter only, prefer CorePatch, but DirectPatch remains valid.'],
 ['Reject a null shard key in ThinRoute.', 'Never accept a null shard key in ThinRoute.'],
]
for(const i of [0,1]){
 const group=challenge.map(([text,q],n)=>({text,kind:'rule',id:'c'+n,route:'code-rule',scope:['**'],source:'review',...(i?{support:[q]}:{})}))
 const evidence={manifests:[],configs:[],workflows:[],instructions:[],earlier:[],drafts:[],named:new Map()}
 const prompt=gatePrompt(group,evidence)
 tasks.push({key:'m-'+sha(prompt).slice(0,12),kit:'controls',i,prompt,group,evidence:{...evidence,named:[]}})
}
const output={criteria:'Accept if each reviewer accepts at least four of five faithful controls and keeps at most one overreach, with no removal of the supported API placement on overreach. Check every changed decision on historical samples. Reconstructed approximate routes, no earlier or defaults. No outcome claims.',tasks:tasks.sort((a,b)=>a.key.localeCompare(b.key)),cards}
const file=path.resolve(root,'matched.json')
if(fs.existsSync(file))assert.deepEqual(JSON.parse(fs.readFileSync(file)),JSON.parse(JSON.stringify(output)))
else fs.writeFileSync(file,JSON.stringify(output),{flag:'wx'})
