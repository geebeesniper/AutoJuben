export interface GeminiSettings {
 enabled:boolean; model:string; keyCiphertext:string|null; systemPrompt:string; temperature:number;
 maxOutputTokens:number; dailyLimit:number; userDailyLimit:number;
}
export interface GeminiSettingsInput {
 enabled:boolean; model:string; apiKey?:string|null; clearKey?:boolean|null; systemPrompt:string;
 temperature:number; maxOutputTokens:number; dailyLimit:number; userDailyLimit:number;
}
export interface GeminiResult {
 text:string; model:string; inputTokens:number|null; outputTokens:number|null; totalTokens:number|null; latencyMs:number;
}
export type GeminiModel={id:string;displayName:string;inputTokenLimit:number|null;outputTokenLimit:number|null};
export interface TextRefinementProvider {
 listModels(key:string):Promise<GeminiModel[]>;
 generate(settings:GeminiSettings,key:string,prompt:string):Promise<GeminiResult>;
}
export interface GeminiRepository {
 read():Promise<GeminiSettings>;
 save(input:Omit<GeminiSettings,'keyCiphertext'>,keyCiphertext:string|null|undefined,actorId:string):Promise<void>;
 reserve(actorId:string,kind:'test'|'refine'):Promise<{id:string;settings:GeminiSettings}>;
 finish(id:string,result:GeminiResult|null,errorCode:string|null):Promise<void>;
 usage():Promise<{requests:number;successes:number;failures:number;tokens:number}>;
}
