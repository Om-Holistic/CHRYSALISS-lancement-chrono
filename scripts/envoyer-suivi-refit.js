// Met à jour, dans Mes tâches, la liste « Refit en 25 semaines : où on en est ».
// La liste est dans suivi/refit-25-semaines.json. L'état de chaque ligne est lu dans Chrono
// (champ « chrono » = début du nom de la tâche) ou dans Mes tâches (champ « mesTaches » = identifiant).
// Usage : node scripts/envoyer-suivi-refit.js [--essai]
// Lancé aussi par envoyer-lancement-mes-taches.js. La clé est ajoutée par l'environnement.
const fs=require('fs'),path=require('path');const {execFileSync}=require('child_process');
const API='https://mes-taches-karine.fly.dev/api/taches/';
const curl=(a,input)=>{const o=execFileSync('curl',['-s','-w','\n%{http_code}',...a],{encoding:'utf8',input}).trimEnd().split('\n');const code=o.pop();return {code,body:o.join('\n')}};
const lire=id=>{const r=curl([API+id]);if(r.code==='404')return null;if(r.code!=='200')throw new Error('Mes tâches '+id+' : '+r.code);return JSON.parse(r.body)};
const racine=path.resolve(__dirname,'..');
const suivi=JSON.parse(fs.readFileSync(path.join(racine,'suivi/refit-25-semaines.json'),'utf8'));
const lignes=fs.readFileSync(path.join(racine,'index.html'),'utf8').split('\n');
const FAIT='✅ Fait',COURS='🔵 En cours',AFAIRE='⚪ À faire',AVOUS='🔴 À vous';
function etat(t){
  if(t.mesTaches){const d=lire(t.mesTaches);if(!d)throw new Error('Tâche absente : '+t.mesTaches);if(d.etat==='vert'||d.fait||d.archive)return FAIT;return d.etat==='bleu'?COURS:AVOUS}
  const l=lignes.filter(x=>x.startsWith(t.chrono)&&x.includes('|'));
  if(l.length!==1)throw new Error(l.length+' lignes Chrono pour « '+t.chrono+' »');
  const [,,st,,,clos]=l[0].split('|');
  return st==='d'||clos?FAIT:st==='p'?AVOUS:st==='w'?COURS:AFAIRE}
const faites=suivi.taches.map(t=>({...t,etat:etat(t)}));
const nb=(a,e)=>a.filter(t=>t.etat===e).length;
const avant=faites.filter(t=>t.groupe==='avant'),apres=faites.filter(t=>t.groupe==='apres');
const bilan=a=>`${nb(a,FAIT)} sur ${a.length} faites · ${nb(a,COURS)} en cours`;
// Une liste plutôt qu'un tableau : sur iPhone, les colonnes « Pour quand » et « État » sortaient de l'écran.
const ordre=[AVOUS,COURS,AFAIRE,FAIT];
const liste=a=>({t:'liste',items:[...a].sort((x,y)=>ordre.indexOf(x.etat)-ordre.indexOf(y.etat)).map(t=>`${t.etat.split(' ')[0]} ${t.quoi} — ${t.qui} · ${t.quand}`)});
const maj=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date()).replace(/(\d\d\/\d\d).*?(\d\d):(\d\d)/,'$1 à $2 h $3');
const matiere=[
 {t:'texte',x:`Mis à jour le ${maj}. Avant le 11 janvier : ${bilan(avant)}. Ensuite : ${bilan(apres)}. Cette liste se met à jour deux fois par jour, vous n'avez rien à cocher.`},
 {t:'texte',x:'🔴 À vous · 🔵 En cours chez Claude · ⚪ À faire · ✅ Fait'},
 {t:'titre',x:`À finir avant le 11 janvier (${nb(avant,FAIT)}/${avant.length})`},liste(avant),
 {t:'titre',x:`Peut attendre après l'ouverture (${nb(apres,FAIT)}/${apres.length})`},liste(apres)];
if(process.argv.includes('--essai')){console.log(JSON.stringify(matiere,null,1));return}
const ancien=lire(suivi.tache);
const champs={matiere,quand:`Avant le 11/01 : ${bilan(avant)}`};
const r=ancien?curl(['-X','PATCH','-H','content-type: application/json','--data-binary','@-',API+suivi.tache],JSON.stringify({...champs,ifVersion:ancien._v}))
 :curl(['-X','PUT','-H','content-type: application/json','--data-binary','@-',API+suivi.tache],JSON.stringify({source:'chrysalis',etat:'bleu',titre:'Refit en 25 semaines : où on en est',categorie:'programme-refit',echeance:'11 janvier',echanges:[],envoi:null,ordre:1,ref:'dépôt chrono, suivi/refit-25-semaines.json',...champs}));
console.log('suivi Refit',r.code);if(!/^20/.test(r.code)){console.error(r.body.slice(0,300));process.exit(1)}
