"""Verify additional scope and stale-target issues in two development pins."""
from pathlib import Path
import re
import json
import subprocess
import os
from prepare import HERE,ROOT,write,sha


def inspect(kit,pin):
    repo=ROOT/"dev/repos"/kit
    def git(*args):
        return subprocess.check_output(["git","--no-lazy-fetch","--no-pager","--no-optional-locks",
           "-C",str(repo),*args],env={**os.environ,"GIT_ALLOW_PROTOCOL":"file","GIT_NO_LAZY_FETCH":"1",
           "GIT_OPTIONAL_LOCKS":"0"},stdin=subprocess.DEVNULL,timeout=30).decode()
    assert git("rev-parse","HEAD").strip()==pin
    assert not git("status","--porcelain=v1","--untracked-files=no").strip()
    raw=(ROOT/"dev/results-r5m"/kit/"entries.json").read_bytes()
    rules={x["mex"]["id"][-4:]:x for x in json.loads(raw)}
    evidence=[]
    def add(suffix,kind,description,paths):
        info=rules[suffix]
        evidence.append(dict(id=info["mex"]["id"],text=info["text"],kind=kind,
                             description=description,count=len(paths),examples=paths))
    if kit=="insforge":
        def source(filename):
            return git("cat-file","blob",pin+":packages/shared-schemas/src/"+filename)
        metadata=source("metadata.schema.ts")
        assert "publicAuthConfigSchema" not in metadata
        assert "export const authMetadataSchema = authConfigAdminResponseSchema;" in metadata
        assert "getPublicAuthConfigResponseSchema = authConfigAdminResponseSchema.omit" in source("auth-api.schema.ts").splitlines()[391]
        add("f99b","stale target","Old declaration absent. Active public omit declaration is in a separate file.",
            ["packages/shared-schemas/src/metadata.schema.ts:5-11","packages/shared-schemas/src/auth-api.schema.ts:392"])
        ai=source("ai-api.schema.ts").splitlines()
        assert "naming-convention" in ai[26] and "input_audio:" in ai[27]
        add("c5b2","explicit exception","A schema contains a non-camelCase field with a naming-convention exception.",
            ["packages/shared-schemas/src/ai-api.schema.ts:27-28"])
        rawhits=git("grep","--no-textconv","-nIE",r"router\.(get|post|put|delete|patch)\('.*-[a-z]",pin,
                    "--","backend/src/api/routes/*")
        hits=[s.removeprefix(pin+":").split(",")[0] for s in rawhits.splitlines()]
        add("0305","scope exception","Pinned endpoints include hyphenated path segments.",hits)
    if kit=="bifrost":
        files=git("ls-tree","-r","--name-only",pin,"--","docs").splitlines()
        pages=[p for p in files if p.endswith(".mdx")]
        missing=[]
        for p in pages:
            lines=(repo/p).read_text("utf8").splitlines()
            if not lines or lines[0]!="---" or "---" not in lines[1:]:
                continue
            head="\n".join(lines[1:lines.index("---",1)])
            if re.search("^title:",head,re.M) and re.search("^description:",head,re.M) and not re.search("^icon:",head,re.M):
                missing.append(p)
        assert len(missing)==154 and len(pages)==369
        assert not any(x.startswith("docs/deployment-guides/config-json/") for x in missing)
        add("7b14","scope exception","154 of 369 tracked MDX pages have a title and description without an icon. None in the selected client's subdirectory.",missing)
    return dict(kit=kit,pin=pin,entriesSha=sha(raw),evidence=evidence)


if __name__=="__main__":
    records=[inspect("insforge","dbc0f6377284d873ac0aaa276821c3e4fc74bdff"),
             inspect("bifrost","6e3c19fc67e012877e5a2407a4127088c770c098")]
    write(HERE/"other-evidence.json",records)
    for r in records:
        print(r["kit"],[(e["id"][-4:],e["count"]) for e in r["evidence"]])
