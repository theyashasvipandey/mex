"""Check the archived local receipts against the first raw reply."""
from pathlib import Path
import json
import sqlite3

root = Path(__file__).resolve().parent.parent / "practice"
notice = "mx_deepc85e7d05c29444407e6bd44b9701ad9d"
for label, expected in [('loc52', 192), ('loc53', 184)]:
    p = root / (label+'-augmented-4987') / "4987-candidate"
    trace = json.loads((p/'trace.json').read_text(encoding='utf-8'))["trace"]
    with sqlite3.connect((p/'home/.mex/hooks.db').as_uri()+'?mode=ro', uri=True) as db:
        rows = db.execute("SELECT rowid,entry_id,tokens,action,detail,block_id FROM deliveries WHERE moment='anchor-touch' ORDER BY rowid").fetchall()
    n = [r for r in rows if r[1] == notice]
    first = next(r for r in rows if r[3] == 'given')
    batch = [r for r in rows if r[5] == first[5] and r[3] == 'given']
    tokens = sum(r[2] for r in batch)
    assert tokens == expected and tokens <= 200
    assert all(r[1] in trace[4]['text'] for r in batch)
    assert len(batch) == 4
    assert len([r for r in n if r[3]=='given']) == 1
    if label == 'loc52':
        assert n[0][3:5] == ('held-back','moment-budget') and n[0][2]==32
        assert notice not in trace[4]['text'] and notice in trace[7]['text']
    else:
        assert first[1] == notice and notice in trace[4]['text']
        assert 'Record input token usage' in trace[4]['text']
    print(label, tokens, 'tokens on first read', [(r[3],r[2]) for r in n])
