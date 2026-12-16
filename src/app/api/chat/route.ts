import { z } from "zod";
import { verifyRequest, authError } from "@/lib/auth";
import { runModel } from "@/lib/ai";
import { db } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
export const runtime = "nodejs";
const schema=z.object({
 provider:z.enum(["openai","anthropic","google","openrouter","deepseek","xai","mistral"]),
 model:z.string().min(1).max(120).optional(),
 messages:z.array(z.object({role:z.enum(["user","assistant","system"]),content:z.string().max(30000)})).min(1).max(24)
});
export async function POST(request:Request) {
 try {
  const user=await verifyRequest(request);
  const body=schema.parse(await request.json());
  const today=new Date().toISOString().slice(0,10), ref=db().collection("usage").doc(`${user.uid}_${today}`);
  const profile=await db().collection("users").doc(user.uid).get();
  const plan=profile.data()?.plan==="pro"?"pro":"free", limit=plan==="pro"?1000:30;
  let count=0;
  await db().runTransaction(async tx=>{
    const snap=await tx.get(ref);
    count=Number(snap.data()?.requests||0);
    if(count>=limit) throw new Error(`Daily ${plan} plan limit reached (${limit} requests).`);
    tx.set(ref,{uid:user.uid,date:today,requests:FieldValue.increment(1),updatedAt:FieldValue.serverTimestamp()},{merge:true});
  });
  try {
    const reply=await runModel(body);
    return Response.json({reply,usage:{requests:count+1,limit,plan}});
  } catch(providerError) {
    await ref.set({requests:FieldValue.increment(-1),updatedAt:FieldValue.serverTimestamp()},{merge:true});
    throw providerError;
  }
 } catch(e) {
  if(e instanceof z.ZodError) return Response.json({error:"Invalid request payload."},{status:400});
  return authError(e);
 }
}