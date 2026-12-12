const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.POKER_BROWSER});
 try {
 const p=await b.newPage({viewport:{width:1280,height:720}});
 p.setDefaultTimeout(4500);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 let data={sessions:{},progress:{}};
 await p.route('**/*',r=>{
  const u=new URL(r.request().url()).pathname;
  if(u==='/index.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync('index.html')});
  if(u==='/api/donnees'){
   if(r.request().method()==='PUT')data=r.request().postDataJSON();
   return r.fulfill({json:data});
  }
  if(u==='/api/sauvegardes')return r.fulfill({json:[{nom:'old',date:'2026',taille:100}]});
  return r.abort()
 });
 await p.clock.install();
 await p.goto('https://127.0.0.1/index.html');
 const click=s=>p.locator(s).click(),nav=k=>click('#menu [data-v='+k+']'),txt=s=>p.locator(s).innerText();
 await p.waitForFunction(()=>!document.querySelector('.app').inert);
 assert.equal(await txt('.version b'),'v1.2.0');
 await click('#theme');await p.reload();await p.waitForFunction(()=>!document.querySelector('.app').inert);
 assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'dark');
 await click('#go-add');await p.fill('#g','4.75');await p.fill('#m','K4o');await click('[data-r=itm]');
 assert.equal(await txt('#net-preview'),'+4,50 €');
 await click('#f-save');await p.waitForFunction(()=>list.length===1);
 await click('#f-save');await p.waitForFunction(()=>list.length===2);
 await p.fill('#search-game','K4o');assert.equal(await p.locator('#rows tr:visible').count(),1);
 await p.selectOption('#search-res','out');assert(await p.isVisible('#empty-search'));
 await p.fill('#search-game','');assert.equal(await p.locator('#rows tr:visible').count(),1);
 await click('[data-book=notes]');assert.match(await txt('#hands'),/K4o/);
 await click('[data-book=saves]');assert(await p.isVisible('#sauv-list button'));
 await nav('stats');await click('#period [data-p="7"]');assert.match(await txt('#summary'),/4,25 €/);
 await nav('accueil');await click('#range [data-days="7"]');assert.match(await txt('#delta'),/4,25 €/);
 await click('#go-school');await click('#nav button:nth-child(2)');await nav('accueil');assert.match(await txt('#lesson-name'),/3-bet/);
 await nav('regles');await click('#open-quiz');assert.equal(await p.evaluate(()=>curLesson),12);
 await click('[data-p=guide]');await p.focus('#g-grid div:first-child');await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');assert(await p.isVisible('#g-d b'));
 await nav('entrainement');await click('#freeze');await p.clock.runFor(12000);
 assert.equal(await p.evaluate(()=>prog().recent.length),0);
 await click('#resume');await p.keyboard.press('1');assert.equal(await p.evaluate(()=>prog().recent.length),1);
 await click('#t-box .nx');await click('[data-show=progress]');await p.clock.runFor(12000);assert.equal(await p.evaluate(()=>prog().recent.length),1);
 await click('[data-show=play]');await p.keyboard.press('Escape');assert(await p.isVisible('#resume'));await click('#resume');
 await click('#t-modes [data-m=eval]');assert.equal(await p.isDisabled('#t-chrono'),true);
 await click('#t-modes [data-m=mix]');assert.equal(await p.isDisabled('#t-chrono'),false);
 await p.selectOption('#t-chrono','0');
 for(const [width,height] of [[1920,1080],[1366,768],[1280,720],[1024,576],[900,600],[760,520],[390,844]]){
  await p.setViewportSize({width,height});
  await p.evaluate(()=>{
   for(const v of VIEWS){
    go(v);
    if(document.documentElement.scrollWidth>innerWidth+2)throw Error('Largeur '+v+' '+innerWidth);
   }
   for(let i=0;i<12;i++){
    go('ecole',i);
    if(!main.querySelector('h2')||document.documentElement.scrollWidth>innerWidth+2)throw Error('Cours '+i+' '+innerWidth);
   }
   go('entrainement');
   if(!visibleDecision($('t-box')))throw Error('Table '+innerWidth);
  })
 }
 assert.deepEqual(errors,[]);
 console.log('Navigation, thème, saisie, filtres, stats, cours, guide, pause, clavier et 7 formats OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
