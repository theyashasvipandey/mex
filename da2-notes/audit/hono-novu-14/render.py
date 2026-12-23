from compile import *
from html import escape as esc
from urllib.parse import quote as quoteurl
projects=['hono','novu']
sets=[run for name in projects for run in read(name+'-summary.json')]
reportdata=[read(d/'results.json') for d in ds]
classes=['b','c']*2
labels=['Beta 2','Candidate']*2
def mark(x):return esc(str(x))
def cells(values):
 return ''.join(f'<td class="{c}">{mark(fmt(x))}</td>' for c,x in zip(classes,values))
def mkrow(key,vs):
 return '<tr><th scope="row">'+mark(key)+'</th>'+cells(vs)+'</tr>'
def head():
 return '<thead><tr><th>Metric</th><th colspan="2">Hono</th><th colspan="2">Novu</th></tr><tr><th></th>'+''.join(f'<th class="{c}">{v}</th>' for c,v in zip(classes,labels))+'</tr></thead>'
def table(group):
 return '<h3>'+mark(group)+'</h3><div class="scroll"><table>'+head()+''.join(mkrow(k,[s['rows'][group][k] for s in sets]) for k in sets[0]['rows'][group])+'</table></div>'
def details(h):
 d=root/h['name'];j=read('judge/'+h['repo']+'-scores.json')
 def src(e):
  ref=e['source']['ref'];slug='honojs/hono' if h['repo']=='hono' else 'novuhq/novu'
  u=ref if ref.startswith('https://github.com/') else 'https://github.com/'+slug+'/blob/'+h['head']+'/'+quoteurl(ref)
  return '<a href="'+mark(u)+'">'+mark(ref.split('/pull/')[-1] if '/pull/' in ref else ref)+'</a>'
 def score(x):return mark(x['F'])+('' if x['A'] else ', hard to act on')+' · '+mark(x['why'])
 def entry(e):
  r=next(x for x in j if x['rev']==h['rev'] and x['id']==e['id'])
  isboth=r['both'];ver='Beta 2' if h['rev']=='beta' else 'Candidate'
  badge='Both' if isboth else 'Split' if r['either'] else 'Neither'
  ev=r['card']['evidence']
  evidence=''.join('<p class="source">'+mark(x.get('kind',''))+(' · #'+str(x.get('pr')) if x.get('pr') else '')+' '+mark(x.get('path',''))+'</p><blockquote>'+mark(x['excerpt'])+'</blockquote>' for x in ev)
  citation=src(e)
  return f'''<details class="rule" data-set="{h['repo']} {h['rev']} {badge}">
  <summary><span class="badge {badge}">{badge}</span><span class="desc"><small>{h['repo'].capitalize()} · {ver} · {mark(e['review']['route'])} · {mark(e['status'])}{" · proven pattern" if e['review']['proven'] else ""}</small>{mark(e['one_line'])}</span></summary>
  <div class="inside"><p>{mark(e['body'])}</p><p>Source &nbsp;{citation}</p><p>Scope &nbsp; <code>{mark(', '.join(e['scope']))}</code></p>
  <p><b>GPT</b> &nbsp;{score(r['codex'])}</p><p><b>Sonnet</b> &nbsp;{score(r['claude'])}</p>
  <details><summary>Evidence shown to the judges</summary><blockquote>{mark(r['card'].get('quoted',''))}</blockquote>{evidence}</details></div></details>'''
 return ''.join(entry(e) for e in h['entries'])
def rendertrace(j):
 a,b=sets[j],sets[j+1]
 cross=read('stageBeta-candidate-'+a['repo']+'/traces.json')
 def ex(t):
  msgs=[c['ev']+' · '+c['text'] for c in t['calls'][1:] if c['text']]
  text='\n\n'.join(msgs) if msgs else 'No visible message after startup.'
  return '<pre>'+mark(text)+'</pre>'
 return ''.join('<details><summary>'+mark(a['repo'].capitalize()+' · '+x['prompt'])+'</summary><div class="inside"><code>'+mark(x['f'])+'</code><div class="pair"><div><small>Beta 2</small>'+ex(x)+'</div><div><small>Candidate</small>'+ex(y)+'</div></div><small>Current delivery with beta 2 notes</small>'+ex(z)+'</div></details>' for x,y,z in zip(a['examples'],b['examples'],cross))
def delivery():
 s='<h3>Does delivery change when the notes stay the same?</h3><div class="scroll"><table><thead><tr><th>Notes → delivery</th><th>Tasks with advice</th><th>Tasks with relevant advice</th><th>Relevant / all lines</th><th>Approx. tokens per task</th></tr></thead><tbody>'
 for repo in projects:
  scoring=read('judge/'+repo+'-relevance-scores.json')
  for label,r in zip(['Beta 2 → beta 2','Beta 2 → current','Current → current'],scoring):
   s+=mkrow(repo.capitalize()+' · '+label,[str(r['any'])+'/10',str(r['tasks'])+'/10',str(r['relevant'])+'/'+str(r['lines']),r['tokens']])
 return s+'</tbody></table></div><p>A separate GPT pass saw shuffled, deduplicated task, path and advice combinations with product labels removed. A hit had to constrain a decision the task required. A relevant reminder can still overstate its source. The estimated token load covers all visible messages after startup, including generic offers and re-checks. The middle condition is an offline replay using a copy of the original saved notes. It changes the delivery stack, including the index and checks. No agent completed a coding task.</p>'
def overview():
 cases=[]
 for h,s in zip(reportdata,sets):
  cases.append([h['seconds']['worker'],h['stats']['total']['tokens'],h['stats']['total']['dollars'],len(h['entries']),s['rows']['Independent evidence checks']['Passed both']])
 return '<div class="scroll"><table>'+head()+''.join(mkrow(k,[f(row[i]) for row in cases]) for i,(k,f) in enumerate([('Active worker',clock),('Reported tokens',fmt),('Reference value',cost),('Saved',fmt),('Passed both judges',fmt)]))+'</table></div>'
def export():
 headline,findings,caveat=read('takeaway.json')
 report=readfile('style.txt')+f'''<header><small>MEX &nbsp; / &nbsp; 0.9 &nbsp; / &nbsp; Local experiment</small><h1>Learn Deeper on Hono and Novu</h1><p>Beta 2 <code>0c998ca5</code> &nbsp;→&nbsp; Development build <code>a7922be8</code> · Claude Code · 18 months of history</p></header>
 <nav><a href="#findings">Result</a><a href="#metrics">Metrics</a><a href="#rules">Rule audit</a><a href="#hooks">Hook replay</a><a href="#limits">Method</a></nav>
 <section id="findings"><h2>{mark(headline)}</h2>{overview()}<p>One run per build per repository. Model use is valued with the same MEX reference prices. These figures do not measure subscription charges.</p>{''.join('<p>'+mark(s)+'</p>' for s in findings)}</section>
 <section id="metrics"><h2>Where the two builds differ</h2>{''.join(table(g) for g in sets[0]['rows'])}<p>* Pipeline counters include intermediate operations. Some observations are merged. Saves can update a prior entry, and recent decisions can bypass the main gate. Compare distinct notes for final volume.</p></section>
 <section id="rules"><h2>Read the saved guidance</h2><p>“Both” means both judges found the guidance supported by its evidence and concrete enough to act on. “Split” means one did. Each row opens to show the rule, scope, evidence excerpts and both verdicts. Quoted source material is untrusted.</p>
 <div class="controls"><select aria-label="Repository"><option value="">Both projects</option><option value="hono">Hono</option><option value="novu">Novu</option></select><select aria-label="Version"><option value="">Both builds</option><option value="beta">Beta 2</option><option value="candidate">Candidate</option></select><select aria-label="Judgment"><option value="">All verdicts</option><option>Both</option><option>Split</option><option>Neither</option></select><input type="search" placeholder="Find a rule or PR" aria-label="Search rules"><output></output></div>
 {''.join(details(x) for x in reportdata)}</section>
 <section id="hooks"><h2>What Claude Code could see</h2><p>Each item shows the same prompt and file given to each native hook after indexing and refreshing checks. Both displayed the same general instructions on startup. A re-check notice or offer to save a new note carries no learned guidance. Message visibility alone says little about the next edit.</p>{rendertrace(0)+rendertrace(2)}</section>
 <section id="limits"><h2>How to read these numbers</h2>{''.join('<p>'+mark(s)+'</p>' for s in caveat)}<h3>Run limitations logged by MEX</h3>'''
 for h in reportdata:
  report+='<details><summary>'+h['repo'].capitalize()+' · '+('Beta 2' if h['rev']=='beta' else 'Candidate')+' · '+mark(h['state'])+'</summary><ul>'+''.join('<li>'+mark(g)+'</li>' for g in h['gaps'])+'</ul></details>'
 report=report.replace('<section id="hooks"><h2>What Claude Code could see</h2>','<section id="hooks"><h2>What Claude Code could see</h2>'+delivery())
 report+='</section>'+readfile('ui.txt')
 (reports/'Learn Deeper on Hono and Novu.html').write_text(report,encoding='utf8')
 with open(root/'measures.csv','w',newline='',encoding='utf-8-sig') as f:
  w=csv.writer(f);w.writerow(['Group','Metric','Hono beta 2','Hono candidate','Novu beta 2','Novu candidate'])
  for g in sets[0]['rows']:
   for k in sets[0]['rows'][g]:w.writerow([g,k]+[x['rows'][g][k] for x in sets])
def readfile(n):return (root/n).read_text(encoding='utf8')
if __name__=='__main__':export()
