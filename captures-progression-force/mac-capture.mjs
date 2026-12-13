// Captures iPhone du Suivi Renforcement avec les vrais composants (à lancer à la racine du worktree, paquets installés).
import {createServer} from 'node:http';import {readFileSync,existsSync,statSync,mkdirSync} from 'node:fs';import {extname,join,resolve} from 'node:path';
import {chromium,devices} from 'playwright';
import {publicFilesFor} from './public-files.mjs';
const files=publicFilesFor(),root=process.cwd(),history={"plannedPerWeek":3,"realisations":[{"startedAt":"2026-11-17T09:00:00Z","status":"terminee","sets":[{"exerciseId":"squat","variantId":null,"exerciseName":"Squat gobelet","prescriptionExerciseId":"p-b1-r2-squat","status":"terminee","unit":"kg","load":4,"repetitions":10},{"exerciseId":"row","variantId":null,"exerciseName":"Rowing à l’élastique","prescriptionExerciseId":"p-b1-r2-row","status":"terminee","resistance":"Moyenne","repetitions":8},{"exerciseId":"press","variantId":null,"exerciseName":"Développé au sol","prescriptionExerciseId":"p-b1-r2-floor-press","status":"terminee","unit":"kg","load":4,"repetitions":10},{"exerciseId":"plank","variantId":null,"exerciseName":"Planche","prescriptionExerciseId":"p-b1-r2-pallof","status":"terminee","durationSeconds":25},{"exerciseId":"rdl","variantId":null,"exerciseName":"Soulevé de terre","prescriptionExerciseId":"p-b1-r2-rdl","status":"terminee","unit":"kg","load":6,"repetitions":10}]},{"startedAt":"2026-12-01T09:00:00Z","status":"terminee","sets":[{"exerciseId":"squat","variantId":null,"exerciseName":"Squat gobelet","prescriptionExerciseId":"p-b1-r2-squat","status":"terminee","unit":"kg","load":6,"repetitions":10},{"exerciseId":"row","variantId":null,"exerciseName":"Rowing à l’élastique","prescriptionExerciseId":"p-b1-r2-row","status":"terminee","resistance":"Moyenne","repetitions":10},{"exerciseId":"press","variantId":null,"exerciseName":"Développé au sol","prescriptionExerciseId":"p-b1-r2-floor-press","status":"terminee","unit":"kg","load":4,"repetitions":12},{"exerciseId":"plank","variantId":null,"exerciseName":"Planche","prescriptionExerciseId":"p-b1-r2-pallof","status":"terminee","durationSeconds":30},{"exerciseId":"rdl","variantId":null,"exerciseName":"Soulevé de terre","prescriptionExerciseId":"p-b1-r2-rdl","status":"terminee","unit":"kg","load":6,"repetitions":12}]},{"startedAt":"2026-12-08T09:00:00Z","status":"terminee","sets":[{"exerciseId":"squat","variantId":null,"exerciseName":"Squat gobelet","prescriptionExerciseId":"p-b1-r2-squat","status":"terminee","unit":"kg","load":6,"repetitions":12},{"exerciseId":"row","variantId":null,"exerciseName":"Rowing à l’élastique","prescriptionExerciseId":"p-b1-r2-row","status":"terminee","resistance":"Forte","repetitions":10},{"exerciseId":"press","variantId":null,"exerciseName":"Développé au sol","prescriptionExerciseId":"p-b1-r2-floor-press","status":"terminee","unit":"kg","load":5,"repetitions":10},{"exerciseId":"plank","variantId":null,"exerciseName":"Planche","prescriptionExerciseId":"p-b1-r2-pallof","status":"terminee","durationSeconds":30},{"exerciseId":"rdl","variantId":null,"exerciseName":"Soulevé de terre","prescriptionExerciseId":"p-b1-r2-rdl","status":"terminee","unit":"kg","load":7,"repetitions":12}]}]};
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json','.jpg':'image/jpeg'};
const server=createServer((q,r)=>{const u=new URL(q.url,'http://x');
 if(u.pathname.includes('/renforcement/historique')){r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify(history));}
 if(u.pathname.endsWith('/mesures')&&u.searchParams.get('from')){r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify({weights:[{day:'2026-11-17',weightKg:68.4},{day:'2026-12-10',weightKg:68.1}],measurements:{first:{day:'2026-11-16',waistCm:92,thighCm:55},latest:{day:'2026-12-07',waistCm:90,thighCm:55.5},history:[]}}));}
 if(u.pathname.startsWith('/api/')){r.writeHead(200,{'content-type':'application/json'});return r.end('{}');}
 const p=files[u.pathname]?resolve(root,files[u.pathname]):join(root,'static',decodeURIComponent(u.pathname));
 if(existsSync(p)&&statSync(p).isFile()){r.writeHead(200,{'content-type':types[extname(p)]||'application/octet-stream'});return r.end(readFileSync(p));}
 r.writeHead(404);r.end('');});
await new Promise(s=>server.listen(8767,s));
const out=process.argv[2]||'captures';mkdirSync(out,{recursive:true});
const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],timezoneId:'Europe/Paris'});const p=await c.newPage();
p.on('pageerror',e=>console.log('ERREUR',e.message));
const id='11111111-1111-4111-8111-111111111111';
// Défilement : la page défile dans un conteneur, pas dans la fenêtre ; on cherche donc le parent qui défile.
const scrollToTitle=t=>p.evaluate(t=>{const h=[...document.querySelectorAll('h2')].find(h=>h.textContent.trim()===t);if(!h)return false;h.scrollIntoView({block:'start'});let e=h.parentElement;while(e&&!(e.scrollHeight>e.clientHeight&&/(auto|scroll)/.test(getComputedStyle(e).overflowY)))e=e.parentElement;(e||document.scrollingElement).scrollBy(0,-330);return true;},t);
const foldOpen=t=>p.evaluate(t=>{const h=[...document.querySelectorAll('h2')].find(h=>h.textContent.trim()===t);return h?.closest('details')?.open??null;},t);
const clickFold=t=>p.evaluate(t=>{const h=[...document.querySelectorAll('h2')].find(h=>h.textContent.trim()===t);h?.closest('details')?.querySelector('summary')?.click();},t);
const go=async domaine=>{await p.goto('http://localhost:8767/screen-models/suivi-domaine.html?domaine='+domaine+'&utilisatrice='+id);await p.waitForTimeout(2500);};
// Hub Suivi défilé jusqu'à la tuile Force, menu latéral avec la rubrique Suivi dépliée, puis haut du Suivi Force.
await p.goto('http://localhost:8767/screen-models/evolution.html?utilisatrice='+id);await p.waitForTimeout(2500);
const tileSel='[data-client-hub="evolution"] a, [data-client-hub="evolution"] button';
await p.evaluate(s=>{const a=[...document.querySelectorAll(s)].find(a=>a.textContent.trim().startsWith('Force'));a?.scrollIntoView({block:'center'});},tileSel);await p.waitForTimeout(400);
console.log('tailles des icônes de tuiles :',JSON.stringify(await p.evaluate(s=>[...document.querySelectorAll(s)].map(a=>{const i=a.querySelector('img');if(!i)return null;const r=i.getBoundingClientRect();return [a.textContent.trim().slice(0,14),Math.round(r.width),Math.round(r.height),i.naturalWidth+'x'+i.naturalHeight];}).filter(Boolean),tileSel)));
await p.screenshot({path:out+'/hub-suivi-force.png'});
await p.evaluate(()=>window.scrollTo(0,0));
const trig=p.locator('.chr-app-menu-trigger').first();
if(await trig.count()){await trig.click();await p.waitForTimeout(600);
 const items=await p.evaluate(()=>[...document.querySelectorAll('.chr-app-menu-domain-toggle,[data-domain-toggle]')].map(b=>b.closest('li,div')?.textContent.trim().slice(0,30)));console.log('rubriques du menu :',JSON.stringify(items));
 const suivi=p.locator('[data-domain-toggle]').filter({has:p.locator('xpath=..')}).locator('xpath=.').nth(0);
 const ok=await p.evaluate(()=>{const t=[...document.querySelectorAll('[data-domain-toggle]')].find(b=>(b.closest('li')||b.parentElement).textContent.includes('Suivi'));if(!t)return false;if(t.getAttribute('aria-expanded')!=='true')t.click();(t.closest('li')||t.parentElement).scrollIntoView({block:'start'});return true;});
 await p.waitForTimeout(600);console.log('rubrique Suivi dépliée :',ok);
 console.log('Force dans le menu :',await p.evaluate(()=>[...document.querySelectorAll('.chr-app-menu a, nav a, [role="dialog"] a')].some(a=>a.textContent.trim().startsWith('Force'))));
 await p.screenshot({path:out+'/menu-suivi.png'});
}else console.log('ERREUR bouton du menu introuvable');
await p.goto('http://localhost:8767/screen-models/suivi-force.html?domaine=force&utilisatrice='+id);await p.waitForTimeout(2500);
await p.screenshot({path:out+'/force-haut.png'});
await b.close();server.close();console.log('OK');
