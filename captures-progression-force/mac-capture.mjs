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
const assid='Ton assiduité';
await go('force');
if(await foldOpen(assid)){await clickFold(assid);await p.waitForTimeout(300);}
console.log('assiduité ouverte (capture 1) :',await foldOpen(assid));
await p.screenshot({path:out+'/force-haut-assiduite-fermee.png'});
await clickFold(assid);await p.waitForTimeout(400);console.log('assiduité ouverte (capture 2) :',await foldOpen(assid));
await p.screenshot({path:out+'/force-assiduite-ouverte.png'});
// Le vrai hub Suivi, pour voir l'icône Force parmi les autres tuiles.
await p.goto('http://localhost:8767/screen-models/evolution.html?utilisatrice='+id);await p.waitForTimeout(2500);
console.log('tuiles du hub :',JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('[data-client-hub="evolution"] a, [data-client-hub="evolution"] button')].map(a=>a.textContent.trim()).filter(Boolean))));
await p.screenshot({path:out+'/hub-suivi.png',fullPage:true});
// Icône Force à la taille d'une tuile, à côté de trois vraies icônes de tuiles du Suivi.
const size=await p.evaluate(()=>{const img=document.querySelector('[data-client-hub="evolution"] img');return img?Math.round(img.getBoundingClientRect().width):56;});
console.log('taille d’icône de tuile (px) :',size);
const tiles=await p.evaluate(()=>['Mesures corporelles','Activité physique','Sommeil'].map(n=>{const a=[...document.querySelectorAll('[data-client-hub="evolution"] a, [data-client-hub="evolution"] button')].find(a=>a.textContent.trim().startsWith(n));return [n,a?.querySelector('img')?.getAttribute('src')||''];}));
console.log('icônes des tuiles :',JSON.stringify(tiles));
await p.setContent(`<body style="margin:0;background:#F4F0F4;font:600 13px system-ui;color:#342E2A"><div style="display:flex;gap:22px;padding:28px 18px;justify-content:center">${[['Force','/media/follow-up-icons/v1/force.png'],...tiles].map(([n,src])=>`<div style="text-align:center;width:72px"><img src="${new URL(src,'http://localhost:8767/screen-models/').href}" style="width:${size}px;height:${size}px;object-fit:contain;display:block;margin:0 auto 8px"><div>${n}</div></div>`).join('')}</div></body>`);
await p.waitForTimeout(800);
await p.screenshot({path:out+'/icone-force-taille-tuile.png',clip:{x:0,y:0,width:390,height:150}});
await b.close();server.close();console.log('OK');
