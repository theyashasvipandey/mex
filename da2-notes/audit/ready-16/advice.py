import pathlib,collections,json,hashlib
r=pathlib.Path(__file__).resolve().parent
def load(path):
 return json.loads((r/path).read_bytes())
def save(path,data):
 s=json.dumps(data,indent=2,sort_keys=True)
 p=r/path
 if p.exists():assert p.read_text(encoding='utf8')==s
 else:p.write_text(s,encoding='utf8')
def sha(path):return hashlib.sha256((r/path).read_bytes()).hexdigest()
def summarize(infile):
 metadata=load('competitor/mapping.json')
 blind=load('competitor/blind.json')
 data=load(infile)
 assert sha('competitor/blind.json')==data['pin']=='236dd48de41cd2b305c492adadd5208e52c1f876e56dc3c0582b34447f31cb1b'
 cards=data['table']
 groups={g['id']:g for g in blind}
 assert len(cards)==284
 results={};cases=[]
 for m in metadata:
  g=groups[m['id']];items={i['id']:i['text'] for i in g['items']}
  assert set(items)=={k for e in m['outputs'] for k in e['allItems']}
  hostids=[]
  for o in m['outputs']:
   label=o['arm']+' / '+o['host']
   caseset=results.setdefault(m['role'],{}).setdefault(label,collections.Counter())
   ids=o['allItems'];assert len(ids)==len(set(ids)) and (not ids)==o['empty']
   if o['arm']=='native RC7':hostids.append(set(ids))
   c=collections.Counter()
   for key in ids:
    row=cards[key];votes=[v['rating'] for v in row.values()]
    c['items']+=1;c['characters']+=len(items[key])
    for fam in ('claude','codex'):c[fam+'Direct']+=int(row[fam]['rating']=='direct')
    if 'ungraded' in votes:c['missing']+=1
    elif votes[0]==votes[1]:c[votes[0]]+=1
    else:c['split']+=1
   c['cases']=1
   c['withDirect']=int(c['direct']>0)
   c['withUnrelated']=int(c['unrelated']>0)
   c['withNoItems']=int(not ids)
   c['directAndNoUnrelated']=int(c['direct']>0 and not c['unrelated'] and not c['missing'])
   c['withDirectClaude']=int(c['claudeDirect']>0)
   c['withDirectCodex']=int(c['codexDirect']>0)
   caseset.update(c)
   cases.append([m['task'],m['role'],label,c])
  assert len(hostids)==2 and hostids[0]==hostids[1]
 print(infile)
 for role,a in results.items():
  for label,v in a.items():
   assert v['cases']==13
   if 'codex' in label:continue
   print(role,label.split()[0],*(str(v[k]) for k in 'items direct split unrelated missing withNoItems withDirect withUnrelated directAndNoUnrelated withDirectClaude withDirectCodex'.split()))
 return {'results':results,'cases':sorted(cases),'input':sha(infile),'mapping':sha('competitor/mapping.json')}
save('advice-panel/measured.json', {k:summarize('advice-panel/'+k+'.json') for k in ('answers','supplemented')})
