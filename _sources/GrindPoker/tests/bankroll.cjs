// Exécuter depuis la racine du projet. Les profils Chromium et tous les tournois sont fictifs.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const url=require('node:url').pathToFileURL(path.resolve('index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.POKER_BROWSER});
 const errors=[];
 try{
  for(const [keep,capital,width,height] of [[true,50,1280,720],[false,50,760,520],[true,0,390,844],[false,0,1366,768]]){
   const ctx=await browser.newContext({viewport:{width,height}});
   const p=await ctx.newPage();p.setDefaultTimeout(4500);p.on('pageerror',err=>errors.push(err.message));
   const click=s=>p.click(s),read=fn=>p.evaluate(fn),ready=()=>p.waitForFunction(()=>!!db&&!lectureBloquee&&!document.querySelector('.app').inert);
   await p.goto(url);await ready();
   const reload=async()=>{await p.reload();await ready()};
   const capture=async(tag)=>{if(process.env.GP_CAPTURES)await p.screenshot({path:path.join(process.env.GP_CAPTURES,tag+'-'+width+'.png')})};
   const tournois=()=>read(()=>go('tournois'));
   const state=()=>read(()=>[list.length,replay(chrono()).br,replay(chrono()).lv,db.period().archives.length,inPeriod().length]);
   await read(async()=>{
    await db.doc('sessions/previous').set({date:localDay(),heure:'12:00',type:'MiniRoll',buyin:2,gain:10,res:'win',main:'Ancienne main',note:'1er'});
    done.add(2);errs.add('1-1');logDecision('pre-open',true,700);
    prog().evals.push({date:localDay(),score:85,lv:3,ok:17,tot:20});
    store.set('entrainement',tstats);await Promise.resolve();await db.attendre();
   });
   await tournois();
   const before=await read(()=>localStorage[CLE_LOCALE]);
   const progress=()=>read(()=>[...done,...errs,prog().recent.length,prog().evals[0].score]);
   if(width===760||width===1366)await click('#theme');
   await click('#bank-reset');
   assert.ok(await p.isChecked('#bank-keep'));await capture('settings');
   for(const text of ['','-1','1,002','1e3','1.2.3','€']){
    await p.fill('#bank-amount',text);await click('#bank-submit');
    assert.ok(await p.isVisible('#bank-error'));assert.ok(!await p.isVisible('#bank-review'));
   }
   await p.fill('#bank-amount','10,05');await click('#bank-submit');assert.equal(await p.textContent('#bank-after'),'10,05 €');
   await click('#bank-back');await click('#bank-submit');await click('#bank-cancel');
   assert.deepEqual(await read(()=>[localStorage[CLE_LOCALE],localStorage.getItem(RESET_COPY)]),[before,null]);
   await click('#bank-reset');await p.fill('#bank-amount',capital?'50,00':'0');
   if(!keep)await click('#bank-remove');
   await click('#bank-submit');await capture('review');
   assert.equal(await p.textContent('#bank-before'),'42,51 €');
   assert.match(await p.textContent('#bank-effect'),keep?/archiver.*1 tournoi/:/supprimer.*1 tournoi/);
   assert.ok(await read(()=>resetDialog.scrollWidth<=resetDialog.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1));
   if(width===1280){
    await read(()=>{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){
     if(k===RESET_COPY)throw Error('Espace insuffisant');return orig.call(this,k,v)
    }});
    await click('#bank-submit');await p.waitForSelector('#bank-error');
    assert.equal(await read(()=>localStorage[CLE_LOCALE]),before);
    // Utiliser un nouveau contexte JS après simulation de la panne.
    await reload();await tournois();await click('#bank-reset');await p.fill('#bank-amount','50');await click('#bank-submit');
   }
   await click('#bank-submit');await p.waitForSelector('#bank-dialog',{state:'hidden'});
   assert.deepEqual(await state(),[0,capital,capital===50?1:0,keep?1:0,0]);
   assert.deepEqual(await progress(),[2,'1-1',1,85]);
   assert.deepEqual(await read(()=>localCopy().data),JSON.parse(before));
   assert.deepEqual(await read(()=>replay(chrono()).pts),[capital]);
   if(keep){
    await click('[data-book=archive]');await capture('archive');
    assert.match(await p.textContent('#archive-rows'),/Ancienne main/);
    const download=p.waitForEvent('download');await click('#archive-csv');
    const csv=fs.readFileSync(await (await download).path(),'utf8');
    assert.match(csv,/Ancienne main/);assert.match(csv,/MiniRoll/);
    await click('[data-book=entries]');
   }else assert.ok(!await p.isVisible('[data-book=archive]'));
   await p.fill('#g','1');await click('[data-r=itm]');await click('#f-save');
   await p.waitForFunction(()=>list.length===1);await reload();
   assert.deepEqual(await state(),[1,capital+.75,capital===50?1:0,keep?1:0,1]);
   assert.deepEqual(await progress(),[2,'1-1',1,85]);
   await tournois();await click('[data-book=saves]');
   await p.locator('#sauv-list button').first().dblclick();await p.waitForFunction(()=>list.length===1&&list[0].id==='previous');
   assert.deepEqual(await state(),[1,42.51,0,0,1]);assert.deepEqual(await progress(),[2,'1-1',1,85]);
   console.log(width,capital,keep?'archive':'effacement','OK');await ctx.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
