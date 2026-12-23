import itertools
import unittest
from follow import IDS,compare,destination,filtered,original,parse_ids,plan
from prepare import inputs,icon_tasks,prompt,sha


class Follow(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.source=inputs("devicon")
        cls.samples=icon_tasks(cls.source)

    def test_strict_ids_and_paths(self):
        self.assertEqual(parse_ids("none"),[])
        self.assertEqual(parse_ids("a5b9, c914"),[IDS[0],IDS[2]])
        self.assertEqual(parse_ids(IDS[1]),[IDS[1]])
        for x in ["a5b9,a5b9","a5b9,"+IDS[2],"all","","none,c914","a5b9,","9999"]:
            with self.assertRaises(ValueError):
                parse_ids(x)
        for name in ["../outside","old/data","g38.",".","G38"]:
            with self.assertRaises(ValueError):
                destination(name)

    def test_all_subsets_remove_only_their_lines(self):
        for sample in self.samples:
            s=self.source
            original_text=prompt(s,sample,"mex")
            base=prompt(s,sample,"base")
            for keep in itertools.product([False,True],repeat=4):
                kept=[a for a,b in zip(IDS,keep) if b]
                actual=filtered(original_text,base,s["native"],kept)
                expected=original_text
                for line,uid,present in zip(s["native"].splitlines()[1:],IDS,keep):
                    if not present:
                        expected=expected.replace(line+"\n","")
                    self.assertEqual(uid in actual,present)
                self.assertEqual(actual,expected if kept else base)
                self.assertEqual(actual==original_text,all(keep))

    def test_separate_disagreement_and_reuse(self):
        args=("tests",{"claude":"a5b9,c914","codex":"a5b9,852c"},self.source,self.samples)
        frozen,batches=plan(*args)
        self.assertEqual(frozen["common"],[IDS[2]])
        self.assertEqual(frozen["disagreements"],IDS[:2])
        self.assertEqual(len(batches["batch"]),2)
        self.assertEqual(len(batches["reviewer-batch"]),4)
        self.assertEqual(frozen,plan(*args)[0])
        self.assertEqual(set(frozen["arms"]),{"intersection","claude","codex"})
        for row in batches["batch"]+batches["reviewer-batch"]:
            self.assertNotIn(row["key"],row["prompt"])
            self.assertEqual(sha(row["prompt"]),row["sha256"])
            self.assertNotIn("intersection",row["prompt"])

    def test_duplicates_are_not_new_measurements(self):
        frozen,batches=plan("tests",{"claude":"none","codex":IDS},self.source,self.samples)
        self.assertFalse(any(batches.values()))
        for tag in ["single","multi"]:
            self.assertEqual(frozen["arms"]["intersection"][tag]["reusedOriginal"],"base")
            self.assertEqual(frozen["arms"]["codex"][tag]["reusedOriginal"],"mex")
        partial,batches=plan("tests",{"claude":"c914","codex":"c914,852c"},self.source,self.samples)
        self.assertEqual(len(batches["batch"]),2)
        self.assertEqual(len(batches["reviewer-batch"]),2)
        self.assertEqual(partial["arms"]["intersection"],partial["arms"]["claude"])

    def test_g38_current_treatment(self):
        frozen,batches=plan("g38",{"claude":"a5b9","codex":"a5b9"},self.source,self.samples)
        self.assertEqual(frozen["common"],[IDS[2]])
        self.assertFalse(frozen["disagreements"])
        self.assertEqual(len(batches["batch"]),2)
        self.assertFalse(batches["reviewer-batch"])
        for row in batches["batch"]:
            self.assertEqual(row["prompt"].count("mx_deep"),1)
            self.assertIn(IDS[2],row["prompt"])
            self.assertNotIn("g38",row["prompt"])

    def test_comparators(self):
        refs={"base":{"success":True},"mex":{"success":False},"trail":{"success":True}}
        self.assertEqual(compare({"success":True},refs),dict(base="both-pass",mex="gain",trail="both-pass"))
        self.assertEqual(compare({"success":False},refs),dict(base="loss",mex="both-fail",trail="loss"))


if __name__=="__main__":
    unittest.main(verbosity=2)
