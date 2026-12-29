"""Measure horizontal at-grade lane blockage, in plan units. No scale claims."""
import json,sys,math
from pathlib import Path
import numpy as np
base=Path(__file__).parent
def load(path):return json.loads(Path(path).read_text('utf-8-sig'))
f=sys.argv[1] if len(sys.argv)>1 else 'native/data/info.json'
r=load(f)
walls=r['walls']
if len(sys.argv)>2:r['roads']=load(sys.argv[2])
def is_walkable_grade(v):
 # The 2.0.3 pack discarded the grade tag. Verify the original library
 # slope analytically, instead of treating all low obstacles as walkable.
 if v.get('grade'):return True
 z=v['z']
 h=.087+1.415*math.sin(math.pi*max(0,min(1,(z-1170)/134)))**.845
 return 1171<=z<=1300 and v['a']>1083 and v['b']<1238 and v['r']-v['l']==2 and v['lo']==0 and abs(h-v['h'])<.00001
def examine(line,i):
 w=line['w'];p=np.array(line['ps']).reshape(-1,2)
 all_samples=[]
 for a,b in zip(p,p[1:]):
    length=np.linalg.norm(b-a)
    all_samples.extend(a+(b-a)*u/length for u in np.arange(0,length,1.))
 pos=np.array(all_samples)
 bad=np.zeros(len(pos),dtype=bool);shell=np.zeros(len(pos),dtype=bool)
 hits=set()
 mx,mz=pos.min(0);Mx,Mz=pos.max(0)
 for k,v in enumerate(walls):
    if v['lo']>2.25 or v['h']<.25 or v['b']<mx-w or v['a']>Mx+w or v['r']<mz-w or v['l']>Mz+w:continue
    if is_walkable_grade(v):continue
    dx=np.maximum(np.maximum(v['a']-pos[:,0],pos[:,0]-v['b']),0.)
    dz=np.maximum(np.maximum(v['l']-pos[:,1],pos[:,1]-v['r']),0.)
    dist=dx**2+dz**2
    h=dist<.46**2
    if h.any():hits.add(k)
    bad|=h
    if v['h']>3 and (v['r']-v['l'])*(v['b']-v['a'])>4:
      shell|=dist<(w*.5-.15)**2
 def fmt(mask):return [(int(a),int(b)) for a,b in pos[np.where(mask & np.r_[True,~mask[:-1]])]]
 return {'id':i,'samples':len(pos),'blocked':int(bad.sum()),'edge':int(shell.sum()),'begins':fmt(bad),'edges':fmt(shell),'walls':{str(k):walls[k] for k in hits}}
def main():
 out=[examine(a,i) for i,a in enumerate(r['roads'])]
 print('centre hit lines, occupied units, edge hit lines, occupied units',sum(bool(a['blocked']) for a in out),sum(a['blocked'] for a in out),sum(bool(a['edge']) for a in out),sum(a['edge'] for a in out))
 for a in out:
    if a['blocked'] or a['edge']:print(a['id'],a['blocked'],a['edge'],a['begins'][:4],a['edges'][:3])
 file=base/('before' if 'before' in f else 'after')/'road_intersections.json'
 file.write_text(json.dumps(out,indent=2))
if __name__=='__main__':main()
