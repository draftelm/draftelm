/** Presentation of exact physical target sets. Never changes an active draft scope. */
export interface ScopeChoice { label: string; componentIds: readonly string[] }
export function samePhysicalScope(a: readonly string[], b: readonly string[]): boolean {
  const left=new Set(a),right=new Set(b);
  return left.size===right.size&&[...left].every(id=>right.has(id));
}
export function distinctScopeChoices(choices: readonly ScopeChoice[]): ScopeChoice[] {
  return choices.filter((choice,index)=>!choices.slice(0,index).some(previous=>samePhysicalScope(previous.componentIds,choice.componentIds)));
}
