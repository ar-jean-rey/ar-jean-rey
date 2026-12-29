const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const calendrier=read("jeux/commun/calendrier.js");
const {SEASONS,saisonDuSite,decorValide}=vm.runInNewContext(calendrier+";({SEASONS,saisonDuSite,decorValide})");
for(const [date,id] of Object.entries({
 "2026-12-29":"christmas","2026-12-31":"newyear","2027-01-01":"newyear",
 "2027-01-20":"classic","2027-02-07":"carnival","2027-02-09":"carnival",
 "2027-02-14":"valentine","2027-03-28":"easter","2027-04-01":"april",
 "2027-07-21":"belgium","2027-08-15":"classic","2027-10-31":"halloween",
 "2027-12-06":"nicolas","2027-12-07":"christmas","2028-02-29":"carnival"
})){
 const d=new Date(date+'T12:00:00');
 assert.equal(saisonDuSite("fetes",d),id,date);
 assert.equal(saisonDuSite("classic",d),"classic");
}
for(const id of ["winter","spring","summer","autumn"])assert(!decorValide(id));
for(const id of Object.keys(SEASONS)){
 assert(read("index.html").includes('value="'+id+'"'));
 assert(read("supabase/fetes119.sql").includes("'"+id+"'"));
 if(id==="classic")continue;
 const ctx={window:{frameElement:{dataset:{season:id}}},document:{documentElement:{style:{setProperty(){}},dataset:{}},createElement:()=>({getContext:()=>new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]||(()=>{})}),toDataURL(){}})},Path2D:class{}};
 const ids=vm.runInNewContext(calendrier+read("jeux/commun/univers.js")+";[ordreUnivers.indexOf(saisonJeu),...Array.from(symbolesSaison[saisonJeu])]",ctx);
 assert(ids[0]>=0&&ids[0]<9);
 assert.equal(new Set(ids.slice(1)).size,12);
}
console.log("Calendrier, 9 fêtes, mode original et symboles de Memory OK");
