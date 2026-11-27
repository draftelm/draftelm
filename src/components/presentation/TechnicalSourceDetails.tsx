"use client";
import { useState } from "react";
import { isSerializedReference, referenceSummary } from "./engineeringText";

export function TechnicalReference({ label, value }: { label: string; value: string }) {
  const [message, setMessage] = useState("");
  return <div className="technical-reference"><p><strong>{label}: </strong><span className="engineering-identifier">{referenceSummary(value)}</span></p>
    <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(value); setMessage("Exact reference copied."); } catch { setMessage("Clipboard unavailable. Allow browser clipboard access and try Copy exact again."); } }}>Copy exact {label}</button>
    {message && <span role="status">{message}</span>}
    {isSerializedReference(value) && <TechnicalPayload value={value} summary={`Inspect exact ${label}`} />}
  </div>;
}
export function TechnicalPayload({ value, summary = "Technical source details" }: { value: unknown; summary?: string }) {
  const [open, setOpen] = useState(false);
  return <details className="technical-source-details" data-technical-source onToggle={e => setOpen(e.currentTarget.open)}><summary>{summary}</summary>
    {open && <><p className="technical-note">Source records for traceability. This is not approval or an editable project specification.</p><StructuredRecord value={value} /></>}
  </details>;
}

/** Decode for presentation only; canonical engine values remain untouched. */
function StructuredRecord({ value, depth = 0 }: { value: unknown; depth?: number }) {
  if (typeof value === "string" && isSerializedReference(value)) {
    const start = value.search(/[\[{]/);
    return <div><p>{referenceSummary(value)}</p><StructuredRecord value={JSON.parse(value.slice(start))} depth={depth} /></div>;
  }
  if (value === null || typeof value !== "object") return <span>{value === undefined || value === null ? "Not specified" : String(value)}</span>;
  const entries = Object.entries(value);
  const content = <dl className="technical-record">{entries.map(([key, field]) => <div key={key}><dt>{key.replace(/([a-z])([A-Z])/g, "$1 $2")}</dt><dd><StructuredRecord value={field} depth={depth + 1} /></dd></div>)}</dl>;
  return depth > 0 ? <details><summary>{Array.isArray(value) ? `${entries.length} records` : `${entries.length} source fields`}</summary>{content}</details> : content;
}
