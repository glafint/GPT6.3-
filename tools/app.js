'use strict';
const $=id=>document.getElementById(id),cv=$('cv'),g=cv.getContext('2d'),rad=Math.PI/180,k=Math.cos(48*rad),Y=y=>(Math.sin(65*rad)-Math.sin(y*rad))/(rad*k*k),proj=([x,y])=>[x+13,Y(y)],un=([x,y])=>[x-13,Math.asin(Math.sin(65*rad)-y*rad*k*k)/rad],idx=m=>(Math.floor(m/100)-1789)*12+m%100-1,month=t=>(1789+Math.floor(t/12))*100+t%12+1,fmt=m=>String(m).slice(0,4)+'年'+String(m).slice(4)+'月',inputM=m=>String(m).slice(0,4)+'-'+String(m).slice(4),num=x=>Math.round(x).toLocaleString('zh-CN'),tit=(id,m=M)=>nations[id]?since(nations[id].name,m):'待考地区',head=(id,m=M)=>nations[id]?since(nations[id].head,m):'资料待补';
let M=181209,mode=0,W,H,dpr,z,ox,oy,chosen=null,picked='',now,hover=null,compare=false,base=178901,measure=false,pts=[],clock=null,recording=false,dirty=false,markers=[],lossScope=false;
const img=new Image(),h=Y(29),layers=['山地阴影','河流湖泊','山脉与河名','国家名称','主要城市','事件标记','进军箭头'],vis=layers.map(()=>true),sum=(xs,f)=>xs.reduce((a,v)=>a+f(v),0);
function paths(rings){
 let p=new Path2D(),area=0;for(const r of rings){let prev=null,a=0;for(let c of r){const [x,y]=proj(c);if(prev){p.lineTo(x,y);a+=prev[0]*y-x*prev[1]}else p.moveTo(x,y);prev=[x,y]}area+=Math.abs(a/2)}
 return [p,area*(111.195*k)**2]
}
for(let list of Object.values(GEO.borders))for(let pair of list)pair[1]=paths(pair[1])[0];const land=paths(GEO.land)[0],hydro=a=>a.map(([n,l,r])=>[n,l,paths(r)[0]]),rivers=hydro(GEO.r),lakes=hydro(GEO.water);
const zones=GEO.z.map(([s,r])=>{let [p,a]=paths(r);let sovereign;
 let changes=s.split(' ').map(t=>{let key=t.slice(-2),occ=t.includes('~');if(!occ)sovereign=key;return {m:+t.slice(0,6)||178901,key,sovereign,occ}});
 return {p,a,changes}});
const state=(v,m=M)=>v.changes.findLast(q=>q.m<=m),army=(spec,m)=>spec.split(' ').filter(t=>{let [l,r]=t.slice(2).split('-');return m>=(+l||0)&&m<=(+r||999999)}).map(t=>t.slice(0,2)),active=m=>wars.filter(w=>w[2]<=m&&m<=w[3]);
function war(m){let all=active(m);return all.find(w=>w[0]===picked)||all.at(-1)}
function sides(w,m){return w?[army(w[4],m),army(w[5],m)]:[[],[]]}
function occupation(c,m=M){return c[4]?.split(' ').find(s=>m>=+s.slice(0,6)&&m<=+s.slice(7,13))?.slice(-2)}
const dis=(a,b)=>12742*Math.asin(Math.min(1,Math.sqrt(Math.sin((a[1]-b[1])*rad/2)**2+Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((a[0]-b[0])*rad/2)**2)));
function screen(c){let [x,y]=proj(c);return [ox+x*z,oy+y*z]}
function xy(x,y){return [(x-ox)/z,(y-oy)/z]}
function at(x,y){let [u,v]=xy(x,y);return zones.find(q=>g.isPointInPath(q.p,u,v,'evenodd'))}
function frame(){if(!dirty){dirty=true;requestAnimationFrame(draw)}}
function center(c,scale){z=scale;let [x,y]=proj(c);ox=W/2-x*z;oy=H/2-y*z;frame()}
function home(){center([14.7,47.75],Math.max(4,Math.min(W/53,H/42)))}
function zoom(f,x=W/2,y=H/2){let [u,v]=xy(x,y);z=Math.min(260,Math.max(Math.min(W/62,H/57),z*f));ox=x-u*z;oy=y-v*z;frame()}
function resize(){if(recording)return;let old=W?un(xy(W/2,H/2)):null,s=W?z/Math.min(W/53,H/42):1;W=cv.clientWidth;H=cv.clientHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;if(old)center(old,s*Math.min(W/53,H/42));else home()}
const terrainLabels=[['阿 尔 卑 斯',9,46.35,-.12],['比 利 牛 斯',.1,42.65,.07],['喀 尔 巴 阡',23,48,.37],['亚 平 宁',12.5,43.3,.85],['巴尔干山脉',25,42.9,.1],['斯堪的纳维亚山脉',11,62,-.64],['高 加 索',43,43,.35]];
const riverLabels=[['莱茵河',7.4,49.35,-1.3],['多瑙河',19.3,46.15,1.3],['易北河',11.7,52.83,-.86],['维斯瓦河',19.5,52.6,.38],['涅曼河',24,54.5,-.6],['第聂伯河',31,50,1.26],['伏尔加河',43,56,.28],['塞纳河',1.2,49.25,.52],['卢瓦尔河',.1,47.2,-.08],['罗讷河',4.8,45,1.6],['尼罗河',31.2,30,1.55]];
const big='FR GB ES RU AT PR OT DK SE PL WA PT NL IT NA SA CH'.split(' ');
function draw(){
 dirty=false;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.save();g.scale(dpr,dpr);
 let grad=g.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#b7cdd1');grad.addColorStop(1,'#90b3c0');g.fillStyle=grad;g.fillRect(0,0,W,H);
 g.save();g.translate(ox,oy);g.scale(z,z);g.beginPath();g.rect(0,0,60,h);g.clip();
 g.strokeStyle='#52677729';g.lineWidth=.6/z;g.beginPath();for(let x=3;x<=60;x+=5){g.moveTo(x,0);g.lineTo(x,h)}for(let y=30;y<=65;y+=5){g.moveTo(0,Y(y));g.lineTo(60,Y(y))}g.stroke();
 const fill=(p,c)=>{g.fillStyle=c;g.fill(p,'evenodd')},stroke=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w/z;g.stroke(p)};
 fill(land,'#e5ddc4');stroke(land,'#f8edd0',2.5);
 let shown=new Set(),[F,A]=sides(now,M);g.save();g.clip(land,'evenodd');
 for(let v of zones){
  const s=state(v),id=s.key;shown.add(id);
  let col=nations[s.sovereign]?.c||'#dfd6c0';
  if(mode===2)col=F.includes(id)?'#668cba':A.includes(id)?'#ca8070':'#ddd6bd';
  if(mode===3)col='#e9e1c4';
  if(mode===1||mode===0&&s.occ)col=mode===1&&!s.occ?'#d9d5bc':col;
  fill(v.p,col);
  if(s.occ&&mode<2){
    g.save();g.clip(v.p,'evenodd');g.beginPath();g.strokeStyle=nations[id]?.c||'#647386';g.lineWidth=3/z;
    for(let x=-h;x<60;x+=8/z){g.moveTo(x,h);g.lineTo(x+h,0)}g.stroke();g.restore()
  }
 }
 if((vis[0]||mode===3)&&img.naturalWidth){g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=mode===3?1:.77;g.drawImage(img,0,0,60,h);g.globalCompositeOperation='multiply';g.globalAlpha=mode===3?.67:.36;g.drawImage(img,0,0,60,h);g.restore()}
 for(let v of zones){
  let s=state(v),d=state(v,base),diff=compare&&(s.key!==d.key||s.sovereign!==d.sovereign),hot=chosen===v||hover===v;
  if(diff||hot)fill(v.p,hot?'#fff6c344':'#f6e05b8e');
  if(hot||diff)stroke(v.p,hot?'#fcf3c1':'#b54624',hot?2.5:1.8)
 }
 for(let id of shown){const list=GEO.borders[id];if(list)stroke(list.findLast(([m])=>m<=M)[1],mode===3?'#58493850':'#3d36348f',.95)}
 g.restore();stroke(land,'#476478',.85);
 if(vis[1]){
  for(let [n,l,p] of rivers)if(z>32||l<=6||n==='Neman')stroke(p,'#386e9ecb',Math.min(2.4,.84+z*.014+(5-l)*.12));
  for(let [n,l,p] of lakes){fill(p,'#8ab8ce');stroke(p,'#557e92',.6)}
 }
 g.restore();
 let occupied=[];markers=[];
 function text(t,x,y,size,col,angle=0,bold=false,force=false){
  if(x<0||x>W||y<0||y>H)return;
  g.font=(bold?'bold ':'')+size+'px "SimSun","Microsoft YaHei",serif';let w=g.measureText(t).width+5;
  if(!force&&occupied.some(([a,b,c,d])=>Math.abs(a-x)<(w+c)/2&&Math.abs(b-y)<(d+size)/2+3))return;
  occupied.push([x,y,w,size]);g.save();g.translate(x,y);g.rotate(angle);g.textBaseline='middle';g.textAlign='center';g.lineWidth=2.5;g.strokeStyle='#fff8dfbb';g.strokeText(t,0,0);g.fillStyle=col;g.fillText(t,0,0);g.restore()
 }
 for(let [t,x,y,a] of [['大 西 洋',-9.8,47,-1.23],['北 海',3,56,0],['地 中 海',15,35,0],['黑 海',34,43.3,0],['波 罗 的 海',19,57,.4]])text(t,...screen([x,y]),13,'#335f73',a);
 let citiesNow=cities.filter(c=>occupation(c)||z>=25||c[3]);
 for(let c of citiesNow){let [x,y]=screen(c.slice(1,3)),o=occupation(c);if(o&&mode!==3&&vis[4]){g.fillStyle=nations[o].c;g.strokeStyle='#fff9dc';g.lineWidth=2;g.beginPath();g.arc(x,y,7,0,7);g.fill();g.stroke();g.fillStyle='#fff9dc';g.fillRect(x-3,y-1,6,2);markers.push([x,y,c])}}
 if(vis[3]&&mode!==3)for(let id of [...big,...Object.keys(nations).filter(i=>!big.includes(i))]){
  if(!shown.has(id)||(!big.includes(id)&&z<28)||z<12&&!['FR','ES','GB','RU','AT','PR','OT'].includes(id))continue;
  let n=nations[id],c=[n.x,n.y];if(id==='PR')c=[15,53.4];if(id==='RU')c=[32,57];if(id==='AT')c=[18,47.4];if(id==='OT')c=[31,39.6];if(id==='SA'&&M>=179812&&M<181405)c=[9,40];
  let name=({FR:'法 国',RU:'俄 罗 斯',GB:'英 国',AT:'奥 地 利',OT:'奥斯曼帝国',PR:'普 鲁 士',NL:'荷兰',DE:'德意志诸邦',ES:'西班牙',SE:'瑞典',DK:'丹麦',PL:'波兰立陶宛',SA:'萨丁',IT:'意大利',NA:'那不勒斯'})[id]||tit(id).replace(/王国|选侯国|共和国|帝国/g,'');
  text(name,...screen(c),Math.min(21,Math.max(11,z*.34+10))*(big.includes(id)?1:.76),'#293237',0,true)
 }
 if(vis[2]&&(z>14||mode===3))for(let [t,x,y,a] of terrainLabels)text(t,...screen([x,y]),12,'#715438',a);
 if(vis[1]&&vis[2]&&(z>26||mode===3))for(let [t,x,y,a] of riverLabels)text(t,...screen([x,y]),11,'#2d6089',a);
 if(vis[4])for(let c of citiesNow){
  let [x,y]=screen(c.slice(1,3)),o=occupation(c);if(!o){g.fillStyle='#29303b';g.beginPath();g.arc(x,y,2.3,0,7);g.fill()}
  text(c[0]+(o?' · 占':''),x,y-(o?16:10),o?12:11,'#1c3446',0,!!o,false)
 }
 if(vis[6]&&mode!==3)for(let [a,b,name,coords] of routes)if(M>=a&&M<=b){
 let ends={181206:2,181207:3,181208:4,181209:6,181210:2,181211:4,181212:6},p=coords.slice(0,ends[M]||Math.max(2,Math.ceil(coords.length*(idx(M)-idx(a)+1)/(idx(b)-idx(a)+1)))).map(screen);
 g.save();g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle='#fff2ca';g.lineWidth=5;g.stroke();g.strokeStyle=name==='撤退'?'#3e5275':'#98361f';g.setLineDash([7,4]);g.lineWidth=2.7;g.stroke();let [x,y]=p.at(-1),[u,v]=p.at(-2);g.translate(x,y);g.rotate(Math.atan2(y-v,x-u));g.fillStyle=g.strokeStyle;g.beginPath();g.moveTo(0,0);g.lineTo(-15,-6);g.lineTo(-12,0);g.lineTo(-15,6);g.fill();g.restore()
 }
 if(vis[5])for(let e of events.filter(e=>e.m===M)){let [x,y]=screen([e.x,e.y]);g.beginPath();g.arc(x,y,10,0,7);g.fillStyle=e.type==='战'?'#973525':'#774c24';g.fill();g.strokeStyle='#fff3cd';g.lineWidth=1.5;g.stroke();g.fillStyle='white';g.font='bold 13px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(e.type==='战'?'⚔':e.type,x,y);markers.unshift([x,y,e])}
 if(measure&&pts.length){g.beginPath();for(let p of pts)g.lineTo(...screen(p));g.strokeStyle='#a5261f';g.lineWidth=3;g.stroke();for(let p of pts){g.beginPath();g.arc(...screen(p),5,0,7);g.fillStyle='#a5261f';g.fill()}}
 if(recording){
 if(W>720){
 let u=casualty(null,M,true),[f,r]=sides(now,M);
 let short=id=>({FR:'法国',RU:'俄国',GB:'英国',AT:'奥地利',PR:'普鲁士',ES:'西班牙',NL:'荷兰',PT:'葡萄牙',IT:'意大利',NA:'那不勒斯',DK:'丹麦',SE:'瑞典',SX:'萨克森',WU:'符腾堡',BA:'巴伐利亚',WE:'威斯特法伦',CH:'瑞士',OT:'奥斯曼'})[id]||tit(id);
 g.fillStyle='#fff9ecf2';g.fillRect(14,H-151,Math.min(630,W*.62),109);
 g.textAlign='left';g.textBaseline='middle';g.font='bold 15px "Microsoft YaHei",sans-serif';
 const line=(t,i,c)=>{g.fillStyle=c;g.fillText(t,26,H-134+25*i,Math.min(600,W*.62-30))};
 line((now?.[1]||phase(M))+'   ·   '+head('FR'),0,'#293a49');
 line('法国方    '+(f.map(short).join('、')||'—'),1,'#375b88');line('对阵方    '+(r.map(short).join('、')||'—'),2,'#953920');
 line(u.n?'跨战区已录 '+u.n+' 场死伤约 '+num(u.a+u.b)+' 人次  ·  法方 '+num(u.a)+'  /  对方 '+num(u.b):'尚无可合计的战役死伤记录',3,'#61422b')
 }
 g.fillStyle='#16283ef1';g.fillRect(0,0,W,55);g.fillStyle='#ffde97';g.font='bold 19px serif';g.textAlign='left';g.textBaseline='middle';g.fillText('革命与帝国   /   '+fmt(M)+'   '+events.filter(e=>e.m===M).map(e=>e.name).join(' · '),18,28,W-35);g.fillStyle='#16283ee5';g.fillRect(0,H-32,W,32);g.fillStyle='#fff3d9';g.font='13px sans-serif';g.fillText((now?.[1]||'欧洲局势')+'  ·  历史边界及进军方向示意，伤亡仅统计部分会战    © A. Ourednik · Natural Earth · Basemap',16,H-16,W-30)}
 g.restore();
 let lat=un(xy(W/2,H/2))[1],u=111.195*Math.cos(lat*rad)/k/z,L=[5,10,20,50,100,200,300,500,1000,2000].filter(i=>i<110*u).at(-1)||5;$('scale').textContent='约 '+L+' km';$('scale').style.width=L/u+'px'
}


