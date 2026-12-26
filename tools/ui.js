const phase=m=>m<179209?'大革命初期':m<179911?'共和国与革命战争':m<180405?'执政府时期':m<180801?'法兰西帝国扩张':m<181206?'大陆封锁与半岛战争':m<=181212?'俄国战役':m<181404?'第六次反法同盟':m<181503?'波旁复辟':m<181507?'百日王朝':'战后秩序';
function country(v,full){
 const s=state(v),id=s.key,n=nations[id],past=state(v,base),[a,b]=sides(now,M),side=a.includes(id)?'法国一方':b.includes(id)?'对方参战国':'未列入当前战区';
 let str='<b><i class="sw" style="background:'+n.c+'"></i>'+tit(id)+'</b><p>'+(s.occ?'占领方':'执政者')+' · '+head(id)+'</p>'+(s.occ?'<p>原属 '+tit(s.sovereign)+'</p>':'')+'<small>'+side+'</small>';
 if(compare)str+='<p>'+fmt(base)+' · '+tit(past.key,base)+'</p>';
 if(s.occ)str+='<p>原政权 · '+head(s.sovereign)+'</p>';
 if(!full)return str;
 let area=sum(zones.filter(v=>state(v).key===id),v=>v.a);
 str+='<p>图内控制面积约 '+(area/10000).toFixed(1)+' 万 km²</p><small>按概略地块统计，含占领区，限本图范围。</small>';
 str+='<details><summary>本地块历次变化</summary>'+v.changes.map(t=>'<button class="link" onclick="jump('+t.m+')">'+fmt(t.m)+' '+tit(t.key,t.m)+(t.occ?' · 占领':'')+'</button>').join('')+'</details>';
 if(n.head.includes('|'))str+='<details><summary>历任领导或执政机构</summary>'+n.head.split('|').map(s=>'<p>'+(/^\d/.test(s)?fmt(+s.slice(0,6))+' · '+s.slice(6):'初始 · '+s)+'</p>').join('')+'</details>';
 return str
}
function pickZone(v){chosen=v;$('place').innerHTML=v?'<button style="float:right" onclick="pickZone(null)">✕</button>'+country(v,true):'';frame()}
function casualty(w,m,scope){
 let relevant=events.filter(e=>e.m<=m&&e.type==='战'&&(scope||e.w===w?.[0])),pairs=relevant.filter(e=>Number.isFinite(e.a+e.b)),cur=pairs.filter(e=>e.m===m);
 let a=sum(pairs,e=>e.a),b=sum(pairs,e=>e.b);
 return {a,b,n:pairs.length,cur,pairs,all:relevant.length}
}
function warPanel(){
 let w=now,all=active(M),[a,b]=sides(w,M),cu=casualty(w,M,lossScope||!w),{n,cur,pairs}=cu;
 let lines=(xs,side)=>'<div class="side '+(side?'red':'')+'"><b>'+(side?'对阵方':'法国方')+'</b><span>'+xs.map(id=>({FR:'法国',GB:'英国',RU:'俄国',AT:'奥地利',ES:'西班牙',NL:'荷兰',DK:'丹麦',OT:'奥斯曼',PT:'葡萄牙',PR:'普鲁士'})[id]||tit(id)).join('、')+'</span></div>';
 let out='<div class="row spread"><h2>交战态势</h2><span class="badge">'+(w?all.length+' 个战区':'欧洲局势')+'</span></div>';
 if(w)out+='<select id="wars" aria-label="选择战争">'+all.map(c=>'<option value="'+c[0]+'" '+(w===c?'selected':'')+'>'+c[1]+'</option>').join('')+'</select>'+lines(a,false)+lines(b,true)+'<small>本月主要参战方 · 含当月退出和换边</small>';
 else out+='<p>本月没有收录中的对法战区。</p>';
 if(w||lossScope||cu.n){
 out+='<div class="loss"><div class="row spread"><b>'+(lossScope||!w?'跨战区':'本战区')+'已录死伤</b><button class="link" id="scope" '+(!w?'hidden':'')+'>'+(lossScope?'看本战区':'跨战区累计')+' ⇄</button></div>';
 if(n){
 out+='<div class="row spread"><strong>约 '+num(cu.a+cu.b)+'</strong><small>人次 · 至本月</small></div><div class="split"><i style="width:'+cu.a/(cu.a+cu.b)*100+'%"></i></div><div class="row spread"><span style="color:#365881">法方 '+num(cu.a)+'</span><span style="color:#994338">对方 '+num(cu.b)+'</span></div>'
 }else out+='<p>暂无可合计的双方死伤数据</p>';
 out+='<small>本月 '+(cur.length?'法方 '+num(sum(cur,e=>e.a))+' / 对方 '+num(sum(cur,e=>e.b))+'，合计 '+num(sum(cur,e=>e.a+e.b)):'暂无成对数据')+'</small><br><small>已统计 '+n+' / '+cu.all+' 条战事记录，非全战损失。</small>';
 if(n)out+='<details><summary>查看战役明细及来源</summary>'+pairs.map(e=>'<p><a target="_blank" href="'+e.s+'">'+e.name+'</a><br>法方 '+num(e.a)+' · 对方 '+num(e.b)+'</p>').join('')+'</details>';
 out+='</div>'
 }else out+='<button class="link" id="scope">查看跨战区累计死伤 →</button>';
 $('report').innerHTML=out;
 if($('wars'))$('wars').onchange=e=>{picked=e.target.value;lossScope=false;render()};
 $('scope').onclick=()=>{lossScope=!lossScope;warPanel()}
}
function eventEntry(e){return '<button class="event" onclick="locate('+events.indexOf(e)+')"><span>'+(e.m===M?e.date.slice(4,6)+' / '+(e.date.slice(6)||'—'):fmt(e.m))+'</span><b>'+e.name+'</b><p>'+e.desc+'</p></button>'}
function locate(i){let e=events[i];picked=e.w||'';chosen=null;jump(e.m);center([e.x,e.y],Math.max(z,Math.min(W/18,H/13)));$('panel').scrollTop=0}
function armyInfo(e){let a=strength[Object.keys(S).find(k=>S[k]===e.s)];return '<p><a class="dim" target="_blank" href="'+a[1]+'">兵力 · '+a[0]+' ↗</a></p>'}
function render(){
 now=war(M);$('range').value=idx(M);$('date').innerHTML=fmt(M)+'<small>'+phase(M)+'</small>';warPanel();pickZone(chosen);
 const es=events.filter(e=>e.m===M),prev=events.findLast(e=>e.m<M),next=events.find(e=>e.m>M);
 $('news').innerHTML='<div class="row spread"><h3>本月纪事</h3><small>'+es.length+' 条记录</small></div>'+(es.length?es.map(e=>eventEntry(e)+(strength[e.s===S.aus?'aus':e.s===S.wag?'wag':e.s===S.wat?'wat':'']?armyInfo(e):'')+'<a class="dim" target="_blank" href="'+e.s+'">相关资料 ↗</a>').join(''):'<p class="dim">本月暂无收录，以下为相邻事件。</p>'+[prev,next].filter(Boolean).map(eventEntry).join(''));
 const people=commanders.filter(c=>c[0]<=M&&M<=c[1]);
 $('people').innerHTML='<h3>相关将领</h3>'+people.map(c=>'<details><summary>'+c[2]+'</summary><p>'+c[3]+'</p></details>').join('')+(people.length?'':'<p class="dim">暂无收录</p>')+'<button class="link" onclick="about()">边界与伤亡口径 ↗</button>';
 Array.from($('modes').children).forEach((b,i)=>b.classList.toggle('on',mode===i));
 $('legend').innerHTML=['<i></i>军事占领　 ● 城市驻军','<i></i>军事占领　 ● 城市驻军','<b style="color:#335d90">■ 法国方</b>　<b style="color:#a34435">■ 对阵方</b>　□ 其他','地形阴影 · 现代地表参考'][mode]+'<br>历史地块示意 · '+(compare?'黄色为变化区':'滚轮缩放 / 拖动平移');
 $('tip').hidden=true;$('back').disabled=M===178901;$('forward').disabled=M===181512;
 if(compare&&!measure){let diff=zones.filter(v=>state(v).key!==state(v,base).key||state(v).sovereign!==state(v,base).sovereign);message('与 '+fmt(base)+' 相比，'+diff.length+' 个地块变化')}
 else if(!measure)message('');frame()
}
function message(t){$('msg').hidden=!t;$('msg').textContent=t}
function stop(){clearInterval(clock);clock=null;$('play').textContent='▶'}
function jump(m){stop();M=month(Math.max(0,Math.min(323,idx(m))));render()}
function play(){if(clock)return stop();if(M===181512)jump(178901);$('play').textContent='Ⅱ';clock=setInterval(()=>{M=month(idx(M)+1);render();if(M>=181512||$('auto').checked&&events.some(e=>e.m===M))stop()},1000/+$('speed').value)}
function setCompare(m){base=m;$('base').value=inputM(m);render()}
function dialog(title,html){stop();$('title').textContent=title;$('body').innerHTML=html;$('modal').showModal()}
function about(){dialog('资料与使用说明','<p>1789.01 — 1815.12　共 324 个月末视图。法国为中心，欧洲与地中海战区为主。点击地块查看任期、局部控制面积与历史变化。部分小邦以集合表示。</p><h3>历史重建的范围</h3><p>依据 1783 年地块，结合 1800 和 1815 年图幅拆分，按关键日期修改。部分时期沿用最近一次记录。德意志小邦、波兰分割、意大利及巴尔干边界简化，沿岸、飞地与面积存在误差。空白或灰色地区资料待补。城市占领独立记录，箭头仅表示战役方向。地形与水系为现代参考。</p><h3>统计规则</h3><p>战区名单包含月内参战、协同出兵和转换阵营的主要国家，未穷尽全部附属军团。死伤按会战时的双方归属计入，合计为选录战役的人次估算，不含可分离的战俘、失踪和疾病。未知不按零计算。数字存在史料分歧，战区重叠时跨区合计按单条事件去重。埃劳采用争议较大的旧著估算，莱比锡联军数字为下限。详见各战役链接。</p><h3>底图与参考</h3><p>等积圆柱投影，标准纬线 48°。本地 Canvas 绘制。点击下方链接才访问互联网。</p>'+Object.entries({'A. Ourednik · Historical Basemaps':'https://github.com/aourednik/historical-basemaps','Natural Earth':'https://www.naturalearthdata.com/','Basemap · Shaded Relief':'https://matplotlib.org/basemap/stable/','拿破仑基金会':S.chrono,'法国国民议会':S.revo,'战役地图':S.atlas}).map(([n,s])=>'<a target="_blank" href="'+s+'">'+n+' ↗</a>').join(''))}
$('about').onclick=about;
$('search').onclick=()=>{dialog('查找国家、城市或事件','<input type="search" id="query" placeholder="如 普鲁士、莫斯科、滑铁卢"><div id="found"></div>');let q=$('query');q.oninput=()=>{
 $('found').replaceChildren();function btn(t,fn){if(!t.includes(q.value.trim()))return;let b=document.createElement('button');b.textContent=t;b.onclick=()=>{$('modal').close();fn()};$('found').append(b)}
 for(let id of new Set(zones.map(v=>state(v).key)))btn(tit(id),()=>{let v=zones.filter(v=>state(v).key===id).sort((a,b)=>b.a-a.a)[0];pickZone(v);let n=nations[id];center(id==='SA'&&M>=179812&&M<181405?[9,40]:[n.x,n.y],Math.max(z,29));$('panel').scrollTop=0});
 for(let c of cities)btn(c[0],()=>{center(c,Math.max(45,z));message(c[0]+(occupation(c)?' · '+tit(occupation(c))+'占领':''))});
 for(let e of events)btn(fmt(e.m)+' '+e.name,()=>locate(events.indexOf(e)));
 };q.oninput();q.focus()};
$('menu').innerHTML=layers.map((t,i)=>'<label><input type="checkbox" checked onchange="vis['+i+']=this.checked;frame()"> '+t+'</label>').join('');
$('layers').onclick=()=>{$('menu').hidden=!$('menu').hidden;if(!$('menu').hidden)$('compareBox').hidden=true};
$('compare').onclick=()=>{compare=!compare;$('compareBox').hidden=!compare;$('menu').hidden=true;$('compare').classList.toggle('on',compare);render()};
$('previous').onclick=()=>setCompare(month(Math.max(0,idx(M)-1)));
$('base').onchange=e=>{let m=+e.target.value.replace('-','');setCompare(m>=178901&&m<=181512?m:178901)};
$('ruler').onclick=()=>{measure=!measure;pts=[];$('ruler').classList.toggle('on',measure);message(measure?'点击起点，再点击终点':'');cv.style.cursor=measure?'crosshair':'grab';render()};
$('focus').onclick=()=>{let e=events.find(e=>e.m===M&&e.w===now?.[0])||events.find(e=>e.m===M);if(e)center([e.x,e.y],Math.min(W/19,H/15));else if(now){let p=events.filter(e=>e.w===now[0]).sort((a,b)=>Math.abs(idx(a.m)-idx(M))-Math.abs(idx(b.m)-idx(M)))[0];if(p)center([p.x,p.y],Math.min(W/22,H/18))}else home()};
$('reset').onclick=home;$('plus').onclick=()=>zoom(1.4);$('minus').onclick=()=>zoom(1/1.4);
$('range').oninput=e=>jump(month(+e.target.value));$('play').onclick=play;$('back').onclick=()=>jump(month(idx(M)-1));$('forward').onclick=()=>jump(month(idx(M)+1));$('next').onclick=()=>jump(events.find(e=>e.m>M)?.m||181512);
$('speed').onchange=()=>{if(clock){stop();play()}};
$('date').title='跳转年月';$('date').style.cursor='pointer';$('date').onclick=()=>{dialog('跳转到指定月份','<p><input id="chooseMonth" type="month" min="1789-01" max="1815-12" value="'+inputM(M)+'"> <button id="applyMonth">跳转 →</button></p>');$('applyMonth').onclick=()=>{let q=$('chooseMonth');if(q.value&&q.reportValidity()){jump(+q.value.replace('-',''));$('modal').close()}}};
for(let y=1789;y<=1815;y+=Math.max(2,innerWidth<700?4:2))$('ticks').innerHTML+='<span>'+y+'</span>';
for(let e of events)$('dots').innerHTML+='<i style="left:'+idx(e.m)/323*100+'%;height:'+(e.a?100:45)+'%"></i>';
Array.from($('modes').children).forEach((b,i)=>b.onclick=()=>{mode=i;render()});
let drag=null;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.offsetX,e.offsetY,ox,oy];$('menu').hidden=true;$('tip').hidden=true};
const hit=(x,y)=>markers.find(([u,v])=>Math.hypot(u-x,v-y)<11)?.[2];
cv.onpointermove=e=>{
 let x=e.offsetX,y=e.offsetY;if(drag){ox=drag[2]+x-drag[0];oy=drag[3]+y-drag[1];frame();return}
 if(measure||recording)return;
 let v=at(x,y),item=hit(x,y),tip=$('tip');if(hover!==v){hover=v;frame()}
 if(!v&&!item){tip.hidden=true;return}
 tip.innerHTML=item?(Array.isArray(item)?'<b>'+item[0]+'</b><p>'+tit(occupation(item))+' · 驻军控制</p>':'<b>'+item.name+'</b><p>'+item.desc+'</p>')+(v?'<hr>'+country(v,false):''):country(v,false);
 tip.hidden=false;tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth-6,x+15))+'px';tip.style.top=Math.max(0,Math.min(H-tip.offsetHeight-6,y+16))+'px'
};
cv.onpointerleave=()=>{hover=null;$('tip').hidden=true;frame()};
cv.onpointercancel=()=>drag=null;
cv.onpointerup=e=>{let x=e.offsetX,y=e.offsetY;if(!drag)return;let tap=Math.hypot(x-drag[0],y-drag[1])<5;drag=null;if(!tap)return;
 if(measure){if(pts.length===2)pts=[];pts.push(un(xy(x,y)));message(pts.length===2?'球面直线约 '+dis(...pts).toFixed(1)+' km · 点击重测':'请选择终点');frame();return}
 let item=hit(x,y);if(item&&!Array.isArray(item)){locate(events.indexOf(item));return}
 pickZone(at(x,y));$('panel').scrollTop=0
};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-Math.sign(e.deltaY)*.19),e.offsetX,e.offsetY)},{passive:false});
document.onkeydown=e=>{if(recording||$('modal').open||['INPUT','SELECT'].includes(e.target.tagName))return;if(e.key==='ArrowLeft')$('back').click();if(e.key==='ArrowRight')$('forward').click();if(e.code==='Space'){e.preventDefault();play()}};
$('export').onclick=()=>{if(recording)return;dialog('导出地图动画','<p>按当前视野和图层录制本地视频，每月一帧。录制期间请保持窗口可见。建议先选取一段战役。</p><p>起始月 <input id="from" type="month" value="'+inputM(M)+'"></p><p>结束月 <input id="to" type="month" value="'+inputM(month(Math.min(323,idx(M)+11)))+'"></p><p>每秒 '+$('speed').value+' 个月 · 仅导出地图、月份与事件标题</p><button id="go" style="background:#19384b;color:white">开始导出 WebM</button> <span id="err"></span>');$('go').onclick=exportVideo};
function exportVideo(){
 let a=+$('from').value.replace('-',''),b=+$('to').value.replace('-','');
 if(!a||!b||a>b||a<178901||b>181512){$('err').textContent='请检查月份范围';return}
 if(!window.MediaRecorder||!cv.captureStream||!MediaRecorder.isTypeSupported('video/webm')){$('err').textContent='当前浏览器不支持，请使用 Edge 或 Chrome';return}
 const orig=M,stream=cv.captureStream(20),rec=new MediaRecorder(stream,{mimeType:'video/webm',videoBitsPerSecond:4800000}),chunks=[];
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());let link=document.createElement('a');link.href=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));link.download='革命与帝国-'+a+'-'+M+'.webm';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);recording=false;$('modal').querySelector('button').onclick=()=>$('modal').close();document.querySelectorAll('header,main,footer').forEach(n=>n.inert=false);$('modal').close();resize();jump(orig)};
 $('body').innerHTML='<p id="progress"></p><button id="finish">提前结束并保存</button>';$('modal').querySelector('button').onclick=()=>end();$('modal').oncancel=e=>{if(recording)e.preventDefault()};recording=true;hover=null;M=a;
 const one=()=>{now=war(M);draw();$('progress').textContent='正在录制 '+fmt(M)+' / '+fmt(b)};rec.start();one();
 const tick=setInterval(()=>{if(M>=b){end();return}M=month(idx(M)+1);one()},1000/+$('speed').value);
 function end(){clearInterval(tick);if(rec.state==='recording')rec.stop()}
 $('finish').onclick=end
}
img.onload=frame;img.src='data:image/jpeg;base64,'+GEO.relief;new ResizeObserver(resize).observe($('map'));resize();render();

