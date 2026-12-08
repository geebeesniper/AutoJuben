import type {Context} from '../models/context.js';
import type {GeminiSettingsInput} from '../models/gemini.model.js';
import {geminiService} from '../services/gemini.service.js';
export const geminiQueries={
 adminGeminiModels:(_root:unknown,_args:unknown,ctx:Context)=>geminiService.models(ctx),
 adminGeminiSettings:(_root:unknown,_args:unknown,ctx:Context)=>geminiService.settings(ctx)
};
export const geminiMutations={
 adminSaveGeminiSettings:(_root:unknown,{input}:{input:GeminiSettingsInput},ctx:Context)=>geminiService.save(ctx,input),
 adminTestGemini:(_root:unknown,_args:unknown,ctx:Context)=>geminiService.test(ctx),
 refineVideoPrompt:(_root:unknown,{orgId,prompt}:{orgId:string;prompt:string},ctx:Context)=>geminiService.refine(ctx,orgId,prompt)
};
