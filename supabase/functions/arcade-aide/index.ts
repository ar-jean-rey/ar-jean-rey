import { createClient } from "npm:@supabase/supabase-js@2";
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const origin="https://ar-jean-rey.github.io";
const headers={
  "Access-Control-Allow-Origin":origin,
  "Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods":"POST, OPTIONS",
  "Cache-Control":"no-store"
};
const admin="2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f";
const key=Deno.env.get("RESEND_API_KEY");
const service=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  {auth:{persistSession:false,autoRefreshToken:false}});

async function notifier(id:string) {
  let alerte=key?"erreur":"inactif";
  try {
    if(!key) return;
    const {data,error}=await service.auth.admin.getUserById(admin);
    if(error || !data.user?.email_confirmed_at || !data.user.email) return;
    const res=await fetch("https://api.resend.com/emails",{
      method:"POST",
      headers:{Authorization:"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"aide-"+id},
      body:JSON.stringify({
        from:Deno.env.get("ARCADE_FROM")||"Jeux Jean Rey <onboarding@resend.dev>",
        to:[data.user.email],subject:"Jeux Jean Rey · Mot de passe oublié",
        text:"Un joueur demande ton aide pour réinitialiser son mot de passe.\n\nOuvre la demande et clique sur « Envoyer le lien ». Le joueur choisira son nouveau mot de passe depuis son adresse vérifiée.\n\n"+origin+"/ar-jean-rey/?aide="+id
      })
    });
    if(res.ok) alerte="envoyee";
  } finally {
    await service.from("arcade_aide").update({alerte}).eq("id",id);
  }
}
Deno.serve(async req=>{
  if(req.method==="OPTIONS") return new Response(null,{headers});
  const reply=(status:number)=>Response.json({ok:status===200},{headers,status});
  if(req.method==="GET") return Response.json({notifications:Boolean(key)},{headers});
  if(req.method!=="POST") return reply(405);
  try {
    const {email}=await req.json();
    if(typeof email!=="string" || email.length>254 || !/^[^\s@]+@[^\s@]+$/.test(email)) return reply(400);
    const {data,error}=await service.rpc("arcade_demander_aide",{adresse:email.trim()});
    if(error) return reply(503);
    if(data) EdgeRuntime.waitUntil(notifier(data).catch(()=>{}));
    return reply(200);
  } catch {return reply(400)}
});
