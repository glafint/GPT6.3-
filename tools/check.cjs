const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--disable-sync']});try{
const p=await b.newPage({viewport:{width:1490,height:930}});p.setDefaultTimeout(4000);let errors=[];p.on('pageerror',e=>{errors.push(e.message);if(errors.length<3)console.log(String(e.stack).slice(0,400))});
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);await p.waitForTimeout(600);
await p.screenshot({path:'preview.png'});
console.log(await p.evaluate(()=>[zones.length,events.length,document.querySelector('#report').innerText, at(...screen([2.35,48.86]))?.changes]));
console.log(await p.evaluate(()=>{let c=0;for(let i=0;i<324;i++){let m=month(i);if(idx(m)!=i)throw Error('index');for(let v of zones)if(!nations[state(v,m).key])throw Error('bad id');for(let w of active(m)){for(let id of sides(w,m).flat())if(!nations[id])throw Error(id)}jump(m);if(i%6===0)draw();c++}jump(181209);return c}));
await p.click('#compare');await p.click('#previous');await p.click('#compare');await p.click('#ruler');await p.mouse.click(310,370);await p.mouse.click(690,410);console.log(await p.innerText('#msg'));await p.click('#ruler');
await p.selectOption('#speed','6');await p.click('#export');await p.fill('#to','1812-12');let dl=p.waitForEvent('download',{timeout:6000});await p.click('#go');let file=await dl;console.log('video',require('fs').statSync(await file.path()).size);
await p.evaluate(()=>jump(180512));await p.waitForTimeout(240);await p.screenshot({path:'austerlitz.png'});console.log('errors',errors.length);assert(!errors.length)
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
