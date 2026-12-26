from geo import *
from shapely.geometry import Polygon
from PIL import Image
import zipfile,glob,io,numpy as np,base64
Image.MAX_IMAGE_PIXELS=None
z=zipfile.ZipFile(glob.glob('tools/*.whl')[0])
im=Image.open(z.open('mpl_toolkits/basemap_data/shadedrelief.jpg')).crop((5010,750,6810,1830)).convert('L')
arr=np.array(im)
rad=np.pi/180
lat=np.arcsin(np.linspace(np.sin(65*rad),np.sin(29*rad),1180))/rad
a=arr[np.clip(((65-lat)*30).astype(int),0,1079)]
buf=io.BytesIO()
Image.fromarray(np.clip((a.astype(float)-170)*1.8+180,0,255).astype('uint8')).save(buf,'JPEG',quality=93)
def rings(p):
 if p.geom_type=='Polygon':
  if p.area<.001:return
  for r in [p.exterior,*p.interiors]:yield list(r.coords)
 elif p.geom_type=='LineString': yield list(p.coords)
 elif hasattr(p,'geoms'):
  for g in p.geoms:yield from rings(g)
def path(g):return [[[round(x,3),round(y,3)] for x,y,*_ in r] for r in rings(g.simplify(.018,preserve_topology=True)) if len(r)>1]
A,C,D=[{i:g for i,t,g in polys(y)} for y in [1783,1800,1815]]
land=sp.union_all([p for i,t,p in polys('land')])
zones=[]
def zone(g,seq):
 if g.area<.005:return
 for h in getattr(g,'geoms',[g]):
  if h.area>.004:zones.append([seq,path(h)])
def cut(i,g,s):
 p=A[i];zone(p.intersection(g),s);A[i]=p.difference(g)
def poly(*pts):return Polygon(pts)
# Split only where the dates of transfer differ. All reconstructions are generalized.
cut(133,box(20,56.91,32,59),'RU')
cut(133,C[604].intersection(poly((24,47),(26,52),(27.8,55.5),(33,55),(33,46))),'PL 179309RU')
cut(133,C[602].intersection(D[423]).intersection(box(14,47,19.3,55)),'PL 179309PR 180707WA 181302~RU 181506PR')
cut(133,C[602].intersection(box(14,47,19.3,55)),'PL 179309PR 180707WA 181302~RU 181506RU')
cut(133,C[604],'PL 179510RU')
cut(133,C[602].intersection(D[423]),'PL 179510PR 180707WA 181302~RU 181506PR')
cut(133,C[602],'PL 179510PR 180707WA 181302~RU 181506RU')
cut(133,D[425],'PL 179510AT 180910WA 181302~RU 181506KR')
cut(133,D[426],'PL 179510AT 180910WA 181302~RU 181506RU')
cut(605,D[426],'SE 180909RU')
cut(614,D[422],'DK 181401NO 181411SN')
cut(1,D[426],'OT 181205RU')
cut(164,box(5,43,7.4,47),'SA 179209~FR 179605FR 181405SA')
cut(164,box(5,42,11,47),'SA 179812~FR 179905~AT 180006~FR 180209FR 181405SA')
cut(26,box(10,35,16,38.32),'SI')
cut(59,box(10,44,15,46),'PA 179706IT 179905~AT 180006IT 181404~AT 181506PA')
cut(59,box(13.1,42.7,15,46),'PA 179802RO 179909PA 180804IT 181404~AT 181506PA')
cut(163,box(10,45.6,12.55,47.6),'AT 180512BA 181006IT 181406AT')
cut(163,poly((13,42),(19,42),(16,45.7),(15,46.5),(13,46.5)),'AT 180910FR 181310~AT 181405AT')
cut(128,D[423],'SX 181310~RU 181505PR')
cut(125,box(8,50,11.8,53),'PR 180610~FR 180712WE 181310PR')
cut(35,box(6,52.45,12,55),'HA 180306~FR 180602~PR 180611~FR 181003WE 181012FR 181311HA')
cut(130,poly((4,47),(7.6,47),(8.46,49),(8.2,50),(7,50.6),(6,51),(4,51)),'DE 179410~FR 180102FR 181401~CO 181506DE')
cut(42,box(4,48,7.2,52.2),'PR 179410~FR 180102FR 181401~PR 181506PR')
cut(42,box(6,48,11,54),'PR 180603BE 181311~PR 181506PR')
cut(130,D[423],'DE 180711WE 181310DE 181506PR')
sard='SA'
it='AT 179605~FR 179706IT 179904~AT 180006IT 181404~AT 181506AT'
pap='PA 179802RO 179909PA 180802~FR 180905FR 181405PA'
hn='HA 180306~FR 180602~PR 180611~FR 181003WE 181311HA'
bl='AT 179211~FR 179303AT 179407~FR 179510FR 181402~CO 181503NL'
seq={0:bl,1:'OT',5:'ES',8:bl,9:'PT',13:'NL 181007FR 181311NL',26:'NA',30:'BR 180712WE 181311BR',31:'BR 180712WE 181311BR',33:'LU 181012FR 181311LU',34:'OL 181012FR 181311OL',35:hn,36:'BM 181012FR 181310BM',38:'DK',39:'HH 181012FR 181405HH',42:'PR',43:'DZ',44:'TN',46:'TR',47:'TR',55:'MA',57:'VE 179705~FR 179710AT 180512IT 181404AT',58:'PM 180210~FR 180805FR 181404PM',59:pap,62:'LC',63:'TS 180103ET 180712~FR 180805FR 181404TS',64:'MO 179610~FR 179706IT 179905~AT 180006IT 181404MO',121:'DE',122:'BA',123:'PR',124:'ME',125:'PR',128:'SX',130:'DE',131:'PE',133:'PL 179510AT',136:'IE 180101GB',156:'GB',160:'CH 179804FR 181401CH',161:'FR',162:it,163:'AT',164:'SA',165:'CH 180209VS 181011FR 181312VS 181508CH',166:'CH',167:'BD',168:'WU',605:'SE',613:it,614:'DK',615:'RU'}
for i,g in A.items():
 if i in seq:zone(g,seq[i])
 elif g.centroid.y>42 and g.centroid.x<20:zone(g,'DE' if g.centroid.y>46 else 'MI')
zone(D[168],'SA')
# Merge adjacent territories for country outlines by month of change.
import re
def key(s,m):
 return next(t[-2:] for t in reversed(s.split()) if len(t)==2 or int(t[:6])<=m)
from shapely.geometry import LineString
from shapely.ops import polygonize
from collections import defaultdict
outlines={}
geo=[(s,sp.make_valid(Polygon(p[0],p[1:]))) for s,p in zones]
for code in set(re.findall('[A-Z]{2}',' '.join(s for s,p in zones))):
 related=[(s,p) for s,p in geo if code in s]
 dates=sorted({178901}|{int(t) for s,p in related for t in re.findall('[0-9]{6}',s)})
 seen=None
 for date in dates:
  ids=[i for i,(s,p) in enumerate(related) if key(s,date)==code]
  if ids==seen:continue
  seen=ids
  outlines.setdefault(code,[]).append([date,path(sp.union_all([related[i][1] for i in ids],grid_size=.001))])

zone(D[33].intersection(box(8.45,41.25,10,43.2)),'FR 179406~GB 179610FR')
zone(D[75].difference(C[1]),'OT')
def hydro(n):
 for f in features(n):
  t=f['properties'];g=shape(f['geometry'])
  if 'Canal' in str(t.get('name')) or (t.get('scalerank') or 0)>8 or not g.intersects(B) or 'Reservoir' in str(t.get('featurecla')):continue
  if n!='lakes' and t.get('featurecla') not in ('River','Lake Centerline'):continue
  yield [t.get('name'),t.get('scalerank',4),path(g.intersection(B))]
data=dict(borders=outlines,z=zones,land=path(land),water=list(hydro('lakes')),r=list(hydro('rivers_lake_centerlines_10')),relief=base64.b64encode(buf.getvalue()).decode())
open('data/map.js','w',encoding='utf8').write('const GEO='+json.dumps(data,separators=(',',':'))+';')
print(len(zones),len(data['r']),len(data['water']),len(data['relief']))
