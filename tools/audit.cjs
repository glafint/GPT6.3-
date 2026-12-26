const {chromium}=require('playwright'),assert=require('assert'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--disable-sync']});try{
const p=await b.newPage({viewport:{width:1366,height:768}});let errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);await p.waitForTimeout(400);
let data=await p.evaluate(()=>{
 let rows=[['月份','战区','法国方主要参战国','对方主要参战国','本月已录法方死伤','本月已录对方死伤','累计已录法方死伤','累计已录对方死伤','累计已录合计','已计战役数','战事条目数']],battles=[['日期','战役','法方死伤估算','对方死伤估算','死伤合计估算','资料链接','备注']];
 for(let t=0;t<324;t++){
 let m=month(t);jump(m);
 for(let w of [null,...active(m)]){
 let [u,v]=sides(w,m),c=casualty(w,m,!w),cs=c.cur;
 rows.push([inputM(m),w?.[1]||'跨战区汇总',u.map(i=>tit(i,m)).join('、'),v.map(i=>tit(i,m)).join('、'),cs.length?sum(cs,e=>e.a):'',cs.length?sum(cs,e=>e.b):'',c.n?c.a:'',c.n?c.b:'',c.n?c.a+c.b:'',c.n,c.all]);
 }
 if(month(idx(m))!==m)throw Error('monthly index');
 for(let v of zones){if(!nations[state(v).key])throw Error('nation')}
 }
 for(let e of events.filter(e=>e.type==='战'))battles.push([e.date,e.name,e.a||'',e.b||'',e.a+e.b||'',e.s,e.desc]);
 jump(181209);return {rows,battles,paris:screen([2.35,48.86]),checks:[casualty(war(181209),181209,false).a,casualty(war(181209),181209,false).b,casualty(null,181512,true).n,occupation(cities.find(c=>c[0]==='莫斯科'),181210)||'',sides(war(181309),181309)[0].includes('BA'),sides(war(181311),181311)[1].includes('BA')]}});
 console.log(data.checks,data.rows.at(-1),data.battles.length-1);
 assert.deepEqual(data.checks,[37000,61000,12,'',true,true]);
 const csv=(f,a)=>fs.writeFileSync(f,'\ufeff'+a.map(row=>row.map(c=>'"'+String(c).replaceAll('"','""')+'"').join(',')).join('\r\n'));
 csv('逐月参战与已录死伤.csv',data.rows);csv('战役死伤资料.csv',data.battles);
 let [x,y]=data.paris;await p.mouse.move(x,y+68);console.log(await p.innerText('#tip'));assert((await p.innerText('#tip')).includes('拿破仑'));
 await p.mouse.click(x,y+68);await p.mouse.move(1,1);await p.screenshot({path:'hover.png'});
 await p.click('#place button');await p.selectOption('#wars','半');console.log(await p.innerText('#report'));
 await p.click('#scope');console.log(await p.innerText('#report'));await p.click('#date');await p.fill('#chooseMonth','1815-12');await p.click('#applyMonth');
 await p.click('#modes button:nth-child(3)');await p.click('#layers');await p.locator('#menu input').first().uncheck();await p.click('#layers');await p.click('#search');await p.fill('#query','滑铁卢');await p.click('#found button');await p.waitForTimeout(150);console.log('Waterloo',await p.innerText('#date'),errors);
 assert(!errors.length)
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
