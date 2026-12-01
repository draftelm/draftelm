import type { FurnitureResult } from "../../furniture";
import { manufacturingFingerprint as fingerprint } from "../canonical";
import { manufacturingNavigationGroups } from "../groups";
import type { EdgeKey } from "../types";
import type { Requirement, RuleSource } from "../dimensions/contracts";
import { EDGE_KEYS } from "../topology";
import { validProcessReference } from "./library";
import type { ProcessProfileReference } from "./library";

export interface ProcessOverride {
  edge: EdgeKey; parameter: "effective-build-up-mm" | "preparation-removal-mm";
  value: Requirement<number>; source: RuleSource;
}
export interface ProcessAssignment {
  scope: { kind: "project" | "group" | "individual"; key: string; componentIds: string[] };
  profile: ProcessProfileReference; overrides: ProcessOverride[];
  engineeringRevision: string;
}
export interface ProcessConfiguration { schemaVersion: 1; assignments: ProcessAssignment[] }
export const emptyProcessConfiguration = (): ProcessConfiguration => ({ schemaVersion: 1, assignments: [] });
export const processAssignmentKey = (a: ProcessAssignment) => `${a.scope.kind}:${a.scope.key}`;
const priority = { project: 0, group: 1, individual: 2 };
export function effectiveProcessAssignment(config: ProcessConfiguration, occurrenceId: string): ProcessAssignment | null {
  const matches = config.assignments.filter(a => a.scope.componentIds.includes(occurrenceId)).sort((a, b) => priority[b.scope.kind] - priority[a.scope.kind]);
  if (matches.length > 1 && priority[matches[0].scope.kind] === priority[matches[1].scope.kind]) throw new Error(`Conflicting process assignments for ${occurrenceId}.`);
  return matches[0] ?? null;
}
export function parseProcessConfiguration(value: unknown, source: FurnitureResult): ProcessConfiguration {
  const c = value as ProcessConfiguration;
  try {
    fingerprint(value);
    if (!c || Object.keys(c).sort().join() !== "assignments,schemaVersion" || c.schemaVersion !== 1 || !Array.isArray(c.assignments) || c.assignments.length > 500) throw new Error();
    const ids = source.components.filter(p => p.kind === "panel").map(p => p.id), keys = new Set<string>();
    const groups = manufacturingNavigationGroups(source).flatMap(g => [g, ...g.roles]);
    for (const a of c.assignments) {
      if (Object.keys(a).sort().join() !== "engineeringRevision,overrides,profile,scope" || typeof a.engineeringRevision !== "string" || !a.engineeringRevision.trim() || a.engineeringRevision.length > 1000000
        || !a.scope || Object.keys(a.scope).sort().join() !== "componentIds,key,kind" || !["project", "group", "individual"].includes(a.scope.kind) || typeof a.scope.key !== "string" || !a.scope.key.trim()
        || !Array.isArray(a.scope.componentIds) || !a.scope.componentIds.length || new Set(a.scope.componentIds).size !== a.scope.componentIds.length || a.scope.componentIds.some(id => !ids.includes(id)) || !validProcessReference(a.profile)) throw new Error();
      if (a.scope.kind === "individual" && (a.scope.componentIds.length !== 1 || a.scope.key !== a.scope.componentIds[0])) throw new Error();
      if (a.scope.kind === "group" && !groups.some(g => g.id === a.scope.key && a.scope.componentIds.every(id => g.componentIds.includes(id)))) throw new Error();
      if (a.scope.kind === "project" && a.scope.key !== "default") throw new Error();
      const key = processAssignmentKey(a); if (keys.has(key)) throw new Error(); keys.add(key);
      if (!Array.isArray(a.overrides) || a.overrides.length > 8 || a.overrides.length && a.scope.kind !== "individual") throw new Error();
      const effects = new Set<string>();
      for (const o of a.overrides) {
        if (Object.keys(o).sort().join() !== "edge,parameter,source,value" || !EDGE_KEYS.includes(o.edge) || !["effective-build-up-mm", "preparation-removal-mm"].includes(o.parameter)
          || !o.value || (o.value.state === "known" ? Object.keys(o.value).sort().join() !== "state,value" || !Number.isFinite(o.value.value) || o.value.value < 0 : !["missing", "unresolved"].includes(o.value.state) || Object.keys(o.value).sort().join() !== "reason,state" || typeof o.value.reason !== "string" || !o.value.reason.trim())
          || !o.source || Object.keys(o.source).sort().join() !== "kind,reference,revision" || o.source.kind !== "project-override" || !o.source.reference.trim() || !o.source.revision.trim() || o.source.reference.length > 1000 || o.source.revision.length > 1000) throw new Error();
        const effect = `${o.edge}/${o.parameter}`; if (effects.has(effect)) throw new Error(); effects.add(effect);
      }
    }
    // Any overlapping assignments at the same level are conflicts even when a
    // higher-level exception would currently mask that ambiguity.
    for (let i = 0; i < c.assignments.length; i++) for (const b of c.assignments.slice(i + 1)) {
      const a = c.assignments[i];
      if (a.scope.kind === b.scope.kind && a.scope.componentIds.some(id => b.scope.componentIds.includes(id))) throw new Error();
    }
    return structuredClone(c);
  } catch { throw new Error("Invalid process assignment, conflicting overlapping scope, unsupported override or fabricated approval. Current work is unchanged."); }
}
export function proposeProcessAssignment(current: ProcessConfiguration, proposal: ProcessAssignment, source: FurnitureResult): ProcessConfiguration {
  parseProcessConfiguration(current, source);
  return parseProcessConfiguration({ ...current, assignments: [...current.assignments.filter(a => processAssignmentKey(a) !== processAssignmentKey(proposal)), structuredClone(proposal)] }, source);
}
