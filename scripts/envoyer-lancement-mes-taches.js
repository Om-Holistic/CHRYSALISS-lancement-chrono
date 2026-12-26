// Recopie le décompte de Chrono dans l'encart « Lancement » de Mes tâches.
// Usage : node scripts/envoyer-lancement-mes-taches.js            (envoie)
//         node scripts/envoyer-lancement-mes-taches.js --essai    (affiche seulement)
// La clé x-cle est ajoutée par l'environnement cloud « Mes tâches » : ne jamais la mettre ici.
const {chromium}=require('playwright');const path=require('path');
const API='https://mes-taches-karine.fly.dev/api/lancement';
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+path.resolve(__dirname,'..','index.html'));await p.waitForTimeout(500);
const d=await p.evaluate(()=>{const t=document.body.innerText;const md=x=>x.replace(/<b>(.*?)<\/b>/g,'**$1**').replace(/<[^>]+>/g,'');
const mois=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const pv=/prête vers le \S+ (\d+)(?:er)? (\S+?),/.exec(t);const an=mois.indexOf(pv[2])<6?2027:2026;
const pretVers=an+'-'+String(mois.indexOf(pv[2])+1).padStart(2,'0')+'-'+pv[1].padStart(2,'0');
const z=[...t.matchAll(/\n([^\n]+)\n(?:(\d+) réalisées sur (\d+)|(\d+) tâches)\n([\d ]+) h/g)].map(m=>({nom:m[1],faites:m[2]?+m[2]:0,total:+(m[3]||m[4]),resteH:+m[5].trim()}));
const r=reports[0],w=workdays.find(x=>x[0]===r.day);const ml=(/(\d+) mises? en ligne/.exec(r.badge)||[])[0];
return {lancement:'2027-01-11',pretVers,pastille:(/\n(Serré|Dans les temps|En retard)\n/.exec(t)||[])[1]||'',pctFait:+/(\d+) % fait/.exec(t)[1],resteH:+/reste (\d+) h/.exec(t)[1],
rythme:(/à votre rythme \(([^)]+)\)/.exec(t)||[])[1]||'',tempsPasse:'≈ '+/Temps passé ≈ (.+?) depuis/.exec(t)[1].trim()+' depuis le 20/11',
hier:[ml,w?String(w[1]).replace('.',',')+' h de travail':''].filter(Boolean).join(' · '),
comptesRendus:reports.slice(0,14).map(r=>({jour:r.day,titre:r.title.replace('Compte-rendu du ','').replace(/^./,c=>c.toUpperCase()),sousTitre:r.badge,texte:md(r.lead)})),chantier:z}});
await b.close();
if(process.argv.includes('--essai')){console.log(JSON.stringify(d,null,1));return}
// curl passe par le proxy de l'environnement, qui ajoute la clé (fetch de Node ne le fait pas).
const {execFileSync}=require('child_process');
const curl=(a,input)=>{const o=execFileSync('curl',['-s','-w','\n%{http_code}',...a],{encoding:'utf8',input}).trimEnd().split('\n');const code=o.pop();return {code,body:o.join('\n')}};
const g=curl([API]);const v=g.code==='200'?JSON.parse(g.body)._v:undefined;
const r=curl(['-X','PUT','-H','content-type: application/json','--data-binary','@-',API],JSON.stringify(v?{...d,ifVersion:v}:d));
console.log(r.code,r.body.slice(0,120));if(!/^20/.test(r.code))process.exit(1);
// Liste de suivi des décisions Refit du 26/12 (même envoi, deux fois par jour).
require("./envoyer-suivi-refit.js")})();
