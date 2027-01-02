const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const nop=()=>{};
function element(){
 return {children:[],append(x){this.children.push(x)},focus:nop,style:{},classList:{contains:()=>false,toggle:nop,remove:nop},setAttribute:nop,addEventListener:nop,getContext:()=>new Proxy({},{get:()=>nop})}
}
const common='jeux/commun/club/';
let nb=0,commands=0,clubs=0;
for(const id of fs.readdirSync('jeux')){
 const page='jeux/'+id+'/index.html';
 if(!fs.existsSync(page))continue;
 nb++;
 const html=read(page);
 if(!html.includes('/club/partie.js'))continue;
 clubs++;
 const nodes={},root={prepend:nop,classList:element().classList,querySelector(q){return nodes[q]??=element()}};
 let conf,actions;
 const ctx={AbortController,document:{getElementById:nop,title:id,body:element(),createElement:element,addEventListener:nop},cancelAnimationFrame:nop,requestAnimationFrame:nop,addEventListener:nop,performance,
  MathV7:{register(c,m,a){conf=c;actions=a},isTest:()=>true},stockageJeux:{getItem:()=>null},objectifsJeux:{},confortJeu:{reg:{repos:true}},guidesJeux:{[id]:['But','Commande']}};
 ctx.window=ctx.parent=ctx;
 vm.createContext(ctx);
 const files=html.includes('disciplines.js')?['disciplines','moteur','partie']:['moteur','partie'];
 vm.runInContext(files.map(f=>read(common+f+'.js')).join('\n')+'\nconst SceneClub={draw(){}};',ctx);
 ctx.root=root;ctx.id=id;
 const game=vm.runInContext("partieClub(root,id,{})",ctx);
 assert(conf.actions.length>=3,id);
 assert.throws(()=>actions.victoire(),/manche/);
 const jouer=nodes.footer.children.find(b=>b.textContent===(id==='croquis'?'Sur cet écran':'Jouer'));
 jouer.onclick();
 for(const spec of conf.actions){
  const v=spec.id==='piste'?50:spec.default;
  actions[spec.id](v);commands++;
  if(spec.id==='piste')assert.equal(game.state.round,50);
  if(spec.id==='victoire'||spec.id==='defaite'){assert.notEqual(game.state.win,null);game.state.win=null}
 }
 game.stop()
}
assert.equal(nb,50);assert.equal(clubs,19);
console.log(clubs,'jeux de salon vérifiés en local,',commands,'commandes exécutées.');
