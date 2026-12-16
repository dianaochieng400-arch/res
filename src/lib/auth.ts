import "server-only";
import { adminAuth, db } from "./firebase-admin";
import type { DecodedIdToken } from "firebase-admin/auth";
export async function verifyRequest(request: Request): Promise<DecodedIdToken> {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw new Error("Authentication required.");
  return adminAuth().verifyIdToken(token, true);
}
export async function requireAdmin(request: Request) {
  const decoded = await verifyRequest(request);
  const bootstrap = process.env.BOOTSTRAP_ADMIN_EMAIL?.toLowerCase();
  const isBootstrap = Boolean(bootstrap && decoded.email?.toLowerCase() === bootstrap);
  const userDoc = await db().collection("users").doc(decoded.uid).get();
  if (!decoded.admin && !isBootstrap && userDoc.data()?.role !== "admin") throw new Error("Admin access required.");
  return decoded;
}
export function authError(error: unknown) {
  const message = error instanceof Error ? error.message : "Unauthorized";
  const status = /required|invalid|expired|Admin access/i.test(message) ? 401 : 500;
  return Response.json({ error: message }, { status });
}