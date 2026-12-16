import "server-only";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { PROVIDERS, providerById, type ProviderId } from "./providers";
import { decryptSecret } from "./crypto";
import { db } from "./firebase-admin";

type Msg = { role:"user"|"assistant"|"system"; content:string };
type ProviderDoc = { enabled:boolean; model?:string; encryptedKey?:{ciphertext:string;iv:string;tag:string} };
async function getProvider(id:ProviderId) {
  const snap = await db().collection("providers").doc(id).get();
  const data = snap.data() as ProviderDoc | undefined;
  if (!data?.enabled || !data.encryptedKey) throw new Error(`${providerById(id)?.name || id} is not configured by the administrator.`);
  return { data, key: decryptSecret(data.encryptedKey) };
}
export async function runModel(input:{provider:ProviderId;model?:string;messages:Msg[];maxTokens?:number}) {
  const def = providerById(input.provider);
  if (!def) throw new Error("Unsupported provider.");
  const {data,key} = await getProvider(input.provider);
  const model = input.model || data.model || def.defaultModel;
  const messages = input.messages.slice(-24);
  if (def.mode === "anthropic") {
    const client = new Anthropic({apiKey:key});
    const system = messages.filter(m=>m.role==="system").map(m=>m.content).join("\n");
    const response = await client.messages.create({
      model, max_tokens: Math.min(input.maxTokens || 1200, 4096),
      system: system || undefined,
      messages: messages.filter(m=>m.role!=="system").map(m=>({role:m.role,content:m.content}))
    });
    return response.content.filter(x=>x.type==="text").map(x=>x.text).join("\n") || "No text response.";
  }
  if (def.mode === "google") {
    const client = new GoogleGenerativeAI(key);
    const genModel = client.getGenerativeModel({model, systemInstruction: messages.find(m=>m.role==="system")?.content});
    const history = messages.slice(0,-1).filter(m=>m.role!=="system").map(m=>({role:m.role==="assistant"?"model" as const:"user" as const,parts:[{text:m.content}]}));
    const chat = genModel.startChat({history});
    const last = messages[messages.length-1];
    const result = await chat.sendMessage(last?.content || "Hello");
    return result.response.text();
  }
  const client = new OpenAI({apiKey:key,baseURL:def.baseUrl});
  const response = await client.chat.completions.create({
    model, messages:messages.map(m=>({role:m.role,content:m.content})),
    max_tokens:Math.min(input.maxTokens || 1200,4096)
  });
  return response.choices[0]?.message?.content || "No response returned.";
}
export async function availableProviders() {
  const snapshot = await db().collection("providers").get();
  const configured = new Map(snapshot.docs.map(d=>[d.id,d.data() as ProviderDoc]));
  return PROVIDERS.map(p=>({id:p.id,name:p.name,defaultModel:configured.get(p.id)?.model || p.defaultModel,models:p.models,enabled:Boolean(configured.get(p.id)?.enabled && configured.get(p.id)?.encryptedKey)}));
}