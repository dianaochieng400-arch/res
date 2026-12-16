import { z } from "zod";
import { requireAdmin, authError } from "@/lib/auth";
import { db } from "@/lib/firebase-admin";
import { PROVIDERS } from "@/lib/providers";
export const runtime="nodejs";
const schema=z.object({enabled:z.boolean()});
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}) {
 try {
  const admin=await requireAdmin(request),{id}=await params;
  if(!PROVIDERS.some(p=>p.id===id))return Response.json({error:"Unknown provider."},{status:404});
  const {enabled}=schema.parse(await request.json());
  await db().collection("providers").doc(id).set({enabled,updatedAt:new Date(),updatedBy:admin.uid},{merge:true});
  await db().collection("auditLogs").add({action:"provider.toggled",provider:id,enabled,actor:admin.uid,createdAt:new Date()});
  return Response.json({ok:true});
 }catch(e){return authError(e)}
}