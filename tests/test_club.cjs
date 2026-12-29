const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
const max=JSON.parse(read('script.js').match(/const capacitesClub = (.*);/)[1]);
assert.deepEqual(max,JSON.parse(read('supabase/club.sql').match(/limite:=\('(.*?)'/)[1]));
const {a,b}=vm.runInNewContext(read('jeux/commun/club/moteur.js')+read('jeux/commun/club/scene.js')+';({a:ArcadeClub,b:SceneClub})',{MathChess:require('../jeux/echecs/chess-engine.js')});
const c=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]||((...args)=>{for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),k)})});
for(const [id,n] of Object.entries(max)){
 const s=a.start(id,n);
 for(let t=0;t<1850&&s.win===null;t++){
  if(t%13===0)for(let i=0;i<n;i++)a.input(s,i,(t*37+i*21)%801,(t*7+i*19)%451);
  a.step(s);
  if(t%100===0)b.draw(c,s,n-1)
 }
 b.draw(c,s,0);assert.equal(s.players.length,n);
 if(!a.turns.includes(id)&&id!=='croquis')assert.notEqual(s.win,null,id)
}
let s=a.start('morpion',2);
for(let i=0;i<5;i++)a.input(s,i%2,270+Math.floor(i/2)*130,90+i%2*130);
assert.equal(s.win,0);
s=a.start('echecs',2);
for(const y of [350,250])a.input(s,0,425,y);
assert.equal(s.turn,1);
s=a.start('flotte',2);
for(let k=0;k<64;k++)if(s.fleets[1][k])a.input(s,0,225+k%8*50,50+(k>>3)*50);
assert.equal(s.win,0);
console.log('25 modes simulés à capacité maximale, dessins et coups vérifiés');
