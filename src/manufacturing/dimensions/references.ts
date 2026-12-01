/** Compact deterministic references, never authentication or approval. The full
 * canonical signature is retained and compared before combining any members. */
export function dimensionReference(value:string):string {
  const h=[2166136261,2246822519,3266489917,668265263];
  for(let i=0;i<value.length;i++)for(let j=0;j<h.length;j++)h[j]=Math.imul(h[j]^value.charCodeAt(i),16777619+j*2);
  return h.map(n=>(n>>>0).toString(16).padStart(8,"0")).join("");
}

/** Same reference as dimensionReference(manufacturingFingerprint(value)),
 * streamed without materializing the escaped canonical string. Per-call only;
 * no digest cache hides source changes. Hash is consistency metadata, not trust.
 * UTF-16 and JSON escaping exactly follow the existing canonical contract. */
export function canonicalDimensionReference(value:unknown):string {
  const h=[2166136261,2246822519,3266489917,668265263];
  const feed=(s:string)=>{for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);for(let j=0;j<4;j++)h[j]=Math.imul(h[j]^c,16777619+j*2);}};
  const quote=(s:string)=>{
    feed('"');
    for(let start=0;start<s.length;){let end=Math.min(start+8192,s.length);const c=s.charCodeAt(end-1),next=s.charCodeAt(end);if(c>=0xd800&&c<=0xdbff&&next>=0xdc00&&next<=0xdfff)end++;feed(JSON.stringify(s.slice(start,end)).slice(1,-1));start=end;}
    feed('"');
  };
  const visiting=new WeakSet<object>();
  const visit=(v:unknown):void=>{
    if(v===null||typeof v==='boolean'){feed(JSON.stringify(v));return;}
    if(typeof v==='string'){quote(v);return;}
    if(typeof v==='number'&&Number.isFinite(v)){feed(JSON.stringify(v));return;}
    if(!v||typeof v!=='object'||Object.getOwnPropertySymbols(v).length||visiting.has(v))throw Error('Reference requires finite acyclic plain JSON');
    visiting.add(v);
    if(Array.isArray(v)){
      if(Object.keys(v).length!==v.length)throw Error('Invalid reference array');feed('[');
      for(let i=0;i<v.length;i++){if(!Object.prototype.hasOwnProperty.call(v,i))throw Error('Sparse reference array');if(i)feed(',');visit(v[i]);}feed(']');
    }else{
      if(Object.getPrototypeOf(v)!==Object.prototype)throw Error('Invalid reference object');feed('{');
      Object.keys(v).sort().forEach((key,i)=>{if(i)feed(',');quote(key);feed(':');visit((v as Record<string,unknown>)[key]);});feed('}');
    }
    visiting.delete(v);
  };
  visit(value);return h.map(n=>(n>>>0).toString(16).padStart(8,'0')).join('');
}
