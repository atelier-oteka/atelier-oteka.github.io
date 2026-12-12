// Exécuter depuis la racine. Chromium isolé, sans carnet personnel.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve('index.html')).href;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.POKER_BROWSER});
 const errors=[];
 try{
  async function page(ctx){
   const p=await ctx.newPage();p.setDefaultTimeout(5000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.clock.install();await p.goto(url);
   await p.waitForFunction(()=>!document.querySelector('.app').inert&&!lectureBloquee);
   return p;
  }
  const p=await page(await b.newContext({viewport:{width:1280,height:720}}));
  const run=fn=>p.evaluate(fn),click=s=>p.click(s);
  await run(()=>{
   const now=new Date(),date=n=>localDay(new Date(now.getFullYear(),now.getMonth(),now.getDate()+n,12));
   const previous=list;
   for(const shift of [0,1,2]){
    list=[-2,-1,0].map((n,i)=>({id:String(i),date:date(n-shift),gain:0,buyin:.25,res:'out'}));
    render();
    for(const id of ['lim','side-lim','rules-summary']){
     if($(id).textContent.includes('Pause')!==(shift<2))throw Error('Pause '+id+shift);
    }
    if(shift<2&&(!$('reco-card').hidden||$('ladder').querySelector('.current')))throw Error('Conseil actif');
    go('tournois');if($('f-save').disabled)throw Error('Saisie bloquée');
   }
   list=previous;render();
  });
  console.log('06 Pause, saisie et reprise au surlendemain OK');
  await run(()=>{
   const s=SCEN[17],q=s.steps[0],expected=actionFor(prefPlan('mid','BB','shove',{shoveBB:8}),'Q8o');
   if(q[2][q[3]]!==expected||expected!=='Jeter')throw Error('Guide Q8o');
   const old={T:{...buildScenario(s,0),title:'Payer un tapis court — '+s.ctx,ans:0}};
   refreshScenarioMiss(old);
   if(old.T.opts[old.T.ans]!==expected)throw Error('Ancienne révision');
   const pots=[[1.5,6,10,10],[3.5,5.5],[1.5,8.5],[1.5,53.5],[3.5,12.5,29.1,67.9],[3.7,4.9],[1.5,41.5],[3.5],[8],[8.5],[4.9,8.1],[10.7],[5.9,13.7,13.7],[4.9,8.1,18.9],[7.1,7.1],[5.9,23.9],[1.5],[8.5],[3.5],[1.5,15],[3.7,4.9],[3.7],[4.5,13.5],[9.5,19,44.4],[5.9,23.2],[10.7,15.5],[1.5],[5,8],[101.5],[4.5,4.5]];
   let steps=0;
   SCEN.forEach((s,i)=>{
    const start=Number(s.ctx.match(/(\d+) BB/)[1]);
    let prev;
    s.steps.forEach((_,k)=>{
     const t=buildScenario(s,k,true);steps++;
     if(t.pot!==pots[i][k])throw Error('Pot '+i+'/'+k);
     let chips=0,stacks=0;
     for(const a of t.seats){
      if(a.stack<a.bet)throw Error('Tapis '+i);
      stacks+=STACKS[i]?.[a.p]??start;
      chips+=a.stack-a.bet+(t.board.length?a.bet:0);
     }
     if(Math.abs(chips+t.pot-stacks)>1e-6)throw Error('Conservation '+i+'/'+k);
     if(prev?.board.length&&t.board.length){
      if(prev.board.length===t.board.length&&prev.pot!==t.pot)throw Error('Même rue');
      for(const [j,a] of t.seats.entries()){
       const spent=prev.seats[j].stack-a.stack;
       if(spent<0||t.board.length>prev.board.length&&spent+1e-6<prev.seats[j].bet)throw Error('Mise perdue '+i);
      }
     }
     prev=t;
    });
   });
   if(steps!==57)throw Error('Étapes');
  });
  console.log('07/08 Guide, anciennes erreurs, 30 scénarios et 57 bilans de jetons OK');
  await run(()=>go('ecole',L.length));
  await click('#qz .opts button');
  const quiz=()=>run(()=>$('qz').innerHTML);
  const first=await quiz();
  await run(()=>{go('stats');go('ecole');show(0);show(L.length)});
  assert.equal(await quiz(),first);
  await click('#qz .again');assert.equal(await p.locator('#qz [data-done]').count(),0);
  await run(()=>{for(const opts of $('qz').querySelectorAll('.opts'))opts.querySelector('button').click()});
  const completed=await quiz();
  await run(()=>{go('accueil');go('ecole')});assert.equal(await quiz(),completed);
  assert.match(await p.textContent('#qz .score'),/\/20/);
  await click('#qz .again');assert.equal(await p.locator('#qz [data-done]').count(),0);
  console.log('09 Quiz final, réponses, score, abandon et nouveau tirage OK');
  await run(()=>{go('ecole',0);$('ecole-tabs').querySelector('[data-p=exos]').click()});
  const chrono=async val=>{
   await run(()=>go('entrainement'));await p.selectOption('#t-chrono',val);await run(()=>go('ecole'));
  };
  const tally=()=>run(()=>Object.keys(GEN).reduce(([n,t],m)=>[n+(tstats[m]?.tot||0),t+(tstats[m]?.timed||0)],[0,0]));
  const question=await p.textContent('#e-box .opts');
  await chrono('0');await p.clock.runFor(12000);
  assert.equal(await p.textContent('#e-box .opts'),question);
  assert.equal(await p.isVisible('#e-box .trow'),false);
  assert.deepEqual(await tally(),[0,0]);await click('#e-box .opts button');
  assert.deepEqual(await tally(),[1,0]);await click('#e-box .nx');await chrono('7');
  assert.equal(await p.isVisible('#e-box .trow'),true);await p.clock.runFor(8000);
  assert.match(await p.textContent('#e-box .exp'),/Temps écoulé/);
  assert.deepEqual(await tally(),[2,1]);
  console.log('10 Chrono dans les deux sens et statistiques distinctes OK');
  const ctx=await b.newContext(),a=await page(ctx),z=await page(ctx);
  await Promise.all([[a,'1.25'],[z,'2.50']].map(async([win,fee])=>{
   await win.evaluate(()=>go('tournois'));await win.fill('#b',fee);
   await win.click('#f-save');await win.evaluate(()=>db.attendre());
  }));
  await a.reload();await a.waitForFunction(()=>list.length===2);
  assert.deepEqual(await a.evaluate(()=>list.map(r=>r.buyin).sort()),[1.25,2.5]);
  await z.reload();await z.waitForFunction(()=>list.length===2);
  const id=await a.evaluate(()=>list[0].id);
  for(const win of [a,z])await win.evaluate(id=>{go('tournois');editSession(list.find(r=>r.id===id))},id);
  await a.fill('#n','1er');await a.click('#f-save');await a.evaluate(()=>db.attendre());
  await z.fill('#n','2e');await z.click('#f-save');await z.waitForSelector('#local-conflict');
  assert.equal(await a.evaluate(id=>JSON.parse(localStorage.getItem(CLE_LOCALE)).sessions[id].note,id),'1er');
  console.log('11 Deux ajouts concurrents préservés et modification conflictuelle bloquée OK');
  await run(()=>go('tournois'));
  for(const how of ['prize','zero']){
   await click('#res [data-r=win]');await click('#f-save');assert.ok(await p.isVisible('#win-check'));
   await click('#win-edit');assert.equal(await p.isVisible('#win-check'),false);
   await click('#f-save');await click('#win-'+how);await run(()=>db.attendre());
  }
  assert.deepEqual(await run(()=>[list.length,list.filter(x=>x.nonCash).length,$('k-itm').textContent,$('k-ft').textContent,replay(chrono()).br]),[2,1,'100 %','2',34.01]);
  assert.match(await p.textContent('#rows'),/Lot non monétaire/);
  console.log('12 Victoire, confirmation, lot, solde, ITM et tables finales OK');
  await run(()=>{go('ecole',0);$('tr').querySelector('button').click();$('tr').querySelector('[data-a=n]').click();window.currentHand=$('tr').querySelector('.cards')});
  await p.clock.runFor(1700);
  assert.ok(await run(()=>currentHand.isConnected));
  await run(()=>{$('tr').querySelector('button').click();go('regles')});await p.clock.runFor(1700);
  assert.ok(await run(()=>currentHand.isConnected));
  console.log('13 Passage manuel et sortie sans double saut OK');
  await run(()=>{
   go('ecole',1);$('c2').value=BB_DEFENSE;$('c2').onchange();
   const cells=$('c2-g').querySelectorAll('[title]');
   if(cells.length!==169)throw Error('Grille');
   let raises=0;
   for(const cell of cells){
    const action=actionFor(prefPlan('deep','BB','open',{opener:'BTN'}),cell.title);
    if(action.startsWith('3-bet'))raises++;
    cell.click();
    if(!$('c2-d').textContent.endsWith(action)||cell.classList.contains('in')!==(action!=='Jeter'))throw Error(cell.title);
   }
   if(raises!==10)throw Error('3-bet');
   const pct=(1.2/4.9*100).toFixed(2).replace('.',',');
   if(!$('lesson').textContent.includes(pct+' %')||!$('lesson').textContent.includes('Sans ante'))throw Error('Cote brute');
  });
  console.log('14/15 169 cases, 10 relances et cote de 24,49 % OK');
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
