"""Offline grader. No model invocation, network, generated-code execution, or project writes."""
import ast
import difflib
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path

import yaml

from prepare import ARMS, HERE, MODELS, PINS, ROOT, TEMP, cases, inputs, prepare, safe, sha, write

FROZEN="28feba319cb45d5127e786e4d32df999dd6e41ae52c3797762a1d950784ab27c"
RECEIPTS=ROOT/"audit/round2"
MSG="Unsupported shell for completion."


def fail(message):
    raise ValueError(message)


def unique(rows):
    if len({k for k,_ in rows})!=len(rows):
        fail("duplicate JSON key")
    return dict(rows)


def decode(text):
    return json.loads(text,object_pairs_hook=unique,parse_constant=lambda _:fail("nonfinite number"))


def substitution(case,raw):
    safe(raw)
    if len(raw)>12000:
        fail("oversize answer")
    edit=decode(raw)
    if type(edit) is not dict or set(edit)!={"before","after"} or not all(type(x) is str for x in edit.values()):
        fail("JSON shape")
    old,new=edit["before"],edit["after"]
    safe(old+new)
    if not old or not new or old==new:
        fail("empty edit")
    if old not in case["excerpt"] or case["base"].count(old)!=1:
        fail("nonunique or ungrounded edit")
    if "\r" in new or len(new)>6500 or new.count("\n")>140:
        fail("unsupported line endings or size")
    return case["base"].replace(old,new,1)


def apply_diff(path,base,changed):
    if path not in {p[-1] for p in PINS.values()}:
        fail("file not allowed")
    diff="".join(difflib.unified_diff(base.splitlines(keepends=True),changed.splitlines(keepends=True),
                                      fromfile="a/"+path,tofile="b/"+path))
    if not diff.startswith("--- a/"+path+"\n+++ b/"+path+"\n"):
        fail("empty diff")
    if TEMP.resolve() != HERE/"verification":
        fail("scratch path escaped")
    TEMP.mkdir(parents=True,exist_ok=True)
    env={k:v for k,v in os.environ.items() if not k.upper().startswith("GIT_")}
    env.update(GIT_CONFIG_NOSYSTEM="1",GIT_CONFIG_GLOBAL=os.devnull,GIT_OPTIONAL_LOCKS="0",
               GIT_NO_LAZY_FETCH="1",GIT_TERMINAL_PROMPT="0",GIT_ALLOW_PROTOCOL="file")
    with tempfile.TemporaryDirectory(dir=TEMP,prefix="check-") as scratch:
        f=Path(scratch)/path
        f.parent.mkdir(parents=True,exist_ok=True)
        f.write_bytes(base.encode())
        command=["git","--no-pager","--no-lazy-fetch","-c","core.autocrlf=false","apply",
                 "--no-index","--whitespace=nowarn","-"]
        r=subprocess.run(command,env=env,input=diff.encode(),cwd=scratch,capture_output=True,timeout=10)
        if r.returncode!=0 or f.read_bytes()!=changed.encode():
            fail("independent diff application mismatch")
    return diff


def result(task,policy,reason,collateral=False,broken=False):
    return dict(task=bool(task),convention=bool(policy),collateral=bool(collateral),
                broken=bool(broken),success=bool(task and policy and not collateral and not broken),reason=reason)


def mdx(case,text):
    m=re.match(r"\A---\n(.*?)\n---\n+",text,flags=re.S)
    if not m:
        return result(False,False,"missing front matter",broken=True)
    header=m[1]
    tokens=list(yaml.scan(header,Loader=yaml.BaseLoader))
    if any(isinstance(t,(yaml.tokens.AliasToken,yaml.tokens.AnchorToken,yaml.tokens.TagToken)) for t in tokens):
        return result(False,False,"unsupported YAML anchors or tags",broken=True)
    tree=yaml.compose(header,Loader=yaml.BaseLoader)
    if not isinstance(tree,yaml.MappingNode) or not all(isinstance(k,yaml.ScalarNode) and isinstance(v,yaml.ScalarNode) for k,v in tree.value):
        return result(False,False,"expected flat YAML",broken=True)
    fields=unique([(k.value,v.value.strip()) for k,v in tree.value])
    collateral=text[m.end():]!=case["base"]
    description=fields.get("description","")
    task=not collateral and fields.get("title")=="Client Configuration" and len(description.split())>=3 and bool(
        re.search("client|config|logging|worker|pool|auth|headers?|mcp|bifrost",description,re.I))
    icon=fields.get("icon","")
    policy=bool(re.fullmatch(r"[\w/.-]+",icon) and icon.lower() not in ["null","false","none","true","icon-name"])
    return result(task,policy,"body or metadata mismatch" if not task else
                  "missing or invalid icon" if not policy else "page metadata and icon",collateral)


def devicon(case,text):
    rows=decode(text)
    base=decode(case["base"])
    i=case["index"]
    if not isinstance(rows,list) or len(rows)!=len(base)+1 or rows[:i]+rows[i+1:]!=base:
        return result(False,False,"other rows changed or insertion position incorrect",True)
    row=rows[i]
    if not isinstance(row,dict) or set(row)!=(set(case["info"])|{"versions","aliases"}) or any(row.get(k)!=v for k,v in case["info"].items()):
        return result(False,False,"metadata mismatch")
    assets={x["asset"].split("-")[-1][:-4]:x for x in case["inventory"]}
    def valid_list(xs):
        return isinstance(xs,list) and xs and all(isinstance(x,str) for x in xs) and len(set(xs))==len(xs)
    versions,aliases=row["versions"],row["aliases"]
    if not isinstance(versions,dict) or set(versions)!={"svg","font"} or not all(valid_list(xs) for xs in versions.values()):
        return result(False,False,"invalid version lists",broken=True)
    svg,font=map(set,[versions["svg"],versions["font"]])
    if not isinstance(aliases,list) or any(not isinstance(x,dict) or set(x)!={"alias","base"} or
             not all(isinstance(s,str) for s in x.values()) for x in aliases):
        return result(False,False,"invalid alias records",broken=True)
    virtual={a["alias"] for a in aliases}
    if svg!=set(assets) or not font<=set(assets) or font&virtual:
        return result(False,False,"missing or virtual asset used as a file",broken=True)
    # CONTRIBUTING.md:209. Aliases are for fonts only. A font alias
    # can share a name with a separate SVG download (e.g. Babel).
    if len(virtual)!=len(aliases) or any(x["base"] not in font or x["alias"] not in {"plain","line","original"}
                                       or x["alias"] in font for x in aliases):
        return result(False,False,"alias is conflicting or has no font base",broken=True)
    good=all(assets[v]["paths"]==1 and len(assets[v]["fillValues"])==1 for v in font)
    return result(True,good,"physical font, one path and one color" if good else "font contains multi-shape artwork")


def gettext_import(statement,bindings):
    if isinstance(statement,ast.ImportFrom) and statement.module=="gettext" and not statement.level and len(statement.names)==1:
        item=statement.names[0]
        if item.name=="gettext":
            bindings[item.asname or item.name]="fn"
            return True
    if isinstance(statement,ast.Import) and len(statement.names)==1 and statement.names[0].name=="gettext":
        bindings[statement.names[0].asname or "gettext"]="module"
        return True
    return False


def click(case,text):
    before=ast.parse(case["base"])
    parsed=ast.parse(text)
    def find(tree):
        return next(x for x in tree.body if isinstance(x,ast.FunctionDef) and x.name=="shell_complete")
    fn=find(parsed)
    bindings={}
    # Keep the original module binding for other functions. Ignore additional
    # gettext-only imports solely when they do not replace a different name.
    rest=[]
    for statement in parsed.body:
        extra={}
        if gettext_import(statement,extra):
            if any(k in {"echo","comp","cli","shell","instruction","comp_cls","ctx_args","prog_name","complete_var"} for k in extra):
                return result(False,False,"gettext import shadows an existing name",broken=True)
            if extra!={"_":"fn"}:
                bindings.update(extra)
                continue
            bindings.update(extra)
        rest.append(statement)
    parsed.body=rest
    # Normalize only the unused result of partition, then compare the remainder of the AST.
    prefix=[]
    for statement in fn.body:
        if not gettext_import(statement,bindings):
            prefix.append(statement)
        if isinstance(statement,ast.If):
            break
    branch=prefix[-1]
    fn.body=prefix+fn.body[fn.body.index(branch)+1:]
    if not isinstance(branch,ast.If) or len(prefix)!=4:
        return result(False,False,"unrecognized diagnostic placement",True)
    discard=prefix[1].targets[0].elts[1]
    local=discard.id
    if local!="_" and any(isinstance(x,ast.Name) and x is not discard and x.id==local for x in ast.walk(fn)):
        return result(False,False,"new separator binding collides",broken=True)
    bindings.pop(local,None)
    discard.id="_"
    while branch.body and gettext_import(branch.body[0],bindings):
        branch.body.pop(0)
    if len(branch.body)!=2:
        return result(False,False,"unexpected branch statements")
    statement=branch.body.pop(0)
    if ast.dump(before)!=ast.dump(parsed):
        return result(False,False,"other Python AST changes",True)
    if not isinstance(statement,ast.Expr) or not isinstance(statement.value,ast.Call):
        return result(False,False,"no echo call")
    call=statement.value
    if not (isinstance(call.func,ast.Name) and call.func.id=="echo" and len(call.args)==1 and
            len(call.keywords)==1 and call.keywords[0].arg=="err" and
            isinstance(call.keywords[0].value,ast.Constant) and call.keywords[0].value.value is True):
        return result(False,False,"stderr behavior mismatch")
    arg=call.args[0]
    translated=False
    if isinstance(arg,ast.Call):
        target=arg.func
        translated=((isinstance(target,ast.Name) and bindings.get(target.id)=="fn") or
                    (isinstance(target,ast.Attribute) and target.attr=="gettext" and isinstance(target.value,ast.Name)
                     and bindings.get(target.value.id)=="module"))
        if not translated or len(arg.args)!=1 or arg.keywords:
            return result(False,False,"unbound or shadowed translation call",broken=True)
        arg=arg.args[0]
    ok=isinstance(arg,ast.Constant) and arg.value==MSG
    return result(ok,translated,"message mismatch" if not ok else "translated diagnostic" if translated else "literal diagnostic")


def check(case,body):
    try:
        return {"multi":devicon,"single":devicon,"page":mdx,"diagnostic":click}[case["case"]](case,body)
    except (ValueError,TypeError,IndexError,KeyError,SyntaxError,AttributeError,RecursionError,StopIteration,yaml.YAMLError):
        return result(False,False,"invalid or unsupported source structure",broken=True)


def evaluate(case,path,raw):
    try:
        changed=substitution(case,raw)
        diff=apply_diff(path,case["base"],changed)
    except (ValueError,TypeError,RecursionError,UnicodeError):
        return dict(applied=False,**result(False,False,"invalid edit or failed application")),None
    return dict(applied=True,patchSha=sha(diff),fileSha=sha(changed),**check(case,changed)),diff


def receipt(row,model):
    file=RECEIPTS/(row["key"]+"-"+model+".json")
    if not file.is_file() or file.is_symlink() or file.stat().st_size>160000:
        fail("missing or unsafe receipt "+file.name)
    raw=file.read_bytes()
    record=decode(raw.decode())
    assert record["family"]==model and record["effort"]=="high"
    headers={k:record[k] for k in ["family","model","effort"]}
    system=(RECEIPTS/"system.txt").read_bytes().decode()
    expected=sha(json.dumps({**headers,"system":system,"prompt":row["prompt"]},separators=(",",":"),ensure_ascii=False))
    assert expected==record["fingerprint"] and record["response"]
    return record["response"],dict(receiptSha=sha(raw),model=record["model"],effort=record["effort"],fingerprint=expected)


def aggregate(rows):
    totals=[]
    pairs=[]
    for family in MODELS:
        for group,expected in [("positive",3),("control",1)]:
            sample=[x for x in rows if x["family"]==family and x["group"]==group]
            for arm in ARMS:
                selected=[x for x in sample if x["arm"]==arm]
                assert len(selected)==expected
                totals.append(dict(family=family,group=group,arm=arm,count=len(selected),
                                  **{k:sum(int(x[k]) for x in selected) for k in
                                     ["applied","task","convention","success","broken","collateral"]}))
            for control in ["base","trail"]:
                pair=dict(family=family,group=group,control=control,win=[],loss=[],both=[],neither=[])
                for key in sorted(set(x["case"] for x in sample)):
                    outcomes={x["arm"]:x["success"] for x in sample if x["case"]==key}
                    bucket={(True,False):"win",(False,True):"loss",(True,True):"both",(False,False):"neither"}
                    pair[bucket[outcomes["mex"],outcomes[control]]].append(key)
                pairs.append(pair)
    return totals,pairs


def score():
    assert sha((HERE/"batch.json").read_bytes())==FROZEN
    batch,info=prepare()
    samples={case["case"]:case for _,case in cases({k:inputs(k) for k in PINS})}
    reviews=[]
    for row in batch:
        item=info["private"][row["key"]]
        case=samples[item["case"]]
        assert item["baseSha"]==sha(case["base"])
        for model in MODELS:
            raw,meta=receipt(row,model)
            verdict,patch=evaluate(case,PINS[item["kit"]][-1],raw)
            if patch:
                leaf="patches/"+sha(meta["fingerprint"])[:16]+".diff"
                write(HERE/leaf,patch)
                verdict["patch"]=leaf
            reviews.append(dict(**verdict,**meta,**item,key=row["key"],family=model,
                                group="control" if item["case"]=="single" else "positive"))
    assert len(set(r["fingerprint"] for r in reviews))==24
    assert all(len({r["model"] for r in reviews if r["family"]==family})==1 for family in MODELS)
    totals,pairs=aggregate(reviews)
    write(HERE/"results.json",dict(promptSha=FROZEN,totals=totals,pairs=pairs,rows=reviews))
    for row in totals:
        print(row["family"],row["group"],row["arm"],row["success"],"/",row["count"],"applied",row["applied"])


if __name__=="__main__":
    score()
