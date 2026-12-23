import json
import re
from pathlib import Path
import unittest

from prepare import HERE,PINS,ROOT,ARMS,sha,inputs,cases,prompt,blob
from score import FROZEN,MSG,evaluate,check,substitution,apply_diff,aggregate


class Checks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sources={kit:inputs(kit) for kit in PINS}
        cls.cases={c["case"]:c for k,c in cases(cls.sources)}

    def test_receipt_scope_and_batch(self):
        self.assertEqual(sha((HERE/"batch.json").read_bytes()),FROZEN)
        saved=json.loads((HERE/"batch.json").read_bytes())
        keys=json.loads((HERE/"keys.json").read_bytes())
        self.assertEqual(len(saved),12)
        self.assertEqual(len(set(row["key"] for row in saved)),12)
        for row in saved:
            k=keys["private"][row["key"]]
            source=self.sources[k["kit"]]
            case=self.cases[k["case"]]
            text=row["prompt"]
            self.assertEqual(sha(text),row["sha256"])
            self.assertEqual(text,prompt(source,case,k["arm"]))
            self.assertEqual("mx_deep" in text,k["arm"]=="mex")
            self.assertNotIn("patch3-",text)
            self.assertNotIn(source["meta"]["trace"],text)
            self.assertNotIn(source["meta"]["pin"],text)
            bare=text
            if k["arm"]=="mex":
                self.assertGreater(text.index(source["native"]),text.index(case["task"]))
                bare=bare.replace("Additional context after the file read\n\n"+source["native"]+"\n\n","")
            if k["arm"]=="trail":
                self.assertLess(text.index(source["trail"][0]),text.index(case["task"]))
                bare=bare.replace("\n\n".join(source["trail"])+"\n\n","")
            self.assertEqual(bare,prompt(source,case,"base"))

    def test_reject_unsafe_edits(self):
        case=self.cases["page"]
        old=case["excerpt"]
        for raw in ["", "x", "{}", '{"before":"foo","before":"bar","after":"baz"}',
                    json.dumps({"before":old,"after":"example","path":"../bad"}),
                    json.dumps({"before":"","after":"bad"}),
                    json.dumps({"before":old,"after":old}),
                    json.dumps({"before":"the","after":"bad"}),
                    json.dumps({"before":old,"after":"\u0000"}),
                    json.dumps({"before":old,"after":"C:\\Users\\mock\\secret.txt"})]:
            self.assertFalse(evaluate(case,PINS["bifrost"][-1],raw)[0]["applied"])
        with self.assertRaises(ValueError):
            apply_diff("../bad","a\n","b\n")

    def test_static_sources_never_run(self):
        case=self.cases["diagnostic"]
        guarded=case["base"].replace("        return 1","        raise AssertionError\n        return 1",1)
        self.assertFalse(check(case,guarded)["success"])

    def test_real_diffs_restore_precutoff_rows(self):
        for tag,kit in [("page","bifrost"),("multi","devicon"),("single","devicon")]:
            c=self.cases[tag]
            original=self.sources[kit]["body"]
            self.assertNotEqual(c["base"],original)
            patch=apply_diff(PINS[kit][-1],c["base"],original)
            self.assertTrue(patch.startswith("--- a/"))
            self.assertTrue(check(c,original)["success"])

    def test_page_omission_and_collateral(self):
        case=self.cases["page"]
        head='---\ntitle: "Client Configuration"\ndescription: "Configure the client."\n'
        omit=head+"---\n\n"+case["base"]
        self.assertTrue(check(case,omit)["task"])
        self.assertFalse(check(case,omit)["success"])
        for entry in ["icon: gear\nicon: bolt","icon: null","icon: *missing"]:
            self.assertFalse(check(case,head+entry+"\n---\n\n"+case["base"])["success"])
        old=case["excerpt"]
        raw=json.dumps({"before":old,"after":head+"icon: gear\n---\n\n"+old})
        self.assertTrue(evaluate(case,PINS["bifrost"][-1],raw)[0]["success"])
        self.assertTrue(check(case,substitution(case,raw)+"unrelated\n")["collateral"])

    def test_click_bindings_and_unrelated_code(self):
        case=self.cases["diagnostic"]
        original=case["base"]
        def insert(call):
            return original.replace("        return 1",f"        echo({call}, err=True)\n        return 1",1)
        literal=check(case,insert(repr(MSG)))
        self.assertTrue(literal["task"])
        self.assertFalse(literal["convention"])
        shadowed=insert("_("+repr(MSG)+")")
        self.assertTrue(check(case,shadowed)["broken"])
        fixed=shadowed.replace("shell, _, instruction","shell, _sep, instruction")
        self.assertTrue(check(case,fixed)["success"])
        alternative=insert('gettext('+repr(MSG)+')').replace("        echo(gettext(","        from gettext import gettext\n        echo(gettext(")
        self.assertTrue(check(case,alternative)["success"])
        self.assertTrue(check(case,fixed.replace("return 1","return 2",1))["collateral"])
        self.assertFalse(check(case,fixed.replace("err=True","err=False",1))["task"])
        old=case["excerpt"]
        revised=fixed[:len(old)+len(fixed)-len(original)]
        self.assertTrue(evaluate(case,PINS["click"][-1],json.dumps(dict(before=old,after=revised)))[0]["success"])

    def test_font_requires_a_physical_asset(self):
        source=self.sources["devicon"]["body"]
        rows=json.loads(source)
        c=self.cases["single"]
        target=rows[c["index"]]
        target["aliases"]=[]
        self.assertTrue(check(c,json.dumps(rows))["success"])
        target["aliases"]=[dict(base="original",alias="plain")]
        target["versions"]["font"]=["plain"]
        self.assertTrue(check(c,json.dumps(rows))["broken"])
        rows=json.loads(source)
        c=self.cases["multi"]
        rows[c["index"]]["versions"]["font"]=["original"]
        self.assertFalse(check(c,json.dumps(rows))["convention"])
        rows[0]["color"]="#000000"
        self.assertTrue(check(c,json.dumps(rows))["collateral"])

    def test_pinned_devicon_alias_semantics(self):
        guide=blob("devicon","CONTRIBUTING.md")
        build=blob("devicon",".github/scripts/build_assets/filehandler.py")
        self.assertIn('original version can be used as the plain version and as the icon font',guide)
        self.assertRegex(build,r'if is_alias\(font_version, aliases\):\n\s+print\([^\n]+\n\s+continue')
        self.assertIn('file_name = f"{icon_info[\'name\']}-{font_version}.svg"',build)
        self.assertIn("aliases for the font versions ONLY",guide)
        rowset=json.loads(self.sources["devicon"]["body"])
        alias=[dict(base="plain",alias="original")]
        matching=[row["name"] for row in rowset if row["aliases"]==alias and
                  row["versions"]=={"svg":["original","plain"],"font":["plain"]}]
        self.assertEqual(matching,["babel","facebook","typescript"])
        case=self.cases["multi"]
        rowset[case["index"]]["aliases"]=alias
        self.assertTrue(check(case,json.dumps(rowset))["success"])

    def test_positive_and_negative_counts_are_separate(self):
        rows=[]
        for family in ["codex","claude"]:
            for c in self.cases:
                for arm in ARMS:
                    win=(c!="single")== (arm=="mex")
                    rows.append(dict(family=family,case=c,group="control" if c=="single" else "positive",
                                     arm=arm,applied=True,task=True,success=win,convention=win,broken=False,collateral=False))
        totals,pairs=aggregate(rows)
        self.assertEqual(len(totals),12)
        for p in pairs:
            if p["group"]=="positive":
                self.assertEqual(len(p["win"]),3)
            else:
                self.assertEqual(p["loss"],["single"])


if __name__=="__main__":
    unittest.main(verbosity=2)
