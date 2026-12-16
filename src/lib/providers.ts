export type ProviderId = "openai"|"anthropic"|"google"|"openrouter"|"deepseek"|"xai"|"mistral";
export type ProviderDef = { id:ProviderId; name:string; defaultModel:string; models:string[]; baseUrl?:string; mode:"openai"|"anthropic"|"google" };
export const PROVIDERS: ProviderDef[] = [
 {id:"openai",name:"OpenAI",defaultModel:"gpt-4o-mini",models:["gpt-4o-mini","gpt-4o","o3-mini"],mode:"openai"},
 {id:"anthropic",name:"Anthropic",defaultModel:"claude-3-5-sonnet-latest",models:["claude-3-5-sonnet-latest","claude-3-5-haiku-latest","claude-3-opus-latest"],mode:"anthropic"},
 {id:"google",name:"Google Gemini",defaultModel:"gemini-2.0-flash",models:["gemini-2.0-flash","gemini-1.5-pro","gemini-1.5-flash"],mode:"google"},
 {id:"openrouter",name:"OpenRouter",defaultModel:"openai/gpt-4o-mini",models:["openai/gpt-4o-mini","anthropic/claude-3.5-sonnet","google/gemini-2.0-flash-001"],baseUrl:"https://openrouter.ai/api/v1",mode:"openai"},
 {id:"deepseek",name:"DeepSeek",defaultModel:"deepseek-chat",models:["deepseek-chat","deepseek-reasoner"],baseUrl:"https://api.deepseek.com/v1",mode:"openai"},
 {id:"xai",name:"xAI",defaultModel:"grok-2-latest",models:["grok-2-latest","grok-2-mini"],baseUrl:"https://api.x.ai/v1",mode:"openai"},
 {id:"mistral",name:"Mistral",defaultModel:"mistral-small-latest",models:["mistral-small-latest","mistral-large-latest","codestral-latest"],baseUrl:"https://api.mistral.ai/v1",mode:"openai"}
];
export function providerById(id:string) { return PROVIDERS.find(p=>p.id===id); }