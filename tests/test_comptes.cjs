const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('supabase/functions/arcade-comptes/index.ts','utf8');
const owner=src.match(/adminId="([^"]+)"/)[1],target='aeacecec-0123-4567-89ab-246801abcdef';
let handler,user=target,invitations=0,deleted=0;
const auth={getUser:async()=>({data:{user:{id:user}}}),admin:{
 getUserById:async id=>({data:{user:{id}}}),
 deleteUser:async id=>{assert.equal(id,target);deleted++;return {}},
 inviteUserByEmail:async email=>{assert.equal(email,'a@example.invalid');invitations++;return {}}
}};
vm.runInNewContext(src.slice(src.indexOf('const origin')).replace(':number','').replaceAll(')!',')'),{
 createClient:()=>({auth}),Deno:{serve:f=>handler=f,env:{get:()=>''}},Response
});
async function post(body){
 return (await handler(new Request('https://example.invalid',{method:'POST',headers:{authorization:'Bearer test'},body:JSON.stringify(body)}))).status
}
(async()=>{
 const valid={action:'supprimer',joueur:target,confirmation:'SUPPRIMER abcdef'};
 assert.equal(await post(valid),403);
 user=owner;
 assert.equal(await post({...valid,joueur:owner,confirmation:'SUPPRIMER '+owner.slice(-6)}),400);
 assert.equal(await post({...valid,confirmation:'non'}),400);
 assert.equal(deleted,0);
 assert.equal(await post(valid),200);
 assert.equal(deleted,1);
 assert.equal(await post({action:'inviter',email:'malforme'}),400);
 assert.equal(await post({action:'inviter',email:'a@example.invalid'}),200);
 assert.equal(invitations,1);
 console.log('Comptes simulés · autorisations, confirmation et invitation OK')
})().catch(e=>{console.error(e);process.exitCode=1});
