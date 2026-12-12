// Captures du lecteur de séance (écran « Série terminée »), serveur de test local, mode étude.
import {randomUUID} from "node:crypto";import {mkdtempSync,rmSync,mkdirSync,renameSync} from "node:fs";import {tmpdir} from "node:os";import {join} from "node:path";
import {chromium,devices} from "playwright";
import {initializeDatabase} from "./database/database.mjs";import {createClientTestApplicationServer} from "./client-server.mjs";
const out=process.argv[2]||'captures';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),"chr-lecteur-"));const db=join(dir,"t.sqlite");let server,browser;
try{
 await initializeDatabase({path:db});
 server=createClientTestApplicationServer({databasePath:db,testTokens:{reader:{subject:"test:captures",profileId:randomUUID(),roles:["client"]}}});
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const base=`http://127.0.0.1:${server.address().port}`;
 browser=await chromium.launch({channel:'chrome'});
 const ctx=await browser.newContext({...devices['iPhone 13'],timezoneId:'Europe/Paris',extraHTTPHeaders:{"x-refit-test-session":"reader"}});
 const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERREUR',e.message));
 await p.addInitScript(()=>{Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{speak(){},cancel(){},resume(){}}});});
 await p.goto(`${base}/screen-models/test-seance-v5.html?session=refit-abc-a-n2&version=halteres&programme=refit&occurrence=00000000-0000-4000-8000-000000000001&mode=abc_demarrage&demo=etude`,{waitUntil:"networkidle"});
 const order=['start','equipment-ready','exercise-known','warmup-next','continue','start-set','sub-rest','result-submit'];
 const seen=new Set();
 for(let i=0;i<600;i++){
  // Écran de fin de série ?
  const result=await p.locator('[data-slot="result-submit"]').isVisible().catch(()=>false);
  if(result){
   const last=!(await p.locator('[data-slot="effort-reserve"]').isHidden());
   const name=await p.evaluate(()=>['exercise-title','title','round','step-label'].map(k=>document.querySelector(`[data-slot="${k}"]`)?.textContent?.trim()).filter(Boolean).join(' | ').slice(0,90));
   console.log('fin de série',i,'dernière :',last,'·',name);
   const ex=name.split(' | ')[0];
   if(!last){await p.screenshot({path:out+'/_avant-'+Buffer.from(ex).toString('hex').slice(0,40)+'.png',fullPage:true});seen.add(ex);}
   else if(seen.has(ex)){await p.screenshot({path:out+'/serie-terminee-derniere.png',fullPage:true});
     renameSync(out+'/_avant-'+Buffer.from(ex).toString('hex').slice(0,40)+'.png',out+'/serie-terminee-avant-derniere.png');
     console.log('exercice :',ex,'· débordement horizontal :',await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth));
     console.log('effort visible :',await p.locator('[data-slot="effort-reserve"]').isVisible(),'· bouton Continuer dans l’écran :',await p.locator('[data-slot="result-submit"]').evaluate(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight;}));
     break;}
   console.log('   répétitions affichées :',(await p.locator('[data-slot="result-reps"]').textContent())?.trim());await p.locator('[data-slot="result-submit"]').click();await p.waitForTimeout(500);continue;
  }
  let clicked=false;
  const start=p.locator('[data-action="start-set"]:visible');if(await start.count()){const moyen=p.locator('button:visible',{hasText:'Moyen'}).first();if(await moyen.count())await moyen.click().catch(()=>{});await p.waitForTimeout(200);}
  for(const a of order){const l=a==='result-submit'?null:p.locator(`[data-action="${a}"]:visible`).first();if(l&&await l.count()){await l.click().catch(()=>{});clicked=a;break;}}
  if(false)console.log(i,'clic',clicked,'· boutons visibles :',JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled).map(b=>(b.dataset.action||'')+':'+b.textContent.trim().slice(0,25)))));
  await p.evaluate(()=>document.querySelectorAll('video').forEach(v=>{v.muted=true;v.playbackRate=8;}));
  if(!clicked){await p.waitForTimeout(1500);}else await p.waitForTimeout(300);
 }
}finally{await browser?.close();if(server)await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true});}
console.log('OK');
