import { createClient } from "npm:@supabase/supabase-js@2";

const origin = "https://ar-jean-rey.github.io";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store"
};
const reply = (status:number) => Response.json({ok:status===200},{status,headers});
const adminId="2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f";
Deno.serve(async req=>{
  if(req.method==="OPTIONS")return new Response(null,{headers});
  if(req.method!=="POST")return reply(405);
  const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if(!token)return reply(401);
  try{
    const url=Deno.env.get("SUPABASE_URL")!;
    const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
    const client=createClient(url,Deno.env.get("SUPABASE_ANON_KEY")!,options);
    const {data,error}=await client.auth.getUser(token);
    if(error||data.user?.id!==adminId)return reply(403);
    const body=await req.json();
    const service=createClient(url,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,options);
    if(body.action==="inviter"){
      const email=body.email;
      if(typeof email!=="string"||email.length>254||!/^\S+@[^@\s]+\.[^@\s]+$/.test(email))return reply(400);
      const invite=await service.auth.admin.inviteUserByEmail(email,{redirectTo:origin+"/ar-jean-rey/"});
      if(invite.error)return reply(invite.error.status===429?429:invite.error.status===422?409:502);
      return reply(200);
    }
    const uid=body.joueur;
    if(body.action==="suspension"){
      if(typeof uid!=="string"||uid===adminId||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(uid)
        ||!["24h","168h","none"].includes(body.duree))return reply(400);
      const result=await service.auth.admin.updateUserById(uid,{ban_duration:body.duree});
      if(result.error)return reply(502);
      await service.from("sport_log").insert({action:"Suspension",detail:uid+" · "+body.duree});
      return reply(200);
    }
    if(body.action!=="supprimer"||typeof uid!=="string"||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(uid)
        ||uid===adminId||body.confirmation!=="SUPPRIMER "+uid.slice(-6))return reply(400);
    const target=await service.auth.admin.getUserById(uid);
    if(target.error||target.data.user?.id!==uid)return reply(404);
    const result=await service.auth.admin.deleteUser(uid);
    return reply(result.error?502:200);
  }catch{return reply(500)}
});

