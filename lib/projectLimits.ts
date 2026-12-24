function bounded(raw:string|undefined,fallback:number,min:number,max:number){
 const n=Number(raw);
 return Number.isInteger(n)&&n>=min&&n<=max?n:fallback;
}
// Public values are compiled into the browser. Set them before build and start.
export const maxFiles=bounded(process.env.NEXT_PUBLIC_PROJECT_FILES,128,1,256);
export const workerSourceBytes=240_000;
export const maxProjectBytes=Math.min(workerSourceBytes,
 bounded(process.env.NEXT_PUBLIC_PROJECT_BYTES,workerSourceBytes,20_000,3_000_000));
export const maxArchiveBytes=maxProjectBytes+700_000;
export const maxEntries=maxFiles*3+64;
export const maxRequestBytes=2*maxProjectBytes+300_000;
