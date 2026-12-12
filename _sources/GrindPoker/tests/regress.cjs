const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function check(browser) {
  const app = path.resolve('index.html');
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => (console.log(e.message),errors.push(e.message)));
  let data = {sessions:{}, progress:{}};
  let refuse = false;
  await page.route('**/*', async route => {
    const request = route.request();
    const pathname = new URL(request.url()).pathname;
    if (pathname === '/index.html') return route.fulfill({contentType:'text/html; charset=utf-8', body:fs.readFileSync(app)});
    if (pathname === '/api/donnees') {
      if (request.method() === 'PUT') {
        const body = request.postDataJSON();
        if (refuse) return route.fulfill({status:500,body:'test'});
        data = body;
      }
      return route.fulfill({json:data});
    }
    if (pathname === '/api/sauvegardes') return route.fulfill({json:[]});
    return route.abort();
  });
  await page.clock.install();
  await page.goto('http://127.0.0.1:49494/index.html');
  await page.waitForFunction(() => MODE_STOCKAGE === 'api');
  await page.clock.runFor(11000);
  assert.deepEqual(await page.evaluate(()=>prog().recent),[]);
  const nav = v=>page.locator('#menu [data-v='+v+']').click();
  await nav('entrainement');
  await page.clock.runFor(2300);
  await nav('stats');
  await page.clock.runFor(15000);
  assert.deepEqual(await page.evaluate(()=>prog().recent),[]);
  await nav('entrainement');
  await page.clock.runFor(8000);
  assert.deepEqual(await page.evaluate(()=>prog().recent),[0]);
  await nav('ecole');
  await page.locator('#ecole-tabs [data-p=exos]').click();
  await page.clock.runFor(2500);
  await page.locator('#ecole-tabs [data-p=cours]').click();
  const totals=()=>page.evaluate(()=>Object.values(tstats).reduce((n,v)=>n+(v.tot||0),0));
  const before=await totals();
  await page.clock.runFor(15000);
  assert.equal(await totals(),before);
  await page.locator('#ecole-tabs [data-p=exos]').click();
  await page.clock.runFor(8100);
  assert.equal(await totals(),before+1);
  console.log('Chronos accueil, navigation, reprise, exercices : OK');
  await nav('tournois');
  refuse=true;
  await page.locator('[data-r=win]').click();
  await page.locator('#m').fill('main de test');
  await page.locator('#g').fill('1.25');
  await page.locator('#f-save').click();
  await page.waitForFunction(()=>!$('f-save').disabled && $('toast').textContent.includes('Échec'));
  assert.equal(await page.locator('#g').inputValue(),'1.25');
  assert.equal(await page.evaluate(()=>list.length),0);
  refuse=false;
  await page.locator('#f-save').click();
  await page.waitForFunction(()=>list.length===1 && !$('f-save').disabled);
  assert.equal(await page.locator('[data-r=out]').getAttribute('aria-pressed'),'true');
  await page.locator('#f-save').click();
  await page.waitForFunction(()=>list.length===2);
  assert.equal(await page.locator('#k-itm').innerText().then(x=>x.includes('50 %')),true);
  await page.reload();
  await page.waitForFunction(()=>list.length===2);
  const snapshot=structuredClone(data.sessions);
  await nav('tournois');
  const del=page.locator('#rows button[aria-label=Supprimer]').first();
  refuse=true;
  await del.click(); await del.click();
  await page.waitForFunction(()=>$('toast').textContent.includes('Suppression impossible'));
  assert.deepEqual(data.sessions,snapshot);
  refuse=false;
  await del.click();
  await page.waitForFunction(()=>list.length===1);
  const concurrency = await page.evaluate(async()=>{
    await Promise.all([db.doc('sessions/parallel').set({buyin:0.25,gain:0,date:'2026-11-20',type:'Autre'}),db.doc('progress/test').set({ok:true})]);
    return list.length;
  });
  assert.equal(concurrency,2);
  assert.equal(data.progress.test.ok,true);
  console.log('Carnet : échec, réessai, suppression, relecture, écritures concurrentes, ITM : OK');
  const stats=await page.evaluate(()=>{
    let flop=0,turn=0;
    for(let i=0;i<10000;i++){
      const s=postflopSpot('draw'),cards=[...s.hand,...s.board].map(([r,suit])=>r+suit[0]);
      if(new Set(cards).size!==cards.length || cards.filter(c=>c[1]===cards[0][1]).length!==4)throw Error(cards.join(' '));
      if(s.board.length===3)flop++;else turn++;
    }
    const scenario=SCEN.find(s=>s.t==='3-bet sur ton ouverture'),step=scenario.steps[0];
    return {flop,turn,guide:actionFor(prefPlan('deep','CO','threebet'),'AQo'),scenario:step[2][step[3]],steps:scenario.steps.length};
  });
  assert.equal(stats.flop+stats.turn,10000);assert.ok(stats.flop&&stats.turn);
  assert.equal(stats.guide,'Jeter');assert.equal(stats.scenario,stats.guide);assert.equal(stats.steps,1);
  console.log('Postflop et AQo',stats);
  assert.deepEqual(errors,[]);
  const file=await browser.newPage();
  await file.route('https://**/*',r=>r.abort());
  await file.goto(pathToFileURL(app).href);
  await file.locator('#menu [data-v=tournois]').click();
  await file.locator('#f-save').click();
  await file.waitForFunction(()=>list.length===1);
  await file.reload();await file.waitForFunction(()=>list.length===1);
  await file.locator('#menu [data-v=tournois]').click();
  const download=file.waitForEvent('download');await file.locator('#csv').click();
  assert.match((await download).suggestedFilename(),/\.csv$/);
  console.log('Ouverture hors ligne, persistance navigateur et export CSV : OK');
}
(async()=>{const browser=await chromium.launch({executablePath:process.env.POKER_BROWSER});try{await check(browser)}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
