"""Offline check of the first official post-read block and fresh, paired edits."""
from pathlib import Path
import argparse
import re
import json
from follow import IDS,original
from prepare import HERE,ROOT,MODELS,inputs,icon_tasks,prompt,sha,write
from score import decode,evaluate,receipt

OUT=HERE/"ref46"
THIRD=ROOT/"audit/third"
REV="23caaf960044b2d28591a243fe14115a8781523f"
TAG={"original":"original","gated":"claude"}
EVENT="read devicon.json"
G38=HERE/"followups/g38"


def content(text):
    match=re.fullmatch(r"\[mex ([0-9a-f]{24})\]\n([\s\S]+)",text)
    if not match:
        raise ValueError("missing native envelope")
    return match.group(2)


def trace(arm):
    tag=TAG[arm]
    source=ROOT/"audit/practice"/("ref46-"+tag)/"2659-candidate"
    log=(source/"calls.jsonl").read_bytes()
    raw=(source/"trace.json").read_bytes()
    t=decode(raw.decode())
    assert [decode(line) for line in log.decode().splitlines()]==t["trace"]
    assert (t["kit"],t["pr"],t["set"],t["v"],t["arm"],t["productRev"])==("devicon",2659,"dev",3,"candidate",REV)
    entryfile=(THIRD/("icons-"+tag+".json")).read_bytes()
    assert sha(entryfile)==t["entriesSha"]
    catalog=decode(entryfile.decode())
    assert all(x["defaults"] and x["moment"]=="start" and not x["doubted"] and not x["named"] for x in t["ruleLines"])
    window=t["trace"][:5]
    assert [c["tag"] for c in window]==["start","prompt","preRead devicon.json","postRead devicon.json",EVENT]
    assert all(c["seq"]==i and c["rc"]==0 and not c["error"] and not c["malformed"] and
               not c["denied"] and not c["blocked"] for i,c in enumerate(window))
    assert not any(x["text"] for x in window[1:4])
    c=window[-1]
    assert c["target"]=="devicon.json" and c["event"]=="PostToolBatch"
    wire=decode(c["raw"])
    assert wire=={"hookSpecificOutput":{"hookEventName":c["event"],"additionalContext":c["text"]}}
    assert c["channels"]==[{"name":"additionalContext","text":c["text"],"visible":True}]
    block=c["text"]
    names=re.findall(r"\bmx_deep[a-f0-9]{32}\b",block)
    assert names==[item["id"] for item in t["delivered"] if item["at"]==EVENT]
    assert not any(item["at"]==EVENT for item in t["pointers"])
    assert all(any(e["mex"]["id"]==uid for e in catalog) for uid in names)
    identity={k:t[k] for k in ["productRev","cliSha","hookSha","base","head","at","fileInfo"]}
    audit=dict(origin=str(source.relative_to(ROOT).as_posix()),traceSha=sha(raw),callsSha=sha(log),
               entriesSha=t["entriesSha"],seq=c["seq"],rawSha=sha(c["raw"]),nativeSha=sha(block),
               bodySha=sha(content(block)),delivered=names)
    return dict(start=[x["text"] for x in t["ruleLines"]],native=block,identity=identity,audit=audit,
                installed=[x["mex"]["id"] for x in catalog])


def frozen():
    batch=original("batch.json")
    private=original("keys.json")["private"]
    old={private[x["key"]]["case"]:x for x in batch if private[x["key"]]["kit"]=="devicon" and private[x["key"]]["arm"]=="mex"}
    raw=(G38/"batch.json").read_bytes()
    assert sha(raw)=="cf6bf488b145951a242ae72b3c02762cc2b322d6a4275878aac7700fd48ecc77"
    g38=decode((G38/"manifest.json").read_text(encoding="utf8"))
    gated={g38["receipts"][item["key"]]["case"]:item for item in decode(raw.decode())}
    return {"original":old,"gated":gated}


def prepare():
    selection=decode((THIRD/"refill.json").read_text(encoding="utf8"))
    assert selection["selected"][0]==2659 and selection["arms"]==["original","claude"]
    a,b=[selection["families"][key] for key in MODELS]
    assert a["arm"]==b["arm"]=="claude" and set(a["dropped"])==set(b["dropped"])
    data={arm:trace(arm) for arm in TAG}
    assert data["original"]["identity"]==data["gated"]["identity"]
    assert data["original"]["start"]==data["gated"]["start"]
    assert data["gated"]["installed"]==[x for x in data["original"]["installed"] if x not in a["dropped"]]
    assert set(data["original"]["installed"])-set(data["gated"]["installed"])==set(a["dropped"])
    src=inputs("devicon")
    examples={x["case"]:x for x in icon_tasks(src)}
    earlier=frozen()
    batch=[]; private={}
    for label,trace_data in data.items():
        fresh=dict(src,start=trace_data["start"],native=trace_data["native"])
        for name,case in examples.items():
            text=prompt(fresh,case,"mex")
            block=fresh["native"]
            assert text.count(block)==1
            ref=earlier[label][name]
            old_native=ref["prompt"].split("Additional context after the file read\n\n")[1].split("\n\nReturn only the replacement JSON.")[0]
            same=content(block)==content(old_native)
            assert prompt(dict(src,native=old_native),case,"mex")==ref["prompt"]
            key="ref46-"+sha("native-patch-"+sha(text))[:14]
            private[key]=dict(label=label,case=name,baseSha=sha(case["base"]),reference=ref["key"],
                              sameReadBody=same,identicalRead=block==old_native)
            batch.append(dict(key=key,prompt=text,sha256=sha(text)))
    assert len({r["key"] for r in batch})==4
    batch.sort(key=lambda r:r["key"])
    stand=data["original"]["start"]
    details=dict(identity=data["original"]["identity"],selectionSha=sha((THIRD/"refill.json").read_bytes()),
                 traceInputs={k:v["audit"] for k,v in data.items()},sharedDefaults=stand,
                 addedDefaults=[x for x in stand if x not in src["start"]],
                 removedDefaults=[x for x in src["start"] if x not in stand],cases=private)
    write(OUT/"manifest.json",details)
    print("Prepared",len(batch),"prompts. SHA-256",write(OUT/"batch.json",batch))
    return batch,private,examples


def score():
    batch,private,cases=prepare()
    old=original("results.json")["rows"]
    g=(G38/"results.json").read_bytes()
    assert sha(g)=="10ced88627aa4763b2560c1955034e3d4601884a946b43cc783b391f12dff12a"
    old.extend(decode(g.decode())["rows"])
    rows=[]
    for p in batch:
        meta=private[p["key"]]
        case=cases[meta["case"]]
        for family in MODELS:
            ref=next(row for row in old if row["key"]==meta["reference"] and row["family"]==family)
            text,receipt_meta=receipt(p,family)
            assert ref["model"]==receipt_meta["model"] and ref["effort"]==receipt_meta["effort"]
            assert receipt_meta["fingerprint"]!=ref["fingerprint"]
            verdict,patch=evaluate(case,"devicon.json",text)
            if patch:
                path="patches/"+sha(receipt_meta["fingerprint"])[:16]+".diff"
                write(OUT/path,patch)
                verdict["patch"]=path
            rows.append(dict(key=p["key"],family=family,**meta,**receipt_meta,**verdict,
                             referenceSuccess=ref["success"],matchesPreviousFile=bool(verdict.get("fileSha")==ref["fileSha"])))
    assert len({r["fingerprint"] for r in rows})==8
    paired=[]
    for family in MODELS:
        for case in cases:
            outcomes={r["label"]:r["success"] for r in rows if r["family"]==family and r["case"]==case}
            assert set(outcomes)==set(TAG)
            paired.append(dict(family=family,case=case,**outcomes))
            print(paired[-1])
    write(OUT/"results.json",dict(batchSha=sha((OUT/"batch.json").read_bytes()),rows=rows,paired=paired))


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("command",choices=["prepare","score"])
    args=parser.parse_args()
    (prepare if args.command=="prepare" else score)()
