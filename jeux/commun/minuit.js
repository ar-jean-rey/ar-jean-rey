// Modes bonus adaptés du fichier Minuit / Arcade fourni pour le site.
function minuit(id,state,save){
 const index=['geode','veille','brise'].indexOf(id);
 const title=['Sous les pins','La pendule','La course au phare'][index];
 const main=document.getElementById('aventure'),panel=document.getElementById('depart');
 const root=document.createElement('section');
 root.id='minuit';root.hidden=true;
 root.innerHTML='<header><button id="leave">← Modes</button><strong>'+title+'</strong><button id="restart">Recommencer</button></header><div id="hud"></div><canvas tabindex="0" width="480" height="270" aria-label="'+title+'"></canvas><div id="note" role="status"></div><footer></footer><details><summary>Commandes</summary><p id="help"></p></details>';
 main.after(root);
 const pick=document.createElement('button');pick.className='bonus';panel.append(pick);
 let active=false,acc=0,last=0,ended=false;
const $=s=>root.querySelector(s),c=$('canvas'),g=c.getContext('2d'),R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))},T=(s,x,y,n=11,col='white')=>{g.fillStyle=col;g.font='bold '+n+'px monospace';g.fillText(s,x,y)},H=s=>$('#hud').textContent=s,N=s=>$('#note').textContent=s
let finished=false,mode,K={},p,map,cam,cy,bag,tool,hp,foes,stars,t,done,guard,items,seq,code,open,hide,grace,drag,skin
function key(k,v){
 if(v&&mode===1&&['2','4','7'].includes(k)&&!K[k])clock(+k);
 if(v&&mode===0&&'1234'.includes(k)&&k.length===1)
  $('[data-tool="'+k+'"]')?.setAttribute('aria-pressed','true');
if(v&&!K[k]&&!done){if(mode===1&&k==='e')use();if(mode===0){if('1234'.includes(k)&&k.length===1)tool=+k;mark();if(k==='c')craft();if(k==='v')skin=(skin+1)%3;if(k==='f')hit()}}K[k]=v}
function mark(){root.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.tool===tool)))}
function start(m){
mode=m;K={};done='';t=cam=cy=skin=0;hp=5;tool=1;N('');H('');drag=null

$('footer').innerHTML=''
for(let pair of (m===1?['←|arrowleft','Avancer|z','Reculer|s','→|arrowright','Examiner|e']:['←|q','→|d','Saut| ',...(m?[]:['Pioche|1','Terre|2','Bois|3','Lampe|4','Fabriquer|c','Frapper|f','Tenue|v'])])){
let [s,k]=pair.split('|'),a=document.createElement('button');a.textContent=s;
 if('1234'.includes(k)&&k.length===1)a.dataset.tool=k;
 a.onclick=e=>{if(!e.detail){key(k,true);key(k,false)}};
 a.onpointerdown=e=>{if(confortJeu.pause)return;a.setPointerCapture(e.pointerId);key(k,true)};a.onpointerup=a.onpointercancel=a.onlostpointercapture=()=>key(k,false);$('footer').append(a)}
mark();if(m===1)return house()
$('#help').textContent=m?'Q / D ou flèches pour courir, espace pour sauter. Récupère les six étoiles et rejoins le phare. Saute sur les scarabées pour les éliminer.':'Q / D pour marcher, espace pour sauter. Clique à proximité pour miner ou poser le bloc sélectionné (1 à 4). C fabrique une épée puis des lampes. F frappe, V change la tenue. Les troncs se récoltent à la pioche.'
bag=[0,0,0,0,0,0];foes=[];stars=[]
map=Array.from({length:42},()=>Array(120).fill(0))
for(let x=0;x<120;x++){
let h=m?14:14+Math.round(1.6*Math.sin(x/6))
if(m&&[16,33,34,53,72,73,92,93].includes(x))continue
for(let y=h;y<42;y++)map[y][x]=!m&&y>h+3?Math.sin(x*.48)+Math.cos(y*.67)>1.21?0:(x*13+y*7)%11<2?5:6:2
if(!m&&x%8===7)for(let i=1;i<=4;i++)map[h-i][x]=3
}
if(m)for(let x of [10,25,44,63,84,104]){for(let i=-1;i<=1;i++)map[11][x+i]=6;stars.push([x*16+8,154]);foes.push({x:(x+3)*16,y:212,base:(x+3)*16})}
else for(let i=0;i<8;i++)foes.push({x:260+i*210,y:180,base:260+i*210})
p={x:56,y:150,v:0,ground:false,sword:false,flash:0};N(m?'Le phare se trouve tout à droite.':'Premier défi • Réunis 3 bois et 2 cristaux turquoise pour forger une épée.')
}
function craft(){let a=p.sword?1:3,b=p.sword?1:2;if(bag[3]<a||bag[5]<b)return N('Il faut '+a+' bois et '+b+' '+(b===1?'cristal':'cristaux')+'.');bag[3]-=a;bag[5]-=b;if(p.sword){bag[4]+=3;finished=true;N('Défi réussi ! 3 lampes fabriquées. Sélectionne 4 pour les placer.')}else{p.sword=true;N('Épée forgée ! Fabrique maintenant 3 lampes avec 1 bois et 1 cristal.')}}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function hit(){p.flash=10;foes=foes.filter(f=>dist(p,f)>(p.sword?59:29))}
function block(x,y){return map[Math.floor(y/16)]?.[Math.floor(x/16)]||0}
function solid(x,y){return ![0,3,4].includes(block(x,y))}
function clash(x,y){return solid(x,y)||solid(x+10,y)||solid(x,y+21)||solid(x+10,y+21)}
function dig(e){let r=c.getBoundingClientRect(),x=Math.floor((cam+(e.clientX-r.left)*480/r.width)/16),y=Math.floor((cy+(e.clientY-r.top)*270/r.height)/16)
if(!map[y]||x<0||x>=120||Math.hypot(x*16+8-p.x-5,y*16+8-p.y-11)>83)return N('Rapproche-toi de ce bloc.')
let a=map[y][x]
if(tool===1&&a){bag[a===6?2:a]++;map[y][x]=0;N('Ressource récupérée.')}
else if(tool>1&&!a){if(!bag[tool])return N('Stock vide.');if(x*16<p.x+11&&x*16+16>p.x&&y*16<p.y+22&&y*16+16>p.y)return;bag[tool]--;map[y][x]=tool;N('Bloc posé.')}
}
c.onpointerdown=e=>{if(done||!active||confortJeu.pause)return;if(!mode)dig(e);if(mode===1)drag=e.clientX;c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(active&&!confortJeu.pause&&drag!=null&&!hide){p.a+=(e.clientX-drag)*.009;drag=e.clientX}}
c.onlostpointercapture=()=>drag=null;c.oncontextmenu=e=>e.preventDefault()
function sprite(x,y,rows,pal,z=2){rows.forEach((s,j)=>[...s].forEach((v,i)=>{if(v!='.')R(x+i*z,y+j*z,z,z,pal[v])}))}
const hero=['.1111.','122221','133331','133431','.5555.','125521','125521','.2222.','.1..1.','11..11']
function side(){
let dx=+(K.d||K.arrowright||0)-(K.q||K.a||K.arrowleft||0)
if((K[' ']||K.arrowup||K.z)&&p.ground)p.v=-6.8
p.v=Math.min(p.v+.32,7);p.ground=false
for(let i=0;i<2;i++)if(p.x+dx>=0&&p.x+dx<1909&&!clash(p.x+dx,p.y))p.x+=dx
for(let i=0;i<Math.abs(Math.round(p.v));i++){let y=p.y+Math.sign(p.v);if(clash(p.x,y)){p.ground=p.v>0;p.v=0;break}p.y=y}
if(p.y>680||mode&&p.y>272){hp--;p.x=56;p.y=120;p.v=0;while(p.y>-24&&clash(p.x,p.y))p.y--}
cam=Math.max(0,Math.min(1440,p.x-213));cy=mode?0:Math.max(0,Math.min(402,p.y-142))
let grad=g.createLinearGradient(0,0,0,260);grad.addColorStop(0,mode?'#5445a6':'#236498');grad.addColorStop(1,mode?'#ffad94':'#b0f6da');R(0,0,480,270,grad)
for(let i=-22;i<22;i++)R(366-Math.sqrt(484-i*i),65+i,2*Math.sqrt(484-i*i),1,'#ffecb4')
for(let j=1;j<=3;j++)for(let i=0;i<480;i+=4){let x=i+cam*j*.13,y=123+j*24+24*Math.sin(x/50+j)+14*Math.cos(x/23)-cy*.6;R(i,y,4,270,['','#7988aa','#45688a','#224860'][j])}
g.save();g.translate(-cam,-cy)
if(!mode)R(cam,280,480,500,'#241f37')
for(let y=0;y<42;y++)for(let x=Math.floor(cam/16);x<Math.min(120,cam/16+31);x++){
let a=map[y][x],u=x*16,v=y*16;if(!a)continue
if(a===3){R(u+3,v,10,16,'#713e36');R(u+5,v,3,16,'#bd794a');if(map[y-1]?.[x]!==3)for(let i=0;i<4;i++){R(u-i*6,v-32+10*i,16+i*12,12,i%2?'#186054':'#278865')}continue}
if(a===4){R(u+6,v+4,4,12,'#ca8559');R(u+4,v,8,7,'#ffec7a');continue}
R(u,v,16,16,a===2?'#80503e':'#504865');R(u+1,v+1,14,13,a===2?'#aa7050':'#6d6483');R(u+3,v+6,5,3,'#0002');R(u+9,v+10,4,2,'#fff2')
if(a===5){R(u+2,v+3,5,7,'#47e9e2');R(u+9,v+6,4,6,'#a5fff0')}
if(a===2&&!solid(u,v-1)){R(u,v,16,5,'#288466');R(u,v,16,2,'#97e46d')}
}
if(!mode){
 for(let y=0;y<42;y++)for(let x=Math.floor(cam/16);x<Math.min(120,cam/16+31);x++)if(map[y][x]===4){
  const l=g.createRadialGradient(x*16+8,y*16+4,0,x*16+8,y*16+4,87);
  l.addColorStop(0,'#ffec94cc');l.addColorStop(1,'#ffac4500');R(x*16-80,y*16-84,176,176,l)
 }
}
if(mode){R(1830,142,32,82,'#e6cebc');R(1826,136,40,9,'#a64756');R(1836,149,20,13,'#fff184');R(1840,201,12,23,'#402850')}
stars=stars.filter(([x,y])=>{T('★',x-8,y+Math.sin(t/10)*3,20,'#fff572');return Math.hypot(p.x-x,p.y-y)>23})
foes=foes.filter(f=>{f.x=f.base+Math.sin(t/39)*21;if(!mode){let y=0;while(y<672&&!solid(f.x,y))y+=16;f.y=y-12}
sprite(f.x,f.y,['.1111.','122221','123231','122221','1.11.1','1....1'],['','#331f49','#ee5477','#fff'])
if(dist(p,f)<19){if(mode&&p.v>0&&p.y+16<f.y+5){p.v=-5;return false}if(!(p.safe>t)){hp--;p.safe=t+85}}return true})
if(!(p.safe>t&&t%8<4))sprite(p.x,p.y+2,hero,['','#19213c',['#ffbd43','#f982bd','#64efbb'][skin],'#386585','#fff','#ef5941'])
if(p.flash>0&&p.flash--){g.strokeStyle='#ffec85';g.beginPath();g.arc(p.x,p.y,p.sword?55:26,0,7);g.stroke()}

if(!mode&&cy>70){let l=g.createRadialGradient(p.x,p.y,25,p.x,p.y,155);l.addColorStop(0,'#09051c00');l.addColorStop(1,'#09051ca8');R(cam,cy,480,270,l)}
g.restore()
H('♥ '+hp+'   ·   '+(mode?'★ '+(6-stars.length)+'/6   ·   Phare →':'Terre '+bag[2]+' · Bois '+bag[3]+' · Cristaux '+bag[5]+' · Lampes '+bag[4]+' · '+['','Pioche','Terre','Bois','Lampe'][tool]+(p.sword?' + épée':'')))
if(mode&&p.x>1810){if(!stars.length)done='Phare rallumé !';else N('Il te manque '+stars.length+' étoile'+(stars.length>1?'s':'')+'.')}
if(hp<=0)done='Plus de vies'
}
function house(){
map=['###############','#....#...#....#','#.............#','#....#...#....#','##.####.###.###','#....#...#....#','#.............#','#....#...#....#','###.###.####.##','#....#...#....#','#.............#','#....#...#....#','###############']
p={x:2.5,y:2.5,a:0};guard={x:12.5,y:10.5};hp=3;grace=360;hide=false;seq='';code='';open=false
items=[['Carnet',3,2],['Armoire',1,3],['Soleil',7,1],['Lune',12,2],['Étoile',2,6],['Pendule',7,6],['Armoire',13,5],['Coffre',2,10],['Sortie',13,10],['Armoire',8,11]].map(([name,x,y])=>({name,x:x+.5,y:y+.5}))
N('Commence par le carnet devant toi. Approche-toi et appuie sur E.')
$('#help').textContent='Z / S pour avancer ou reculer, ← / → ou glisser pour tourner. Q / D pour les pas de côté. E pour agir ou sortir d’une armoire. Le plan indique les objets en or, les cachettes en bleu et la gardienne en rouge.'
}
function near(){return items.filter(o=>dist(o,p)<1.32).sort((a,b)=>dist(p,a)-dist(p,b))[0]}
function use(){let o=near()?.name;if(hide){hide=false;return N('Tu es sorti de ta cachette.')}
if(o==='Armoire'){hide=true;return N('À couvert. E pour ressortir.')}
if(o==='Carnet')return N('« Du matin à la nuit, presse l’astre du jour, le croissant puis le point brillant. Observe les chiffres. »')
if(o==='Pendule')return N('Gravure • Pour ouvrir le coffre, règle la pendule avec les trois chiffres lus à l’envers. '+(seq==='472'?'Heure saisie : '+(code||'—'):'Active les trois astres.'))
if(o==='Sortie'){if(open)done='Tu as quitté la maison !';else N('La clé de sortie est dans le coffre.');return}
if(o==='Coffre'){if(code==='274'){open=true;N('Clé récupérée ! La sortie est en bas à droite.')}else N('Coffre verrouillé. Règle la pendule au centre de la maison.');return}
let n={Soleil:'4',Lune:'7','Étoile':'2'}[o];if(!n)return N('Approche-toi d’un objet doré.')
if(seq!=='472'){seq+=n;if(!'472'.startsWith(seq)){seq='';return N('Mauvais ordre. Relis le carnet dans la première pièce.')}return N(o+' • '+seq+(seq==='472'?' — Va lire la pendule.':''))}
N(o+' • '+n+' — Utilise les boutons de la pendule au centre.')
}
function clock(n){if(mode!==1||hide||near()?.name!=='Pendule'||seq!=='472'||code==='274')return;code+=n;if(code.length===3&&code!=='274'){code='';return N('La pendule bloque. Essaie dans l’autre sens.')}N(code==='274'?'Déclic ! Le coffre en bas à gauche est ouvert.':'Pendule • '+code)}
const free=(x,y)=>map[Math.floor(y)]?.[Math.floor(x)]==='.'
function chase(){
let q=[[Math.floor(guard.x),Math.floor(guard.y),null]],seen=new Set()
for(let [x,y,first] of q){let id=x+y*15;if(seen.has(id))continue;seen.add(id)
if(x===Math.floor(p.x)&&y===Math.floor(p.y)){guard.target=first||{x:p.x,y:p.y};return}
for(let [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(free(a,b))q.push([a,b,first||{x:a+.5,y:b+.5}])}}
function room(){
if(!hide){p.a+=.045*((K.arrowright||0)-(K.arrowleft||0));let f=(K.z||K.w||K.arrowup||0)-(K.s||K.arrowdown||0),s=(K.d||0)-(K.q||K.a||0),x=p.x+.047*(f*Math.cos(p.a)-s*Math.sin(p.a)),y=p.y+.047*(f*Math.sin(p.a)+s*Math.cos(p.a))
if(free(x+.16*Math.sign(x-p.x),p.y))p.x=x;if(free(p.x,y+.16*Math.sign(y-p.y)))p.y=y
if(t>grace){if(t%15===0||!guard.target)chase();let a=Math.atan2(guard.target.y-guard.y,guard.target.x-guard.x);guard.x+=.014*Math.cos(a);guard.y+=.014*Math.sin(a)
if(dist(p,guard)<.47){hp--;guard={x:12.5,y:10.5};p={x:2.5,y:2.5,a:0};grace=t+300;N('Repéré ! Tu conserves tes indices.');if(!hp)done='La gardienne t’a trouvé.'}}}
else if(dist(guard,p)<3)guard={x:7.5,y:6.5}
R(0,0,480,135,'#211d26');for(let i=0;i<135;i++)R(0,135+i,480,1,'hsl(21 26% '+(6+i*.15)+'%)')
let depth=[]
for(let i=0;i<480;i+=2){let u=(i-240)/240,dx=Math.cos(p.a)-u*Math.sin(p.a),dy=Math.sin(p.a)+u*Math.cos(p.a),d=.01
while(free(p.x+d*dx,p.y+d*dy)&&d<20)d+=.018
depth[i]=d;let h=231/d,l=54/(1+d*.35),v=(p.x+d*dx+p.y+d*dy)%1
R(i,135-h/2,2,h,'hsl(351 19% '+(l+(v<.05?-6:Math.sin(v*24)*2))+'%)');R(i,135+h*.16,2,h*.34,'hsl(19 36% '+l*.56+'%)');R(i,135+h*.14,2,h*.035,'#281d22');R(i,135-h*.49,2,h*.04,'#37282b')}
for(let o of [...items,guard].sort((a,b)=>dist(p,b)-dist(p,a))){
let a=Math.atan2(o.y-p.y,o.x-p.x)-p.a,d=dist(p,o)*Math.cos(a),x=240+240*Math.tan(a)
if(d<.12||x<0||x>=480||depth[2*Math.floor(x/2)]<d-.05)continue
let z=Math.min(17,14/d),y=135+110/d-15*z
if(o===guard)sprite(x-z*4,y,['..111...','.11111..','.12221..','.23332..','.23232..','..222...','.44444..','4455544.','2445442.','26454426','.64544.6','.64444.6','44444446','.33.33.6','.33.33.6'],['','#d0cbbe','#dc9e77','#211a27','#364455','#c29c54','#7c492a'],z)
else{let tall=['Armoire','Sortie','Pendule'].includes(o.name),h=z*(tall?14:6),b=y+15*z-h;R(x-z*3,b,6*z,h,'#301e21');R(x-z*2.7,b+z*.4,5.4*z,h-z*.8,o.name==='Armoire'?'#345573':'#815139');R(x-z*.5,b+h*.5,z,z,'#ffdc84');let n=Math.max(9,Math.min(16,z*1.6));T(o.name,x-o.name.length*n*.3,b-4,n,'#ffdf95')}}
if(hide){R(0,0,480,270,'#100d17dc');T('À COUVERT',185,133,18)}
R(8,8,90,78,'#100e19cb');map.forEach((s,j)=>[...s].forEach((a,i)=>{if(a==='#')R(8+i*6,8+j*6,6,6,'#766777')}))
for(let o of [...items,guard,p])R(6+o.x*6,6+o.y*6,4,4,o===p?'#78ffd5':o===guard?'#ff4460':o.name==='Armoire'?'#79bcff':'#ffce5c')
R(7+p.x*6+5*Math.cos(p.a),7+p.y*6+5*Math.sin(p.a),2,2,'white')
let o=near()?.name;if(o)T('E · '+(hide?'Sortir':o),190,248,14)
H('♥ '+hp+' · Astres '+(seq||'—')+' · '+(open?'Clé en poche':code==='274'?'Coffre ouvert':'Porte fermée')+(dist(p,guard)<3?' · Gardienne proche !':''))
$('#digits').hidden=!(o==='Pendule'&&seq==='472'&&!hide&&code!=='274')
}
function tick(){if(!done){t++;if(mode===1)room();else side()}if(done){R(0,94,480,80,'#11101bee');g.textAlign='center';T(done,240,133,19,'#acf5cd');T('Recommencer pour rejouer',240,154);g.textAlign='left'}}
let digits=document.createElement('div');digits.id='digits';digits.hidden=true;$('#note').after(digits)
for(let i of [2,4,7]){let a=document.createElement('button');a.textContent=i;a.onclick=()=>{if(active&&!done&&!confortJeu.pause)clock(i)};digits.append(a)}

function label(){pick.textContent=(state.minuit?'Reprendre · ':'Bonus · ')+title+(state.minuitGagne?' ✓':'')}
label()
function complete(){
 ended=true;digits.hidden=true;
 if(done==='Phare rallumé !'||done==='Tu as quitté la maison !')state.minuitGagne=true
 delete state.minuit;save();label()
}
function persist(){
 if(!active||ended)return
 if(done){complete();return}
 if(finished)state.minuitGagne=true;state.minuit={p,map,bag,tool,hp,foes,stars,t,guard,seq,code,open,hide,grace,skin,finished,note:$('#note').textContent}
 save();label()
}
function restore(){
 ended=false;start(index);digits.hidden=true;finished=false;
 const old=state.minuit;
 if(old){
  ({p,map,bag,tool,hp,foes,stars,t,guard,seq,code,open,hide,grace,skin,finished}=JSON.parse(JSON.stringify(old)));
  N(old.note||'');mark()
 }
 c.focus();last=0;acc=0
}
function clear(){K={};drag=null}
pick.onclick=()=>{main.hidden=true;root.hidden=false;active=true;restore()}
$('#leave').onclick=()=>{persist();active=false;clear();root.hidden=true;main.hidden=false;pick.focus()}
$('#restart').onclick=()=>{
 if(!done&&!confirm('Recommencer ce bonus ? La campagne est conservée.'))return
 delete state.minuit;restore();persist()
}
for(const type of ['keydown','keyup'])addEventListener(type,e=>{
 if(!active||done||confortJeu.pause||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,select,textarea'))return
 const k=e.code.startsWith('Digit')?e.code.slice(5):e.key.toLowerCase();
 if(!['arrowleft','arrowright','arrowup','arrowdown','z','q','s','d','w','a','e','c','v','f',' ','1','2','3','4','7'].includes(k))return
 e.preventDefault();key(k,type==='keydown')
})
addEventListener('blur',()=>{clear();persist()})
addEventListener('pagehide',persist)
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();persist()}})
function loop(now){
 if(active&&!ended){
  if(last&&now-last>180)clear()
  acc+=last?Math.min(65,now-last):17;last=now
  while(acc>=1000/60&&!ended){
   acc-=1000/60;tick()
   if(done){
    complete()
   }else if(t%90===0)persist()
  }
 }
 confortJeu.animer(loop)
}
confortJeu.animer(loop)
return persist
}
