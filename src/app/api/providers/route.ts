import { verifyRequest, authError } from "@/lib/auth";
import { availableProviders } from "@/lib/ai";
export const runtime = "nodejs";
export async function GET(request:Request) {
 try { await verifyRequest(request); return Response.json({providers:await availableProviders()}); }
 catch(e) { return authError(e); }
}