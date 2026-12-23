from pathlib import Path
import json,hashlib,subprocess,sys,difflib
r=Path(__file__).resolve().parent
p=r/'next'
base=r.parents[1]/'join'/'src'
agent=r/'review-safety'
pins=json.loads((agent/'pins.json').read_text())
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
f={}
for key,digest in pins['base'].items():
 k='learn-deeper/'+key
 assert sha(base/k)==digest and sha(agent/'proposed'/key)==pins['proposed'][key]
 f[k]=(agent/'proposed'/key).read_text(encoding='utf8')
def read(k):
 return f.setdefault(k,(base/k).read_text(encoding='utf8'))
def change(k,*pairs):
 x=read(k)
 for a,b in pairs:
  assert x.count(a)==1,(k,a[:80],x.count(a));x=x.replace(a,b)
 f[k]=x
k='learn-deeper/offer.ts'
change(k,('import { estimateMinutes,','import { scopeReservation } from "./scope-review.js";\nimport { estimateMinutes,'),
('''// The forecast uses the writer's projection of one draft per 15 inputs.
// Admission still checks every real prompt against the approved ceiling.
export function scopeReviewEstimate({ candidates }: ReturnType<typeof emptyCensus>): number {''',
'''// Keep the writer's projection of one draft per 15 non-document inputs.
function projectedDrafts({ candidates }: ReturnType<typeof emptyCensus>): number {'''),
('return Math.ceil(inputs / 15) * 600;', 'return Math.ceil(inputs / 15);'),
('const scopeCost = github', 'const drafts = github'),
('? scopeReviewEstimate(census) : 0;', '''? projectedDrafts(census) : 0;
    const scopeFor = (chosen: LearningPlan["agent"]) => scopeReservation(drafts, census.triageBatches > 1, chosen);
    let { estimate: scopeCost, ceiling: scopeLimit } = scopeFor(agent);'''),
('agent = id;\n      current = inventoryFor(agent);','''agent = id;
      current = inventoryFor(agent);
      ({ estimate: scopeCost, ceiling: scopeLimit } = scopeFor(agent));'''),
('current.ceiling + quoteCeiling(scopeCost) +','current.ceiling + scopeLimit +'),
('current.ceiling + quoteCeiling(scopeCost) }','current.ceiling + scopeLimit }'))
k='learn-deeper/scope-review.ts'
change(k,('import { safeRaw }', '''import { tokenCount } from "../model-runner/consent.js";
import { promptEstimate, quoteCeiling, type LearningPlan } from "./plan.js";
import { safeRaw }'''),
('const maxBytes = 26_000;', '''const maxBytes = 26_000;

// Estimate likely use separately from the reservation needed before a call
// starts. The early window can strand a partial batch. Long citations or
// more drafts than projected can still cause an ordinary ceiling wait.
export function scopeReservation(drafts: number, early: boolean, agent: LearningPlan["agent"]) {
  if (!drafts) return { estimate: 0, ceiling: 0 };
  const batches = Math.ceil(drafts / limit) + Number(early);
  const full = promptEstimate(fixed + " ".repeat(maxBytes), agent, Math.min(limit, drafts));
  // A small group still pays for instructions, the reply and the agent prefix.
  const estimate = Math.max(600 * drafts, 4_000 * batches) + batches * full.cache_read;
  return { estimate, ceiling: Math.max(quoteCeiling(estimate), batches * tokenCount(full)) };
}'''))
k='learn-deeper/__tests__/offer.test.ts'
change(k,('import { LEARN_KIND, Plan, reviewWindow }', '''import { scopeReservation } from "../scope-review.js";
import { LEARN_KIND, Plan, reviewWindow }'''),
('census: { ...initial.census!, candidates: { doc: 120, "review-thread": 16 } }', 'census: { ...initial.census!, triageBatches: 2, candidates: { doc: 120, "review-thread": 16 } }'),
('const price = enabled ? { estimate: 11200, ceiling: 16800 } : { estimate: 10000, ceiling: 15000 };','''const allowance = scopeReservation(enabled ? 2 : 0, true, params.agent);
    const price = { estimate: 10000 + allowance.estimate, ceiling: 15000 + allowance.ceiling };'''))
k='learn-deeper/__tests__/scope-review.test.ts'
change(k,('import { expect, it }', '''import { enqueueModelBatch, claimModelBatch } from "../../model-runner/budget-queue.js";
import { tokenCount } from "../../model-runner/consent.js";
import { openRecord, projectIdentity } from "../../record/index.js";
import { enqueueJob } from "../../record/jobs.js";
import { mkdtempSync, rmSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import "../job.js";
import { LEARN_KIND, promptEstimate } from "../plan.js";
import { scopeReservation } from "../scope-review.js";
import { expect, it }'''))
f[k]+='''
it.each(["codex", "claude-code"] as const)("admits the first full review prompt within its own %s allowance", agent => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "mex-review-cost-")));
  const writer = openRecord({ home: join(root, "home"), projectPath: root, isNetwork: () => false });
  try {
    const projectId = writer.register(projectIdentity(root)).id;
    const { job } = enqueueJob(writer, { kind: LEARN_KIND, projectId });
    const allowance = scopeReservation(1, false, agent);
    const estimate = promptEstimate(batch.fixed + " ".repeat(26_000), agent, 1);
    expect(allowance.ceiling).toBeGreaterThanOrEqual(tokenCount(estimate));
    const queued = enqueueModelBatch(writer, {
      agent: agent === "codex" ? "codex" : "claude", model: agent === "codex" ? "gpt-5" : "opus",
      projectPath: root, job: { jobId: job.id, batch: 0, projectId },
      consented: { ceiling: allowance.ceiling, estimate },
    });
    expect(claimModelBatch(writer, queued)).toBeUndefined();
    expect(scopeReservation(1, true, agent).ceiling).toBeGreaterThanOrEqual(2 * tokenCount(estimate));
    expect(scopeReservation(17, false, agent).ceiling).toBeGreaterThan(scopeReservation(16, false, agent).ceiling);
    expect(scopeReservation(0, true, agent)).toEqual({ estimate: 0, ceiling: 0 });
  } finally {
    writer.close();
    rmSync(root, { recursive: true, force: true });
  }
});

it("reprices cached input when the selected runner changes", () => {
  const codex = scopeReservation(16, true, "codex"), claude = scopeReservation(16, true, "claude-code");
  expect(codex.estimate).toBeGreaterThan(claude.estimate);
  expect(codex.ceiling).toBeGreaterThan(claude.ceiling);
});
'''
k='knowledge/gate.ts'
old=read(k)
a=old.index('    const refusals = proposals.some')
z=old.index('    const learnedClaims',a)
chunk=old[a:z]
logic=chunk[chunk.index('    const refusedIds'):].replace('    const refusedIds', '    const ids').replace('    const refusedClaims','    const claims')
change(k,('claimHash, localSettings, retiredClaimHashes','claimHash, learnedRefusals, retiredClaimHashes'),
(chunk,'''    const { ids: refusedIds, claims: refusedClaims } = proposals.some(p => p?.producer === "learn-deeper")
      ? learnedRefusals(writer, projectId) : { ids: new Set<string>(), claims: new Set<string>() };
'''))
k='knowledge/state.ts'
change(k,('export function retiredClaimHashes(','''// A rejected claim can outlive the entry file. Check it before rewriting
// a draft as well as at the point where knowledge is published.
export function learnedRefusals(reader: RecordReader | RecordWriter, projectId: string) {
  const refusals = localSettings(reader, projectId, "learning.deep.refused.", 8192);
'''+''.join(line[2:] for line in logic.splitlines(True))+'''  return { ids, claims };
}

export function retiredClaimHashes('''))
k='learn-deeper/pipeline.ts'
change(k,('claimHash, retiredClaimHashes, tombstone','claimHash, learnedRefusals, retiredClaimHashes, tombstone'),
('  const protectedClaims = new Set(saved.map(item => claimHash(item.claim)));','''  const { writer, job } = input.context;
  const protectedClaims = retiredClaimHashes(writer, job.project_id!);
  for (const hash of learnedRefusals(writer, job.project_id!).claims) protectedClaims.add(hash);
  for (const item of saved) protectedClaims.add(claimHash(item.claim));'''))
k='learn-deeper/__tests__/scope-pipeline.test.ts'
change(k,('import { setCheckoutEnabled }','''import { claimHash } from "../../knowledge/state.js";
import { setCheckoutEnabled }'''),
('  { name: "respects an older offer','''  { name: "never rewrites a refused draft even if its old file is missing", version: 42, approved: true, review: false, refused: true },
  { name: "respects an older offer'''),
('    const prefix = "learning.deep.v2."', '''    if ("refused" in row) put.run(project, "learning.deep.refused.previous", JSON.stringify([claimHash(broad)]));
    const prefix = "learning.deep.v2."'''))
k='learn-deeper/__tests__/scope-review.test.ts'
change(k,('import { scopeReservation } from "../scope-review.js";\n',''),('import { scopeBatches, scopeEdits }','import { scopeBatches, scopeEdits, scopeReservation }'))
patch=''
for name,edited in f.items():
 dest=p/'proposed'/name
 dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(edited,encoding='utf8',newline='\n')
 patch+=''.join(difflib.unified_diff((base/name).read_text(encoding='utf8').splitlines(True),edited.splitlines(True),fromfile='a/src/'+name,tofile='b/src/'+name))
(p/'change.patch').write_text(patch,encoding='utf8',newline='\n')
(p/'pins.json').write_text(json.dumps({'base':{k:sha(base/k) for k in f},'proposed':{k:sha(p/'proposed'/k) for k in f},'diff':sha(p/'change.patch')},indent=2))
(p/'vitest.mts').write_text((agent/'vitest.mts').read_text().replace('/src/learn-deeper/','/src/').replace("!key.startsWith('__tests__/')","!key.includes('__tests__/')").replace("'original':'proposed'","'original':'proposed'").replace("return fs.readFileSync(path.join(scratch,folder,key),'utf8')","if(folder==='proposed')return fs.readFileSync(path.join(scratch,folder,key),'utf8')"),encoding='utf8')
subprocess.run(['git','--no-optional-locks','apply','--check',str(p/'change.patch')],cwd=base.parent,check=True)
print('candidate ready',len(f),sha(p/'change.patch'))
