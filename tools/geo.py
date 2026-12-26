import sys,json
sys.path.insert(0,'tools/lib')
from shapely.geometry import shape,box,mapping
import shapely as sp
B=box(-13,29,47,65)
def features(n):return json.load(open('data/map'+str(n)+'.json',encoding='utf8'))['features']
def polys(n):
 for i,f in enumerate(features(n)):
  p=shape(f['geometry'])
  if not p.intersects(B):continue
  p=sp.make_valid(p).intersection(B)
  if p.area>.005:yield i,f['properties'],p
if __name__=='__main__':
 for n in [1783,1800,1815]:
  print(features(n)[0]['properties'])
  print(','.join(str(i)+str(t.get('NAME',t.get('Name'))) for i,t,p in polys(n)))
