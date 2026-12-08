export type VideoProviderId='151'|'ark';
export interface VideoSubmission {taskId:string;requiredCredits:number|null;billingStatus:string|null}
export interface VideoPollResult {status:'pending'|'polling'|'success'|'failed';progress:number;videoUrl:string|null;billingStatus:string|null;errorCode:string|null;errorMessage:string|null}
export interface VideoRequest {model:string;prompt:string;duration:number;ratio:string;resolution:string;image_urls:string[];audio_urls:string[];video_urls:string[]}
export interface VideoGenerationProvider {
 submit(input:VideoRequest,key:string):Promise<VideoSubmission>;
 poll(taskId:string,key:string):Promise<VideoPollResult>;
}
export class ProviderError extends Error {
 constructor(message:string,public status:number,public ambiguous=false){super(message);}
}
