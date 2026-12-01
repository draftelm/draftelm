import type { DimensionBinding, VersionPin } from "../dimensions/contracts";
/** Future service contract. Implementations must be outside editable project data,
 * authenticate authority and evidence, and check current revocation on every use.
 * There is deliberately no frontend implementation or approval setter. */
export interface TrustedProcessApprovalRequest {
  binding: DimensionBinding; inputFingerprint: string; resultFingerprint: string;
  profile: VersionPin; rules: VersionPin[]; evidenceRevisions: { reference: string; revision: string }[];
}
export interface TrustedProcessApprovalResolver {
  resolveCurrent(request: TrustedProcessApprovalRequest): Promise<
    | { status: "blocked"; reason: string }
    | { status: "verified"; authorityId: string; scopeFingerprint: string; evidenceEpoch: string; revocationEpoch: string; expiresAt: string; signedAssertion: string }
  >;
  verifyCurrent(assertion: string, request: TrustedProcessApprovalRequest): Promise<boolean>;
}
export const PROCESS_APPROVAL_STATUS = "Unverified calculation · production cutting blocked · trusted approval service unavailable";
