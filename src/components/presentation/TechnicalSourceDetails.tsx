"use client";
import { useState } from "react";
import { isSerializedReference, referenceSummary } from "./engineeringText";

export function TechnicalReference({ label, value }: { label: string; value: string }) {
  const [message, setMessage] = useState("");
  return <div className="technical-reference"><p><strong>{label}: </strong><span className="engineering-identifier">{referenceSummary(value)}</span></p>
    <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(value); setMessage("Exact reference copied."); } catch { setMessage("Clipboard unavailable. Expand the exact reference and select its text to copy."); } }}>Copy exact {label}</button>
    {message && <span role="status">{message}</span>}
    {isSerializedReference(value) && <TechnicalPayload value={value} summary={`Inspect exact ${label}`} />}
  </div>;
}
export function TechnicalPayload({ value, summary = "Technical source details" }: { value: unknown; summary?: string }) {
  const [open, setOpen] = useState(false);
  return <details className="technical-source-details" data-technical-source onToggle={e => setOpen(e.currentTarget.open)}><summary>{summary}</summary>
    {open && <><p className="technical-note">Exact internal data for traceability. This is not approval or an editable project specification.</p><pre tabIndex={0} className="technical-payload" data-raw-technical>{typeof value === "string" ? value : JSON.stringify(value, null, 2)}</pre></>}
  </details>;
}
