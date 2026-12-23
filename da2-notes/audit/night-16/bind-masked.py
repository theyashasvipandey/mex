import pathlib,json,hashlib
P=pathlib.Path
def read(f):return P(f).read_text(encoding='utf8')
def digest(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
def write(f,text):
 with P(f).open('x',encoding='utf8',newline='\n')as w:w.write(text)
def gen(file,*replacements):
 t=read(file)
 for a,b in replacements:
  assert t.count(a)==1,(file,a)
  t=t.replace(a,b)
 return t
assert digest('expansion-masked/results.json')=='7b9c67524080c5797b0644f24da3376b7835e5d3ddb30f96968faea37e665b5e'
assert digest('expansion-beta/results.json')=='aa2e1ec3f3aa03a2f553ac2bacb98ba74932e24405263c37e785de997d52f82f'
write('masked-client.mjs',gen('client-wide.mjs',("const rows=load(mode+'/results.json')","assert(host==='claude'&&mode==='expansion-beta'&&['h09','h10'].includes(id))\n const rows=load('expansion-masked/results.json')"),("digest('client-wide.mjs')","digest('masked-client.mjs')")))
write('balanced.mjs',gen('wide.mjs',
 ("const dest='sessions/wide-'+host+'.json'","""const dest='sessions/balanced-'+host+'.json'
const masked=(id,arm)=>host==='claude'&&arm==='expansion-beta'&&['h09','h10'].includes(id)
const orig=load('sessions/wide-'+host+'.json')
const correction=load('wave2/correction.json')
for(const [f,h] of Object.entries(correction))assert.equal(digest(f),h)"""),
 ("load(arm+'/results.json')","load((masked(id,arm)?'expansion-masked':arm)+'/results.json')"),
 ("const tag='wide-'+host","const tag=(masked(id,arm)?'clean-':'wide-')+host"),
 ("rows.push({host,id,arm,tag,signature,prompt,match})","""const old=orig.rows[rows.length]
  assert.equal(old.id,id);assert.equal(old.arm,arm);assert.equal(old.match,match)
  if(masked(id,arm)){
    assert(!match);assert.notEqual(old.signature,signature)
    assert.equal(prompt,id==='h09'?'7182634ba32624a57cbe83e4e85d4d9806532644ab0e2841decd6eaf3189df93':'0f64b8c0c17fc5afe7d30db8a5cf1a14ca40d4f8d78becbda44c14d682a2dc67')
    assert(!fs.existsSync(path.join('sessions',old.tag,'receipt.json')))
  }else assert.deepEqual(old,{host,id,arm,tag,signature,prompt,match})
  rows.push({host,id,arm,tag,signature,prompt,match})"""),
 ("script:digest('wide.mjs'),arms","script:digest('balanced.mjs'),correction,arms"),
 ("['client-wide.mjs',host","[masked(id,arm)?'masked-client.mjs':'client-wide.mjs',host")))
write('check-wide.py',gen('grade-wide.py',
 ("plan=load(f'sessions/{arm}-{host}.json')","plan=load(f'sessions/balanced-{host}.json')\n  for f,h in plan['correction'].items():assert digest(f)==h"),
 ("digest('wide.mjs')","digest('balanced.mjs')"),
 ("assert c['script']==plan['runner']","assert c['script']==(digest('masked-client.mjs') if tag.startswith('clean-') else plan['runner'])"),
 ("digest('grade-wide.py')","digest('check-wide.py')")))
write('combined.py',gen('matched.py',("digest('client-wide.mjs' if cohort=='additional'else'client.mjs')","digest('masked-client.mjs' if key.startswith('clean-')else 'client-wide.mjs' if cohort=='additional'else'client.mjs')")))
write('wave2/correction.json',json.dumps({f:digest(f) for f in ['expansion-masked/results.json','expansion-beta/results.json','masked-client.mjs','balanced.mjs','sessions/wide-claude.json','sessions/wide-codex.json','check-wide.py','combined.py']},indent=2))
print(digest('wave2/correction.json'))
