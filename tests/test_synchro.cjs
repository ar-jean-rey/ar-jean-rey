const vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>require('node:fs').readFileSync(f,'utf8');
const src=read('portail/compte/progression.js');
const cloud=new Map();
function appareil(uid){
 const localStorage={getItem(k){return this[k]??null},setItem(k,v){this[k]=String(v)},removeItem(k){delete this[k]}};
 localStorage.setItem('sb-woxljspqzqtzzkkypxdd-auth-token',JSON.stringify({user:{id:uid}}));
 const db={from(){
  const where={};let write;
  return {eq(k,v){where[k]=v;return this},select(){return this},insert(row){write=row;return this},update(row){write=row;return this},
   async maybeSingle(){
    const k=uid+'.'+(write?.game||where.game),prev=cloud.get(k);
    if(write){
     assert.equal(write.user_id,uid);
     if(prev?.updated_at!==where.updated_at)return {data:null};
     cloud.set(k,structuredClone(write))
    }
    return {data:cloud.get(k)}
   }}
 }};
 const w={localStorage,sessionStorage:localStorage,db,navigator:{onLine:true},$:()=>({}),toast(){},confirm:()=>false,console};
 w.window=w;
 return vm.runInNewContext(read('profils.js').split('// Un lien direct')[0]+
  'const read=(k,v)=>JSON.parse(stockageJeux.getItem(k))??v,save=(k,v)=>stockageJeux.setItem(k,JSON.stringify(v)),jeuxChoisis=Object.keys(stockageJeux.donnees("aucun"));'+
  src.slice(src.indexOf('  const s = stockageJeux, uid'),src.indexOf('  function sauverPartie()'))+
  ';({s,restaurerJeu,jeuxChoisis,async envoyer(id){envoyerJeu(id);await envoi.get(id)}})',w)
}
(async()=>{
 const A=appareil('un'),B=appareil('un'),C=appareil('deux');
 const ids=vm.runInNewContext(read('jeux.js')+';GAMES.filter(g=>g.dossier).map(g=>g.dossier)');
 assert.equal(ids.length,50);
 for(const id of ids){
  const k='math.v71.progress.'+id;
  for(const d of [A,B,C])d.jeuxChoisis.push(id);
  A.s.setItem(k,'{"best":7}');
  await A.envoyer(id);await B.restaurerJeu(id);await C.restaurerJeu(id);
  assert.equal(B.s.getItem(k),'{"best":7}',id);assert.equal(C.s.getItem(k),null,id);
  B.s.setItem(k,'{"best":8}');await B.envoyer(id);
  assert.equal(cloud.get('un.'+id).snapshot[k],'{"best":8}');
 }
 console.log('50 jeux · transfert simulé entre deux appareils et isolation du second compte OK')
})().catch(e=>{console.error(e);process.exitCode=1});
