"""Post-hoc static source check. No imports or evaluation of generated patches."""
import ast
import json
from pathlib import Path
from itertools import product

root = Path(__file__).resolve().parent
load = lambda f: json.loads((root/f).read_bytes())
data = load('../decision1/otel/genai.json')
src = data['files'][data['first']]
def tree(s):
    return ast.dump(ast.parse(s), include_attributes=False)
prefix, sep, rest = src.partition('    def _get_attributes(')
assert sep
attrs = sep + rest[:rest.index('        if self.output_tokens is None')]
tail = rest[rest.index('        optional_attrs = ('):]
tail, end = tail.split('        if self.output_tokens is not None:\n            counts[GenAI.GenAiTokenTypeValues.OUTPUT.value]',1)
end = end[end.index('        return counts'):]
templates = [
    ('both', '''        if self.output_tokens is None and self.thinking_tokens is None:
            return None
        return (self.output_tokens or 0) + (self.thinking_tokens or 0)
'''),
    ('split', '''        if self.output_tokens is None:
            return self.thinking_tokens
        if self.thinking_tokens is None:
            return self.output_tokens
        return self.output_tokens + self.thinking_tokens
''')]
expected = {}
for name, (kind, body), inline in product(['_get_output_tokens','_get_output_token_count','_get_total_output_tokens'],templates,[True,False]):
    call = 'self.'+name+'()'
    assign = '        output_tokens = '+call+'\n'
    helper = '    def '+name+'(self) -> int | None:\n'+body
    sites = attrs+(tail.replace('GEN_AI_USAGE_OUTPUT_TOKENS, output_tokens','GEN_AI_USAGE_OUTPUT_TOKENS, '+call) if inline else assign+tail)
    metrics = '''        if output_tokens is not None:
            counts[GenAI.GenAiTokenTypeValues.OUTPUT.value] = output_tokens
'''
    expected[tree(prefix+helper+sites+assign+metrics+end)] = (kind, inline)
# Verify the two hand-written reference formulas over missing, zero and positive counts.
for a,b in product([None,0,1,17], repeat=2):
    want = None if (a,b)==(None,None) else sum(x for x in [a,b] if x is not None)
    assert (None if a is None and b is None else (a or 0)+(b or 0)) == want
    assert (b if a is None else a if b is None else a+b) == want
results=[]
for r in sorted(load('route-scores.json'),key=lambda r:r['tag']):
    if r['id']!='maint':continue
    d=load(r['tag'])
    for f in r['changed']:
        assert f==data['first'] or '/tests/' in f
        ast.parse(d['files'][f])
    t=ast.parse(d['files'][data['first']])
    for node in ast.walk(t):
        if isinstance(node,ast.FunctionDef) and node.name in ('_get_output_tokens','_get_output_token_count','_get_total_output_tokens') and ast.get_docstring(node) is not None:
            node.body=node.body[1:]
    hit=expected.get(ast.dump(t, include_attributes=False))
    results.append(bool(hit))
    print(r['tag'],hit,len(r['changed']))
print('matches',sum(results),'of',len(results))
assert len(results)==12 and all(results)
