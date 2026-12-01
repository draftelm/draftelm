/** Compact deterministic references, never authentication or approval. The full
 * canonical signature is retained and compared before combining any members. */
export function dimensionReference(value:string):string {
  const h=[2166136261,2246822519,3266489917,668265263];
  for(let i=0;i<value.length;i++)for(let j=0;j<h.length;j++)h[j]=Math.imul(h[j]^value.charCodeAt(i),16777619+j*2);
  return h.map(n=>(n>>>0).toString(16).padStart(8,"0")).join("");
}
