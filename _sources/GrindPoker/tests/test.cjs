const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.POKER_BROWSER});
 try{
 const p=await b.newPage(),errors=[];
 p.setDefaultTimeout(5000);
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 let dbData={sessions:{},progress:{}},broken=true,writes=0,fail=true;
 await p.route('**/*',r=>{
  const u=new URL(r.request().url()).pathname;
  if(u==='/index.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync('index.html')});
  if(u==='/api/donnees'){
   if(r.request().method()==='PUT'){writes++;dbData=r.request().postDataJSON()}
   return r.fulfill(broken?{status:500,body:'bad'}:{json:dbData});
  }
  if(u==='/api/sauvegardes')return r.fulfill({json:[1,2,3].map(x=>({nom:'test'+x,date:'2026',taille:10}))});
  if(u==='/api/restaurer'){
   if(fail)return r.fulfill({status:500});
   broken=false;dbData={sessions:{old:{date:'2026-01-01',buyin:0.25,gain:1}},progress:{ecole:{coursFaits:[3],erreursQ:[2]}}};
   return r.fulfill({json:dbData});
  }
  return r.abort()
 });
 await p.goto('https://127.0.0.1/index.html');
 const check=fn=>p.evaluate(fn);
 await p.waitForSelector('#sauv-list tr:nth-child(3) button');
 assert.equal(await p.isVisible('#storage-error'),true);
 const restore=()=>p.locator('#sauv-list button').first().dblclick();
 await restore();await p.waitForFunction(()=>!restauration);
 assert.equal(writes,0);assert.equal(broken,true);
 fail=false;await restore();
 const ready=()=>p.waitForFunction(()=>!document.querySelector('.app').inert&&MODE_STOCKAGE==='api'&&!lectureBloquee&&db!=null);
 await p.waitForFunction(()=>list.length===1);
 for(let i=0;i<2;i++){
  await p.reload();await ready();
  assert.deepEqual(await check(()=>[list.length,prog().recent.length,[...done],[...errs]]),[1,0,[3],[2]]);
 }
 console.log('1,2 recovery OK');
 console.log('3,4,6,7,8',await check(()=>{
  let seed=120226;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function ok(x,msg){if(!x)throw Error(msg)}
  let n=0,steps=0,grids=0;
  for(let i=1;i<LEVELS.length;i++)for(let diff of [-.01,0,.01]){
   const up=LEVELS[i]*UP,down=LEVELS[i]*DOWN,entry={buyin:0,gain:up-START,date:localDay()};
   ok(replay([{...entry,gain:entry.gain+diff}]).lv===(diff<0?i-1:i),'up '+i);
   ok(replay([entry,{buyin:up-down-diff,gain:0,date:localDay()}]).lv===(diff<0?i-1:i),'down '+i);
   n+=2;
  }
  const exact=replay([.30,15.69].map(gain=>({date:localDay(),buyin:.25,gain})));
  ok(exact.br===50&&LEVELS[exact.lv]===.5,'rounding');
  ok(conseilPost('mid','bet',false,true,4,2.6)[0]==='Jeter'&&conseilPost('draw','bet',false,true,8,4)[0]==='Jeter','examples');
  let cases=0,mid=0,draw=0;
  function valid(t){
   ok(t.ans>=0&&!!t.opts[t.ans]&&t.seats[t.hero].state==='wait','action '+t.title);
   const cards=t.hand.concat(t.board).map(([v,s])=>v+s[0]);
   ok(cards.length===new Set(cards).size&&t.hand.length===2,'cards '+t.title);
   ok(t.seats.every(s=>s.bet>=0&&s.stack>=s.bet),'stacks '+JSON.stringify(t));
  }
  for(const h in PHAND)for(let i=0;i<10000;i++){
   let t=postflopSpot(h);cases++;valid(t);
   let v=t.seats.find(s=>s.state==='raise'),hero=t.seats[t.hero],turn=t.board.length===4;
   if(!v)continue;
   if(h==='mid'&&turn&&v.bet>.6*t.pot){ok(t.opts[t.ans]==='Jeter','turn');mid++}
   if(h==='draw'){
    let call=(v.bet-hero.bet)/(t.pot+2*v.bet)<=9/(turn?46:47);
    ok(t.opts[t.ans]===(call?'Payer':'Jeter'),'odds '+JSON.stringify(t));draw++;
   }
  }
  for(const s of SCEN)s.steps.forEach((v,k)=>{valid(buildScenario(s,k,true));steps++});
  ok(steps===57&&SCEN.length===30,'scenarios');
  ok(buildScenario(SCEN[19],0).seats.slice(-2).map(s=>s.stack).join()==='12,14','bubble');
  ok(buildScenario(SCEN[24],0).seats[3].state==='call','squeeze');
  for(const st in GSTACK)for(const pos of GPOS)for(const sit in GSIT){
   const plan=prefPlan(st,pos,sit,{});ok(gridPlan(plan).html.split('title=').length===170,'grid '+pos+sit);grids++;
  }
  ok(actionFor(prefPlan('push','SB','none'),'K4o')==='Jeter'&&actionFor(prefPlan('push','SB','none'),'K5o')==='Tapis','K4');
  const q=Object.values(DRILLS).flat().find(v=>v[0].includes('K4o'));ok(q[1][q[2]]==='Jeter','K4o quiz');
  const change=(id,val)=>{$(id).value=val;$(id).onchange()};
  change('g-pos','UTG');ok($('g-sit').querySelector('[value=open]').disabled,'utg');
  change('g-pos','BB');change('g-sit','none');ok(!$('g-grid'),'bb');
  change('g-sit','limp');ok($('g-grid'),'limp');
  return{n,cases,mid,draw,steps,grids};
 }));
 await p.reload();await ready();
 await check(()=>go('tournois'));
 await p.fill('#d','2099-12-31');await p.click('#f-save');
 assert.equal(await check(()=>$('d').validity.rangeOverflow),true);
 await check(()=>$('d').value=localDay());
 for(const which of ['prime','itm']){
  const n=await check(()=>list.length);
  await p.fill('#g','15.74');await p.click('#f-save');assert.equal(await check(()=>list.length),n);
  await p.click('#gain-'+which);await p.waitForFunction(x=>list.length===x,n+1);
  assert.equal(await check(()=>isWin(list.at(-1))),which==='itm');
 }
 const stats=()=>check(()=>[inPeriod().length,replay(chrono()),...['k-week','k-n','k-itm','br','lim'].map(id=>$(id).textContent)]);
 const base=await stats();
 await check(()=>db.doc('sessions/future').set({date:'2099-12-31',buyin:.25,gain:200,type:'Autre'}));
 assert.deepEqual(await stats(),base);
 assert.equal(await check(()=>$('rows').textContent.includes('2099')),true);
 console.log('9,10 gain, date OK');
 await check(async()=>{
  for(let i=0;i<20;i++)logDecision('pre-open',true,700);
  for(let i=0;i<20;i++)logDecision('pre-open',true,null);
  renderProgress();
  if(heroLevel().score!==100||!$('free-accuracy').textContent.includes('100 %'))throw Error('free');
  const a=buildPreflop(),b=structuredClone(a);b.seats[b.hero].stack+=3;
  logMiss(a,'wrong');logMiss(b,'wrong');logMiss(a,'wrong');
  if(prog().misses.length!==2)throw Error('dedup');
  clearMiss(a);store.set('entrainement',tstats);await Promise.resolve();await db.attendre();
 });
 await p.reload();await ready();
 assert.deepEqual(await check(()=>[prog().misses.length,prog().free.ok,heroLevel().score]),[1,20,100]);
 console.log('11,12 free, review OK');
 for(const [w,h] of [[1280,720],[1366,768],[1920,1080]])for(const scale of [1,1.25]){
  await p.setViewportSize({width:Math.floor(w/scale),height:Math.floor(h/scale)});
  await check(()=>{go('stats');$('t-box').clock?.stop();$('t-box').replaceChildren();go('entrainement')});
  console.log(w,h,scale,await check(()=>{
   const box=$('t-box'),verify=()=>{if(!visibleDecision(box)||box.querySelector('.tb-title').getBoundingClientRect().top<0)throw Error(JSON.stringify(box.querySelector('.acts').getBoundingClientRect()))};
   verify();box.querySelector('.acts button').click();box.querySelector('.nx').click();verify();
   for(const S of SCEN)for(let k=0;k<S.steps.length;k++){drawTable(box,buildScenario(S,k,true));montrerDecision(box);verify()}
   box.clock?.stop();return '59 layouts OK';
  }));
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
