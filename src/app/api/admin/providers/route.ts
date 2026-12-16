import { z } from "zod";
import { requireAdmin, authError } from "@/lib/auth";
import { db } from "@/lib/firebase-admin";
import { encryptSecret } from "@/lib/crypto";
import { PROVIDERS } from "@/lib/providers";
export const runtime="nodejs";
const schema=z.object({id:z.enum(["openai","anthropic","google","openrouter","deepseek","xai","mistral"]),apiKey:z.string().min(8).max(500),model:z.string().min(1).max(120).optional(),enabled:z.boolean().default(true)});
export async function GET(request:Request) {
 try {
  await requireAdmin(request);
  const snap=await db().collection("providers").get();
  const configured=new Map(snap.docs.map(d=>[d.id,d.data()]));
  return Response.json({providers:PROVIDERS.map(p=>({id:p.id,name:p.name,defaultModel:configured.get(p.id)?.model||p.defaultModel,enabled:Boolean(configured.get(p.id)?.enabled&&configured.get(p.id)?.encryptedKey),hasKey:Boolean(configured.get(p.id)?.encryptedKey)}))});
 } catch(e){return authError(e)}
}
export async function PUT(request:Request) {
 try {
  const admin=await requireAdmin(request), body=schema.parse(await request.json());
  const encryptedKey=encryptSecret(body.apiKey);
  await db().collection("providers").doc(body.id).set({enabled:body.enabled,model:body.model||PROVIDERS.find(p=>p.id===body.id)?.defaultModel,encryptedKey,updatedAt:new Date(),updatedBy:admin.uid},{merge:true});
  await db().collection("auditLogs").add({action:"provider.updated",provider:body.id,actor:admin.uid,createdAt:new Date()});
  return Response.json({ok:true,message:"Provider configuration saved securely."});
 }catch(e){if(e instanceof z.ZodError)return Response.json({error:"Invalid provider configuration."},{status:400});return authError(e)}
}