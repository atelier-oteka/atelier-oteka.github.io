// Exécuter depuis la racine du projet. Données fictives, même origine que WebView2.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.POKER_BROWSER});
 try{
  const ctx=await browser.newContext(),errors=[];
  const old=()=>({sessions:{old:{date:'2025-01-01',type:'MiniRoll',buyin:2,gain:6,res:'itm'}},progress:{}});
  let data=old(),refuse=false;
  await ctx.route('**/*',route=>{
   const req=route.request(),u=new URL(req.url()).pathname;
   if(u==='/index.html')return route.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync('index.html')});
   if(u==='/api/donnees'){
    if(req.method()==='PUT'){
     if(refuse)return route.fulfill({status:500});
     data=req.postDataJSON();
    }
    return route.fulfill({json:data});
   }
   if(u==='/api/sauvegardes')return route.fulfill({json:[]});
   if(u==='/api/restaurer'){data=old();return route.fulfill({json:{}})}
   return route.abort();
  });
  let p;
  async function open(){
   if(p)await p.close();
   p=await ctx.newPage();
   p.setDefaultTimeout(5000);
   p.on('pageerror',err=>errors.push(err.message));
   await p.goto('https://127.0.0.1/index.html');
   await ready();
  }
  async function ready(){
   await p.waitForFunction(()=>!document.querySelector('.app').inert&&!!db&&!lectureBloquee);
  }
  const run=f=>p.evaluate(f),flush=()=>run(()=>db.attendre());
  const decide=()=>run(()=>{go('entrainement');$('t-box').querySelector('.acts button').click()});
  await open();
  refuse=true;
  await decide();
  await p.waitForSelector('#progress-error');
  await open();
  await p.waitForSelector('#progress-error');
  assert.equal(await run(()=>prog().recent.length),1);
  refuse=false;
  await p.click('#retry-progress');
  await p.waitForSelector('#progress-error',{state:'hidden'});
  await open();
  assert.equal(data.progress.ecole.entrainement._prog.recent.length,1);
  assert.equal(await run(()=>prog().recent.length),1);
  // Deux décisions rapprochées pendant une panne, puis reprise automatique.
  refuse=true;
  await run(()=>{for(let i=0;i<2;i++){logDecision('pre-open',true,700);store.set('entrainement',tstats)}});
  await p.waitForSelector('#progress-error');
  refuse=false;await open();await flush();
  assert.equal(data.progress.ecole.entrainement._prog.recent.length,3);
  // Retour volontaire à une ancienne copie en présence d'une tentative en attente.
  refuse=true;await decide();await p.waitForSelector('#progress-error');
  const reload=p.waitForEvent('load');
  await run(()=>{restaurerCopie('ancienne.json')});await reload;await ready();
  refuse=false;await open();
  assert.deepEqual(await run(()=>[prog().recent.length,localStorage.getItem(PENDING_KEY)]),[0,null]);
  assert.deepEqual(data.progress,{});
  console.log('02 : panne, réouverture, réessai, reprise et restauration sans fusion OK');

  await run(()=>go('tournois'));
  const edit='[aria-label="Modifier"]',del='[aria-label="Supprimer"]';
  await p.fill('#m','Brouillon');
  const form=()=>run(()=>['d','h','t','b','g','n','m'].map(k=>$(k).value).concat(resVal));
  const initial=await form();
  for(const end of ['#f-cancel','#f-save']){
   await p.click('#rows '+edit);
   assert.equal((await form())[0],'2025-01-01');
   await p.click(end);await flush();
   assert.deepEqual(await form(),initial);
  }
  console.log('05 : saisie et date rétablies après annulation et modification OK');
  await p.click('#rows '+edit);
  await p.click('#rows '+del);
  refuse=true;await p.click('#rows '+del);await flush();
  assert.deepEqual(await run(()=>[editId,$('g').value]),['old','6']);
  refuse=false;await p.click('#rows '+del);await flush();
  assert.deepEqual(await run(()=>[editId,list.length,$('f-save').textContent]),[null,0,'Enregistrer le tournoi']);
  assert.deepEqual(await form(),initial);
  assert.equal(await run(async()=>{
   try{await db.doc('sessions/old').set({date:'2025-01-01',gain:6,buyin:2},true);return false}
   catch{return true}
  }),true);
  await open();
  assert.deepEqual(data.sessions,{});
  assert.equal(await run(()=>replay(chrono()).br),34.51);
  console.log('03 : saisie conservée si échec, suppression définitive et solde vérifié OK');

  async function complete(show){
   await run(()=>{go('entrainement');$('t-modes').querySelector('[data-m=eval]').click()});
   await run(()=>{
    const box=$('t-box');
    for(let i=0;i<20;i++){
     box.querySelector('.acts button').click();
     if(i<19)box.querySelector('.nx').click();
    }
   });
   if(show){
    await run(()=>{const nx=$('t-box').querySelector('.nx');nx.click();nx.click()});
    assert.ok(await p.isVisible('#t-box .evalres'));
   }
   await flush();await open();
   const n=show?2:1;
   assert.deepEqual(await run(()=>[prog().evals.length,tstats.eval.tot,prog().evals.at(-1).tot]),[n,n*20,20]);
  }
  await complete(false);await complete(true);
  console.log('04 : 20 réponses sans ouvrir le résultat, puis double clic sans doublon OK');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
