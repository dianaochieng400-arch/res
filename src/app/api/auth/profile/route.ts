import { verifyRequest, authError } from "@/lib/auth";
import { db } from "@/lib/firebase-admin";
export const runtime="nodejs";
export async function POST(request:Request){
 try{const user=await verifyRequest(request);const ref=db().collection("users").doc(user.uid);const snap=await ref.get();if(!snap.exists)await ref.set({email:user.email||null,role:"user",plan:"free",createdAt:new Date()});return Response.json({ok:true})}catch(e){return authError(e)}
}