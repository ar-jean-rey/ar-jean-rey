import { createClient } from "npm:@supabase/supabase-js@2";

const origin = "https://ar-jean-rey.github.io";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store"
};
const reply = (status:number) => Response.json({ok:status===200},{status,headers});

Deno.serve(async req => {
  if (req.method==="OPTIONS") return new Response(null,{headers});
  if (req.method!=="POST") return reply(405);
  const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return reply(401);
  try {
    const url=Deno.env.get("SUPABASE_URL")!;
    const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
    const client=createClient(url,Deno.env.get("SUPABASE_ANON_KEY")!,opts);
    const {data,error}=await client.auth.getUser(token);
    if (error || data.user?.id!=="2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f") return reply(403);
    const {joueur}=await req.json();
    if (typeof joueur!=="string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(joueur)) return reply(400);
    const service=createClient(url,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,opts);
    const target=await service.auth.admin.getUserById(joueur);
    const email=target.data.user?.email;
    if (target.error || !email || !target.data.user?.email_confirmed_at) return reply(422);
    const result=await client.auth.resetPasswordForEmail(email,{redirectTo:origin+"/ar-jean-rey/"});
    return reply(result.error ? (result.error.status===429 ? 429 : 502) : 200);
  } catch { return reply(500); }
});
