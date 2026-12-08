import type {Context} from '../models/context.js';
import {arkService} from '../services/ark.service.js';
export const arkQueries={adminArkSettings:(_:unknown,_a:unknown,ctx:Context)=>arkService.settings(ctx)};
export const arkMutations={
 adminSaveArkSettings:(_:unknown,{input}:{input:{selected:boolean;model:string;apiKey?:string|null;clearKey?:boolean|null}},ctx:Context)=>arkService.save(ctx,input),
 adminTestArk:(_:unknown,_a:unknown,ctx:Context)=>arkService.test(ctx)
};
