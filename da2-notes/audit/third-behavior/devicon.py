"""Reproduce exactly the primary-quote subset recoverable from the v4 export."""
import json
import re
import sqlite3
from pathlib import Path
import xml.etree.ElementTree as ET

from prepare import HERE,ROOT,PINS,git,blob,sha,write,safe

IDS=["c914","852c","a5b9","1e2d"]


def main():
    dev=ROOT/"dev"
    repo=dev/"repos/devicon"
    pin=PINS["devicon"][1]
    assert git("devicon","rev-parse","HEAD").strip()==pin
    assert not git("devicon","--no-optional-locks","status","--porcelain=v1").strip()
    assert not any(line.startswith("S ") for line in git("devicon","ls-files","-t").splitlines())
    paths=set(git("devicon","ls-tree","-r","--name-only",pin).splitlines())
    assert len(paths)==2124 and all((repo/p).is_file() for p in paths)
    saved=dev/"results-r5m/devicon/entries.json"
    old=ROOT/"v4/v4/results/devicon"
    archived=json.loads((old/"run.json").read_bytes())
    assert archived["head"]==pin and archived["window"]["until"]=="2026-05-23T00:00:00.000Z"
    def by_suffix(path):
        records=json.loads(path.read_bytes())
        mapping={x["mex"]["id"][-4:]:x for x in records}
        assert len(mapping)==len(records)
        return mapping
    latest=by_suffix(saved)
    original=by_suffix(old/"entries.json")
    db=dev/"homes/devicon/.mex/record.db"
    wal=Path(str(db)+"-wal")
    assert not wal.exists() or not wal.stat().st_size
    connection=sqlite3.connect(db.resolve().as_uri()+"?mode=ro&immutable=1",uri=True)
    try:
        count=connection.execute("SELECT count(*) FROM learning_observations WHERE forgotten=0").fetchone()[0]
    finally:
        connection.close()
    assert count==0
    provenance={"pin":pin,"fileCount":len(paths),"savedEntriesSha":sha(saved.read_bytes()),
                "originalEntriesSha":sha((old/"entries.json").read_bytes()),"observations":count,
                "fullProofRecovered":False,
                "limit":"Primary source.quote only, identical in both exports. No full proof.quotes array or raw review cache was available. The route is reconstructed. Full entry IDs replace draft IDs.",
                "rules":[]}
    rules=[]
    for suffix in IDS:
        entry=latest[suffix]
        assert entry==original[suffix]
        m=entry["mex"]
        quote=safe(m["source"]["quote"])
        assert m["source"]["type"]=="review" and m["kind"]=="rule" and m["one_line"]==entry["text"]
        # Do not upgrade summaries, hashes or PR counts to supporting quotes.
        rules.append(dict(id=m["id"],text=m["one_line"],kind=m["kind"],route="code-rule",
                          scope=m["scope"],source="review",support=[quote]))
        cites=[dict(url=c["target"]["url"],hash=c["saw"]["hash"]) for c in m["checks"] if c["kind"]=="source"]
        provenance["rules"].append(dict(id=m["id"],ref=m["source"]["ref"],label=m["source"]["label"],
                                        quoteSha=sha(quote),storedChecks=cites))
    write(HERE/"devicon-gate.json",rules)
    write(HERE/"devicon-provenance.json",provenance)
    guide=blob("devicon","CONTRIBUTING.md").splitlines()
    assert "minimum is 1" in guide[139] and "aliases are no longer mandatory" in guide[150]
    assert "original version can be used" in guide[148] and "font versions ONLY" in guide[208]
    rows=json.loads(blob("devicon","devicon.json"))
    checks={}
    def record(suffix,description,examples,anchor):
        checks[suffix]=dict(description=description,anchors=anchor,count=len(examples),examples=examples,
                            rule=latest[suffix]["text"])
    def simple(row,version):
        name=row["name"]
        filename=f"icons/{name}/{name}-{version}.svg"
        if filename not in paths:
            return False
        svg=(repo/filename).read_text(encoding="utf8")
        if "<!ENTITY" in svg:
            return False
        root=ET.fromstring(svg)
        return (len(list(root.iter()))==2 and root[0].tag.endswith("}path") and
                not re.search("style=|url\\(|stroke=",svg) and
                len(set(re.findall('fill="([^"]+)"',svg)))<=1)
    def published(row,v):
        return v in row["versions"]["font"] and v in row["versions"]["svg"] and not any(a["alias"]==v for a in row["aliases"])
    simple_original=[row for row in rows if published(row,"original") and simple(row,"original")]
    record("c914","Simple, physically backed original fonts",[row["name"] for row in simple_original],
           ["CONTRIBUTING.md:149","CONTRIBUTING.md:302",".github/scripts/build_assets/filehandler.py:92-103"])
    record("852c","Simple original fonts without a plain alias",
           [row["name"] for row in simple_original if not any(a["alias"]=="plain" for a in row["aliases"])],
           ["CONTRIBUTING.md:151","CONTRIBUTING.md:313"])
    def no_variant(row,name):
        return name not in row["versions"]["svg"] and name not in row["versions"]["font"] and not any(a["alias"]==name for a in row["aliases"])
    record("c706","Simple original fonts with neither a plain variant nor an alias",
           [row["name"] for row in simple_original if no_variant(row,"plain")],
           ["CONTRIBUTING.md:140","CONTRIBUTING.md:149","CONTRIBUTING.md:151"])
    record("1e2d","Simple original-wordmark fonts with no plain-wordmark variant or alias",
           [row["name"] for row in rows if published(row,"original-wordmark") and
            simple(row,"original-wordmark") and no_variant(row,"plain-wordmark")],
           ["CONTRIBUTING.md:140","CONTRIBUTING.md:149","CONTRIBUTING.md:151"])
    record("9e8b","Valid simple plain fonts with neither a physical original asset nor an original alias",
           [row["name"] for row in rows if published(row,"plain") and simple(row,"plain") and no_variant(row,"original")
            and f"icons/{row['name']}/{row['name']}-original.svg" not in paths],
           ["CONTRIBUTING.md:140"])
    write(HERE/"devicon-counterexamples.json",checks)
    print("Gate rules",len(rules),"verified against two exports. Complete support unavailable.")
    print("Witnesses",{k:v["count"] for k,v in checks.items()})


if __name__=="__main__":
    main()
