import { requireAdmin, authError } from "@/lib/auth";
import { db } from "@/lib/firebase-admin";
export const runtime="nodejs";
export async function GET(request:Request) {
 try {
  await requireAdmin(request);
  const [users,providers,usage]=await Promise.all([db().collection("users").count().get(),db().collection("providers").get(),db().collection("usage").get()]);
  const totalRequests=usage.docs.reduce((n,d)=>n+Number(d.data().requests||0),0);
  return Response.json({users:users.data().count,providers:providers.docs.filter(d=>d.data().enabled).length,requestsToday:totalRequests});
 }catch(e){return authError(e)}
}