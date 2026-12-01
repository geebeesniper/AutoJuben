/** A single request ownership token; invalidate on identity changes or unmount. */
export class RequestEpoch {
  private current=0;
  begin():number{return ++this.current;}
  owns(token:number):boolean{return token===this.current;}
  invalidate():void{++this.current;}
}
