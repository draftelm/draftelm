/** Production Chrome checks. Use DRAFTELM_PLAYWRIGHT_MODULE to reuse local tooling. */
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { PDFDocument, PDFRawStream, decodePDFRawStream } from "pdf-lib";
const require = createRequire(import.meta.url), { chromium, expect } = require(process.env.DRAFTELM_PLAYWRIGHT_MODULE || "@playwright/test");
const root = fileURLToPath(new URL("../", import.meta.url));
const artifacts = process.env.DRAFTELM_UX_ARTIFACTS || path.join(os.tmpdir(), "draftelm-project-recovery"); await fs.mkdir(artifacts, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1500, height: 1100 }, acceptDownloads: true });
const errors = [], checks = []; page.on("pageerror", e => errors.push(e.message));
let delayPDF = false, delayedPDF = 0, releasePDF;
const pdfGate = new Promise(resolve => { releasePDF = resolve; });
const serve = async route => { const url = new URL(route.request().url()), file = url.pathname === "/furniture" ? path.join(root, ".next/server/app/furniture.html") : url.pathname.startsWith("/_next/static/") ? path.join(root, ".next", url.pathname.slice(7)) : null; try { if (!file) throw Error(); const body = await fs.readFile(file); if (delayPDF && file.endsWith(".js") && body.includes(Buffer.from("Only reconciled preliminary"))) { delayedPDF++; await pdfGate; } await route.fulfill({ body, contentType: { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" }[path.extname(file)] || "application/octet-stream" }); } catch { await route.fulfill({ status: 404, body: "" }); } };
await page.route("**/*", serve);
const pass = text => { checks.push(text); console.log(`PASS: ${text}`); };
const files = page.getByRole("region", { name: "Project files", exact: true });
const button = name => files.getByRole("button", { name, exact: true });
const ws = text => page.getByRole("tablist", { name: "Furniture workspaces", exact: true }).getByRole("tab").filter({ hasText: text });
const tab = name => page.getByRole("tab", { name, exact: true });
const editor = page.getByRole("region", { name: "Panel manufacturing properties", exact: true });
const guided = editor.getByRole("region", { name: "Guided manufacturing proposal", exact: true });
const select = editor.getByRole("combobox", { name: "Manufacturing panel occurrence", exact: true });
const id = "chest/drawer-1/front", second = "chest/drawer-2/front";
const dialog = page.getByRole("dialog");
async function confirm() { await dialog.getByRole("button", { name: "Replace current project", exact: true }).click(); }
async function openJSON(value, name = "test.draftelm.json") { await page.getByLabel("Open DRAFTELM project file", { exact: true }).setInputFiles({ name, mimeType: "application/json", buffer: Buffer.from(typeof value === "string" ? value : JSON.stringify(value)) }); }
async function download(name, action = () => button("Save project").click()) { const event = page.waitForEvent("download"); await action(); const d = await event; assert(d.suggestedFilename().endsWith(".draftelm.json")); const file = path.join(artifacts, name); await d.saveAs(file); return { file, value: JSON.parse(await fs.readFile(file, "utf8")) }; }
async function details(text, scope = page) { const el = scope.getByText(text, { exact: true }).filter({ visible: true }); if (await el.locator("..").getAttribute("open") === null) await el.click(); }
async function mode(name) { await editor.getByRole("button", { name, exact: true }).click(); }
async function applyGuided() { await guided.getByRole("button", { name: /^Review proposal for / }).click(); await guided.getByRole("checkbox", { name: "Confirm guided proposal scope and fields", exact: true }).check(); await guided.getByRole("button", { name: "Apply reviewed proposal", exact: true }).click(); }
async function pdf(name) { const event = page.waitForEvent("download"); await page.getByRole("button", { name: "Export preliminary vector PDF", exact: true }).click(); const d = await event; const file = path.join(artifacts, name); await d.saveAs(file); return PDFDocument.load(await fs.readFile(file)); }
const streams = d => d.getPages().map(p => { const c = p.node.Contents(); return (c?.asArray ? c.asArray() : [c]).filter(Boolean).map(ref => { const stream = d.context.lookup(ref); return stream instanceof PDFRawStream ? createHash("sha256").update(decodePDFRawStream(stream).decode()).digest("hex") : ""; }); });
const lib = { schemaVersion: 1, id: "SYNTHETIC-project-library", entries: [{ id: "SYNTHETIC-board", name: "SYNTHETIC recovery board", owner: { kind: "company", id: "SYNTHETIC-workshop" }, version: 1, kind: "material", syntheticExample: true, specification: { status: "provisional", reason: "SYNTHETIC TEST ONLY", value: { kind: "material", stockMaterialId: "demo-sheet", nominalThicknessMm: 18, manufacturerCodes: [{ manufacturerId: "SYNTHETIC-MAKER", code: "RECOVERY-1" }], supplierCodes: [], product: { schemaVersion: 1, manufacturer: "SYNTHETIC maker", product: "Test sheet", sku: "RECOVERY-1" } } } }] };
try {
  await page.goto("http://draftelm-recovery.local/furniture", { waitUntil: "networkidle" });
  await expect(button("Save project")).toBeVisible(); await expect(files.getByLabel("Project save status")).toContainText("Unsaved");
  const baseline = await download("reference.draftelm.json"); assert.equal(baseline.value.specification.drawerCount, 4); assert.equal(baseline.value.manufacturing.properties.panels.length, 29); assert(!("sourceSnapshot" in baseline.value.manufacturing.properties.binding)); assert(!("panelSnapshot" in baseline.value.manufacturing.properties.panels[0].binding));
  await expect(files.getByLabel("Project save status")).toContainText("Matches downloaded");
  await ws("Manufacturing").click(); await tab("Drawings & PDF").click(); const referencePDF = await pdf("reference.pdf"); assert.equal(referencePDF.getPageCount(), 16);
  const oldPDFPath = process.env.DRAFTELM_UX_BASELINE_PDF || "/private/tmp/draftelm-5ux5b-workspaces/reference-package.pdf";
  let comparedReference = false; try { const old = await PDFDocument.load(await fs.readFile(oldPDFPath)); assert.deepEqual(streams(referencePDF), streams(old)); comparedReference = true; } catch (e) { if (e.code !== "ENOENT") throw e; }
  pass("real portable reference download, no derived geometry snapshots, saved status, 16-page vector PDF parity");

  await ws("Design").click(); await files.getByRole("textbox", { name: "Project name", exact: true }).fill("SYNTHETIC workshop recovery");
  for (const [name, value] of [["Carcass width (mm)", "1000"], ["Carcass height (mm)", "900"], ["Carcass depth (mm)", "550"], ["Drawer count (drawers)", "3"]]) await page.getByLabel(name, { exact: true }).fill(value);
  await expect(files.getByLabel("Project save status")).toContainText("Unsaved");
  await ws("Manufacturing").click(); await tab("Panel setup").click();
  await page.evaluate(v => localStorage.setItem("draftelm.manufacturing-catalogue.v1", JSON.stringify(v)), lib); await details("Manufacturing libraries · 0 versions"); await editor.getByRole("button", { name: "Load libraries", exact: true }).click();
  await guided.getByRole("button", { name: /^Browse board products/ }).click(); await guided.getByRole("button", { name: "Propose SYNTHETIC recovery board version 1", exact: true }).click(); await applyGuided();
  await tab("Schedule").click(); const rows = page.locator("[data-manufacturing-row]"); await expect(rows).toHaveCount(23); await expect(rows.filter({ hasText: id }).first()).toContainText("SYNTHETIC recovery board"); await tab("Panel setup").click();
  await mode("Advanced"); await select.selectOption(second); await editor.getByRole("textbox", { name: "Panel material description", exact: true }).fill("SYNTHETIC second-front exception"); await editor.getByRole("button", { name: "Apply to current project", exact: true }).click(); await select.selectOption(id);
  await tab("Drawings & PDF").click(); await details("Drawing settings & local preferences"); await page.getByRole("combobox", { name: "Drawing profile", exact: true }).selectOption("engineering"); await page.getByRole("combobox", { name: "Projection convention", exact: true }).selectOption("first-angle");
  await tab("Panel setup").click(); await select.selectOption(id); await mode("Basic");
  await guided.getByRole("button", { name: "Face B", exact: true }).click(); await guided.getByRole("button", { name: "Rotate visual panel 90 degrees", exact: true }).click(); await guided.getByRole("button", { name: "Selected front only", exact: true }).click(); await guided.getByRole("button", { name: "Left edge", exact: true }).click(); await guided.getByRole("button", { name: "No treatment", exact: true }).click();
  await guided.getByRole("button", { name: "Review proposal for 1 panel", exact: true }).click(); await guided.getByRole("checkbox", { name: "Confirm guided proposal scope and fields", exact: true }).check();
  await mode("Advanced"); await select.selectOption(second); await editor.getByRole("textbox", { name: "Panel material description", exact: true }).fill("SYNTHETIC pending Advanced exception"); await select.selectOption(id); await mode("Basic");
  pass("modified dimensions/count, exact company product, per-occurrence exception, first-angle engineering profile and two independent Basic/Advanced drafts");

  await button("Save project").click(); await expect(dialog).toContainText("without drafts"); await page.keyboard.press("Escape"); await expect(guided.getByRole("checkbox", { name: "Confirm guided proposal scope and fields", exact: true })).toBeChecked();
  const applied = await download("applied-only.draftelm.json", async () => { await button("Save project").click(); await dialog.getByRole("button", { name: "Download applied project", exact: true }).click(); }); assert.equal(applied.value.recovery, null); await expect(files.getByLabel("Project save status")).toContainText("Unsaved");
  await details("Save options & recovery", files); await files.getByRole("checkbox", { name: "Include pending panel drafts (uncommitted)", exact: true }).check();
  const complete = await download("with-draft.draftelm.json"); assert.equal(complete.value.recovery.panels.length, 2); assert.equal(complete.value.cataloguePins.length, 1); assert.equal(complete.value.recovery.panels[0].guided.scope.length, 1); assert(!("confirmed" in complete.value.recovery.panels[0]));
  await expect(files.getByLabel("Project save status")).toContainText("Matches downloaded"); pass("applied-only exclusion warning/cancellation, real applied-only download, optional draft recovery and no saved review consent");

  await tab("Drawings & PDF").click(); const appliedPDF = await pdf("applied-before.pdf"); await tab("Panel setup").click();
  await ws("Design").click(); await page.getByLabel("Carcass width (mm)", { exact: true }).fill("1100");
  await openJSON(complete.value); await expect(dialog).toContainText("1000 × 900 × 550 mm · 3 drawers"); await expect(dialog).toContainText("uncommitted"); await page.keyboard.press("Escape"); await expect(page.getByLabel("Carcass width (mm)", { exact: true })).toHaveValue("1100");
  await openJSON(complete.value); await confirm(); await expect(files.getByRole("textbox", { name: "Project name", exact: true })).toHaveValue("SYNTHETIC workshop recovery");
  await expect(guided.getByRole("group", { name: "Interactive panel face B", exact: true })).toBeVisible(); await expect(guided.getByRole("button", { name: "Left edge", exact: true })).toHaveAttribute("data-treatment-state", "none");
  await expect(guided.getByRole("button", { name: "Selected front only", exact: true })).toHaveAttribute("aria-pressed", "true"); await expect(guided.getByRole("region", { name: "Guided proposal review", exact: true })).toHaveCount(0);
  await guided.getByRole("button", { name: "Review proposal for 1 panel", exact: true }).click(); await expect(guided.getByRole("checkbox", { name: "Confirm guided proposal scope and fields", exact: true })).not.toBeChecked();
  await mode("Advanced"); await select.selectOption(second);
  const recoveredMaterial = editor.getByRole("textbox", { name: "Panel material description", exact: true });
  await expect(recoveredMaterial).toHaveValue("SYNTHETIC pending Advanced exception"); await expect(editor.getByRole("button", { name: "Undo draft change", exact: true })).toBeDisabled();
  await recoveredMaterial.fill("SYNTHETIC temporary after recovery"); await editor.getByRole("button", { name: "Undo draft change", exact: true }).click(); await expect(recoveredMaterial).toHaveValue("SYNTHETIC pending Advanced exception");
  await editor.getByRole("button", { name: "Restore applied values", exact: true }).click(); await expect(recoveredMaterial).toHaveValue("SYNTHETIC second-front exception"); await editor.getByRole("button", { name: "Undo draft change", exact: true }).click(); await expect(recoveredMaterial).toHaveValue("SYNTHETIC pending Advanced exception");
  await select.selectOption(id); await mode("Basic");
  await tab("Schedule").click(); await expect(rows).toHaveCount(23); await expect(rows.filter({ hasText: second }).first()).toContainText("SYNTHETIC second-front exception"); await expect(rows.filter({ hasText: id }).first()).toContainText("RECOVERY-1");
  await tab("Drawings & PDF").click(); await details("Drawing settings & local preferences"); await expect(page.getByRole("combobox", { name: "Projection convention", exact: true })).toHaveValue("first-angle");
  const recoveredPDF = await pdf("applied-after.pdf"); assert.deepEqual(streams(recoveredPDF), streams(appliedPDF));
  await ws("Design").click(); await expect(page.getByLabel("Carcass width (mm)", { exact: true })).toHaveValue("1000"); await expect(page.getByLabel("Drawer count (drawers)", { exact: true })).toHaveValue("3"); pass("cancelled replacement preserves modified live model; confirmed atomic restore recovers dimensions, products, exceptions, draft scope/edge and identical applied PDF");

  for (const bad of ["{", { ...complete.value, schemaVersion: 999 }, { ...complete.value, provenance: { ...complete.value.provenance, engineRevision: "unsupported" } }, { ...complete.value, cataloguePins: [] }, { ...complete.value, manufacturing: { ...complete.value.manufacturing, properties: { ...complete.value.manufacturing.properties, panels: complete.value.manufacturing.properties.panels.slice(1) } } }]) {
    await openJSON(bad); await expect(files.getByRole("alert")).toBeVisible(); await expect(dialog).toHaveCount(0); await expect(page.getByLabel("Carcass width (mm)", { exact: true })).toHaveValue("1000");
  }
  // A file picker cancellation does not fire an import or clear current work.
  const picker = page.waitForEvent("filechooser"); await button("Open project").click(); await (await picker).setFiles([]); await expect(page.getByLabel("Carcass width (mm)", { exact: true })).toHaveValue("1000");
  await openJSON(baseline.value); await expect(dialog).toContainText("900 × 850 × 500"); await page.keyboard.press("Escape"); await expect(files.getByRole("textbox", { name: "Project name", exact: true })).toHaveValue("SYNTHETIC workshop recovery");
  pass("invalid JSON, future version, engine mismatch, missing pins and missing occurrence reject without partial mutation; file chooser and preview cancellation preserve current work");

  await button("New project").click(); await page.keyboard.press("Escape"); await expect(files.getByRole("textbox", { name: "Project name", exact: true })).toHaveValue("SYNTHETIC workshop recovery"); await button("New project").click(); await dialog.getByRole("button", { name: "New reference project", exact: true }).click();
  await expect(page.getByLabel("Carcass width (mm)", { exact: true })).toHaveValue("900"); const fresh = await download("new-project.draftelm.json"); assert.notEqual(fresh.value.identity.id, complete.value.identity.id); assert.equal(fresh.value.manufacturing.properties.panels.length, 29); assert.equal(fresh.value.recovery, null);
  await page.getByLabel("Carcass width (mm)", { exact: true }).fill(""); await expect(page.getByRole("heading", { name: "Parameters need attention" })).toBeVisible(); await button("Save project").click(); await expect(files.getByRole("alert")).toBeVisible(); await page.getByLabel("Carcass width (mm)", { exact: true }).fill("1000");
  await page.getByRole("link", { name: "DRAFTELM", exact: true }).click(); await expect(dialog).toContainText("Leave this furniture project"); await page.keyboard.press("Escape");
  let unload = 0; page.on("dialog", d => { if (d.type() === "beforeunload") unload++; return d.accept(); }); await page.reload({ waitUntil: "networkidle" }); assert(unload > 0); pass("New project confirmation and new identity, invalid typed input safe save failure, dimension-only link/unload warnings");

  await page.setViewportSize({ width: 390, height: 844 }); await button("Open project").focus(); await page.keyboard.press("Tab"); await expect(button("Save project")).toBeFocused();
  await openJSON(complete.value); await expect(dialog).toBeVisible(); await page.keyboard.press("Tab"); assert(await page.evaluate(() => document.activeElement.closest("dialog") !== null)); await page.keyboard.press("Escape"); await expect(dialog).toHaveCount(0);
  await openJSON(complete.value); await confirm();
  for (const task of [async () => ws("Design").click(), async () => ws("Manufacturing").click(), async () => tab("Schedule").click(), async () => tab("Drawings & PDF").click()]) { await task(); assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); }
  await ws("Design").click(); await page.screenshot({ path: path.join(artifacts, "project-mobile.png"), fullPage: true });
  await page.setViewportSize({ width: 1500, height: 1100 }); await page.screenshot({ path: path.join(artifacts, "project-desktop.png"), fullPage: true }); pass("390px project workflow, keyboard control order, contained modal focus/Escape and responsive workspace transitions");
  // The PDF module is still lazy in this document (the earlier reload cleared it).
  // Hold that request, replace the session, then finish the obsolete export.
  let obsoleteDownloads = 0; page.on("download", () => obsoleteDownloads++);
  delayPDF = true; await ws("Manufacturing").click(); await tab("Drawings & PDF").click(); await page.getByRole("button", { name: "Export preliminary vector PDF", exact: true }).click();
  await expect.poll(() => delayedPDF).toBeGreaterThan(0);
  await openJSON(baseline.value); await confirm(); releasePDF(); await page.waitForLoadState("networkidle"); await page.waitForTimeout(2000);
  assert.equal(obsoleteDownloads, 0, "Replaced session downloaded an obsolete PDF"); await expect(page.getByLabel("Carcass width (mm)", { exact: true })).toHaveValue("900");
  pass("confirmed Open invalidates an in-flight lazy PDF export from the replaced project");
  assert.deepEqual(errors, []);
  const report = { result: "PASS", source: "Webpack production build artifacts", browser: browser.version(), checks, referencePages: 16, referencePdfCompared: comparedReference, restoredWidth: 1000, restoredHeight: 900, restoredDepth: 550, restoredDrawerCount: 3, restoredPanels: 23, draftCount: 2, comparedAppliedPdfPages: recoveredPDF.getPageCount(), errors };
  await fs.writeFile(path.join(artifacts, "verification.json"), JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2));
} catch (e) { await page.screenshot({ path: path.join(artifacts, "failure.png"), fullPage: true }).catch(() => {}); throw e; }
finally { await browser.close(); }
