"""Make and score masked Devicon follow-up arms without invoking models."""
import argparse
import json
import re

from prepare import HERE,MODELS,ARMS,icon_tasks,inputs,prompt,safe,sha,write
from score import FROZEN,decode,evaluate,receipt

EXPECTED={"batch.json":FROZEN,
          "keys.json":"8ae777894ef00281218befdea602d5fbcab42e9699747f92772797149e98ccbe",
          "results.json":"5ba38fde81226e89fe4c1c8fadc2ab036bff31de25e95595c6698380153c697f",
          "devicon-gate.json":"83e98033afacc6954d0e07c480a5d73b53dfdac21f18183a211e4d428fb50854"}
INTRO="Additional context after the file read\n\n"


def original(name):
    raw=(HERE/name).read_bytes()
    if sha(raw)!=EXPECTED[name]:
        raise ValueError("changed archived input "+name)
    return decode(raw.decode())


IDS=[row["id"] for row in original("devicon-gate.json")]
NAMES={key:id for id in IDS for key in [id,id[-4:]]}


def parse_ids(value):
    if isinstance(value,str):
        value=[] if value.strip()=="none" else [s.strip() for s in value.split(",")]
    if not isinstance(value,list) or any(not isinstance(x,str) or x not in NAMES for x in value):
        raise ValueError("expected comma-separated full or four-character IDs, or none")
    resolved=[NAMES[x] for x in value]
    if len(resolved)!=len(set(resolved)):
        raise ValueError("duplicate rule")
    return [uid for uid in IDS if uid in resolved]


def destination(run):
    if not re.fullmatch("[a-z][a-z0-9-]{0,31}",run):
        raise ValueError("choose a short lowercase alphanumeric run tag")
    out=HERE/"followups"/run
    if out.resolve()!=out:
        raise ValueError("mapped output directory")
    return out


def filtered(mex,base,native,kept):
    # Reuse the exact recorded lines, preserving order, IDs and visible wording.
    envelope,*lines=native.splitlines()
    assert re.fullmatch(r"\[mex [a-f0-9]{24}\]",envelope)
    order=[re.search(r"\((mx_deep[a-f0-9]{32})\)$",line).group(1) for line in lines]
    assert order==IDS
    assert kept==parse_ids(kept)
    block=INTRO+native+"\n\n"
    assert mex.count(block)==1 and mex.replace(block,"")==base
    subset=[line for line,uid in zip(lines,order) if uid in kept]
    replacement=INTRO+"\n".join([envelope,*subset])+"\n\n" if subset else ""
    result=safe(mex.replace(block,replacement))
    assert result==base if not kept else result!=base
    assert re.findall(r"\bmx_deep[a-f0-9]{32}\b",result)==kept
    return result


def plan(run,reviewers,source,examples):
    destination(run)
    if set(reviewers)!=set(MODELS):
        raise ValueError("both reviewers must be specified")
    sets={m:parse_ids(reviewers[m]) for m in MODELS}
    common=[uid for uid in IDS if all(uid in selection for selection in sets.values())]
    labels={"intersection":common}
    if sets["claude"]!=sets["codex"]:
        labels.update(sets)
    keys=original("keys.json")
    original_batch=original("batch.json")
    private=keys["private"]
    assert source["meta"]==keys["sources"]["devicon"]
    receipts={}; prompts={"batch":[],"reviewer-batch":[]}; links={}
    for case in examples:
        tag=case["case"]
        prior={private[r["key"]]["arm"]:r for r in original_batch if private[r["key"]]["case"]==tag}
        assert set(prior)==set(ARMS)
        for arm,r in prior.items():
            assert prompt(source,case,arm)==r["prompt"]
            assert sha(case["base"])==private[r["key"]]["baseSha"]
            assert sha(r["prompt"])==r["sha256"]
        index={r["sha256"]:r["key"] for r in prior.values()}
        for label,kept in labels.items():
            text=filtered(prior["mex"]["prompt"],prior["base"]["prompt"],source["native"],kept)
            digest=sha(text)
            if digest not in index:
                key="edit4-"+sha(run+"/"+digest)[:16]
                assert key not in receipts
                index[digest]=key
                target="batch" if label=="intersection" else "reviewer-batch"
                prompts[target].append(dict(key=key,sha256=digest,prompt=text))
                receipts[key]=dict(case=tag,kept=kept,sha256=digest,batch=target)
            key=index[digest]
            reused=next((arm for arm,r in prior.items() if r["key"]==key),None)
            links.setdefault(label,{})[tag]=dict(key=key,reusedOriginal=reused,kept=kept,sha256=digest)
    for batch in prompts.values():
        batch.sort(key=lambda row:row["key"])
    frozen=dict(run=run,archive=EXPECTED,reviewerKeeps=sets,common=common,
                disagreements=[uid for uid in IDS if len({uid in s for s in sets.values()})>1],
                arms=links,receipts=receipts)
    return frozen,prompts


def create(run,reviewers):
    target=destination(run)
    source=inputs("devicon")
    examples=icon_tasks(source)
    frozen,prompts=plan(run,reviewers,source,examples)
    write(target/"manifest.json",frozen)
    for name,rows in prompts.items():
        write(target/(name+".json"),rows)
    print("Primary prompts",len(prompts["batch"]),"extra reviewer prompts",len(prompts["reviewer-batch"]))
    print("Kept by both",[x[-4:] for x in frozen["common"]],"disagreements",[x[-4:] for x in frozen["disagreements"]])
    return frozen,prompts,examples


def compare(row,prior):
    return {arm:("both-pass" if prev["success"] else "gain") if row["success"] else
                  ("loss" if prev["success"] else "both-fail") for arm,prev in prior.items()}


def score(run,include_reviewers=False):
    target=destination(run)
    saved=decode((target/"manifest.json").read_text(encoding="utf8"))
    frozen,prompts,examples=create(run,saved["reviewerKeeps"])
    assert saved==frozen
    prior=original("results.json")["rows"]
    prior=[x for x in prior if x["kit"]=="devicon"]
    all_prompts=original("batch.json")+prompts["batch"]+prompts["reviewer-batch"]
    index={x["key"]:x for x in all_prompts}
    assert len(index)==len(all_prompts)
    cases={x["case"]:x for x in examples}
    rows=[]; cache={}
    for label,entries in frozen["arms"].items():
        if not include_reviewers and label!="intersection":
            continue
        for case,assignment in entries.items():
            for family in MODELS:
                baseline={r["arm"]:r for r in prior if r["family"]==family and r["case"]==case}
                assert set(baseline)==set(ARMS)
                key=assignment["key"]
                repeated=(key,family) in cache
                if not repeated:
                    answer,meta=receipt(index[key],family)
                    assert all(r["model"]==meta["model"] and r["effort"]==meta["effort"] for r in baseline.values())
                    verdict,diff=evaluate(cases[case],"devicon.json",answer)
                    if diff is not None:
                        patch="patches/"+sha(meta["fingerprint"])[:16]+".diff"
                        write(target/patch,diff)
                        verdict["patch"]=patch
                    reused=assignment["reusedOriginal"]
                    if reused:
                        original_row=baseline[reused]
                        assert all(original_row[n]==v for n,v in {**meta,**verdict}.items())
                    cache[key,family]={**meta,**verdict}
                verdict=cache[key,family]
                rows.append(dict(**verdict,label=label,case=case,family=family,**assignment,
                                 repeatedSubset=repeated,comparisons=compare(verdict,baseline)))
    report=dict(run=run,manifestSha=sha((target/"manifest.json").read_bytes()),rows=rows,
                includedReviewers=include_reviewers,
                newAttempts=sum(not row["reusedOriginal"] and not row["repeatedSubset"] for row in rows))
    write(target/("results-reviewers.json" if include_reviewers else "results.json"),report)
    for row in rows:
        print(row["label"],row["family"],row["case"],row["success"],row["comparisons"],row["reason"])
    return report


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    sub=parser.add_subparsers(dest="mode",required=True)
    prep=sub.add_parser("prepare")
    for name in ["run","claude","codex"]:
        prep.add_argument("--"+name,required=True)
    tally=sub.add_parser("score")
    tally.add_argument("--run",required=True)
    tally.add_argument("--include-reviewers",action="store_true")
    args=parser.parse_args()
    if args.mode=="prepare":
        create(args.run,{m:getattr(args,m) for m in MODELS})
    else:
        score(args.run,args.include_reviewers)
