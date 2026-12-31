const assert = require("node:assert/strict");
const vm = require("node:vm");
const read = f=>require("fs").readFileSync(f,"utf8");
const ctx = vm.createContext({modeLibre:false});
vm.runInContext(read("jeux/commun/paliers.js")+read("jeux/commun/trophees.js"),ctx);
function total(){
  return vm.runInContext("Object.keys(objectifsJeux).flatMap(id=>tropheesJeu(id)).filter(t=>t[3]).length",ctx);
}
assert.equal(total(),0);
ctx.modeLibre=true;
assert.equal(total(),1856);
ctx.modeLibre=false;
assert.equal(total(),0);
const storage={getItem(){return null},setItem(){throw Error("écriture permanente")}};
const libre=vm.runInNewContext(read("profils.js")+";stockageJeux",{
  window:{frameElement:{dataset:{libre:"1"}}},localStorage:storage,sessionStorage:storage});
assert(libre.isole && libre.libre);
libre.setItem("peche1","essai");
assert.equal(libre.getItem("peche1"),"essai");
const nodes=Object.fromEntries([...read("index.html").matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],{
  hidden:true,setAttribute(){},addEventListener(){},showModal(){this.open=true},reset(){},querySelectorAll(){return []}
}]));
const $=id=>nodes[id];
const form=$("modifierSecret");
const f=form.elements=Object.fromEntries(["actuel","nouveau","confirmation"].map(n=>[n,{focus(){}}]));
const user={id:"test",email:"test@example.invalid"};
let notify, calls=0, changes=0, admin=false;
const db={auth:{
  onAuthStateChange(cb){notify=cb},
  async signInWithPassword(v){calls++;return v.password==="test-ancien"?{data:{user}}:{error:{code:"invalid_credentials"}}},
  async updateUser({password}){assert.equal(password,"test-nouveau");changes++;return {}},
  async getUser(){return {data:{user:{id:admin?"admin":"autre"}}}}
}};
const env={$,db,stockageJeux:{uid:user.id}};
vm.runInNewContext(read("portail/compte/compte.js"),env);
const submit=()=>form.onsubmit({preventDefault(){}});
(async()=>{
  notify("INITIAL_SESSION",{user});
  $("changerSecret").onclick();
  f.nouveau.value="test-nouveau";
  await submit();
  assert.equal(calls,0);
  f.confirmation.value=f.nouveau.value;
  await submit();
  assert.equal(changes,0);
  f.actuel.value="test-ancien";
  await submit();
  assert.equal(changes,1);
  assert(form.hidden);
  notify("PASSWORD_RECOVERY",{user});
  assert(f.actuel.disabled);
  await submit();
  assert.equal(calls,2);
  assert.equal(changes,2);
  const code=read("portail/admin/administration.js");
  $("admin").close=()=>{};
  $("mathProgressHome").click=()=>{};
  const scope=vm.createContext({$,db,stockageJeux:{uid:"admin"},ADMIN_ID:"admin",adminStatus(){}});
  vm.runInContext("let modeLibre=false;"+code.slice(code.indexOf("function basculerLibre"),code.indexOf("async function afficherAdministration")),scope);
  await $("toutOuvrir").onclick();
  assert.equal(vm.runInContext("modeLibre",scope),false);
  admin=true;
  await $("toutOuvrir").onclick();
  assert.equal(vm.runInContext("modeLibre",scope),true);
  $("quitterLibre").onclick();
  assert.equal(vm.runInContext("modeLibre",scope),false);
  console.log("Mode libre, droits admin, isolation et mots de passe simulés vérifiés.");
})().catch(err=>{console.error(err);process.exitCode=1});
