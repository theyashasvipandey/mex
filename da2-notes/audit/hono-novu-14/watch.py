from pathlib import Path
import sqlite3, json, datetime, time
root=Path(__file__).resolve().parent
def dbopen(d):
    db=sqlite3.connect((d/'home/.mex/record.db').as_uri()+'?mode=ro',uri=True,timeout=8)
    db.row_factory=sqlite3.Row
    return db
def status():
 for d in sorted(root.glob('*-claude-code')):
    db=dbopen(d)
    key=db.execute("select value from settings where key='learning.review-read.state'").fetchone()
    st=json.loads(key[0]) if key else {}
    n=db.execute("select count(*) from settings where key glob 'learning.review-read.change.*'").fetchone()[0]
    j=db.execute("select * from jobs where kind='learn-deeper' limit 1").fetchone()
    if not j:
        print(d.name,'read',n,'complete',st.get('done'),st.get('window',{}).get('until'),(d/('measure.log' if (d/'measure.log').exists() else 'preview.log')).read_text(encoding='utf-8-sig').splitlines()[-1][:92])
    else:
        calls=db.execute('select count(*),sum(input+cache_write+cache_read+output) from model_calls').fetchone()
        rec=db.execute('select count(*) from learning_observations').fetchone()[0]
        print(d.name,j['state'],j['reason'] or '',(j['progress'] or '')[:125],j['tokens_used'],'/',j['tokens_estimate'],'calls',calls[0],calls[1],'obs',rec,'rules',len(list((d/'home/.mex/projects').rglob('mx_*.md'))),'failures',str(j['failures'])[:55])
    db.close()
 print(datetime.datetime.now().strftime('%H:%M:%S'))
if __name__=='__main__':status()
