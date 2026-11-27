/** Chrome checks against production artifacts. DRAFTELM_CAPTURE_BEFORE=1 captures the prior build only. */
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { PDFDocument, PDFRawStream, decodePDFRawStream } from "pdf-lib";
import { createHash } from "node:crypto";
const require = createRequire(import.meta.url), { chromium, expect } = require(process.env.DRAFTELM_PLAYWRIGHT_MODULE || "@playwright/test");
const root = fileURLToPath(new URL("../", import.meta.url)), artifacts = process.env.DRAFTELM_UX_ARTIFACTS || path.join(os.tmpdir(), "draftelm-5ux5c");
await fs.mkdir(artifacts, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1500, height: 1100 }, acceptDownloads: true });
const checks = [], errors = []; page.on("pageerror", e => errors.push(e.message));
await page.route("**/*", async route => { const url = new URL(route.request().url()), file = url.pathname === "/furniture" ? path.join(root, ".next/server/app/furniture.html") : url.pathname.startsWith("/_next/static/") ? path.join(root, ".next", url.pathname.slice(7)) : null; try { if (!file) throw Error(); await route.fulfill({ body: await fs.readFile(file), contentType: { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" }[path.extname(file)] || "application/octet-stream" }); } catch { await route.fulfill({ status: 404, body: "" }); } });
const ws = text => page.getByRole("tablist", { name: "Furniture workspaces", exact: true }).getByRole("tab").filter({ hasText: text });
const tab = name => page.getByRole("tab", { name, exact: true });
const editor = page.getByRole("region", { name: "Panel manufacturing properties", exact: true }), guided = editor.getByRole("region", { name: "Guided manufacturing proposal", exact: true });
const select = editor.getByRole("combobox", { name: "Manufacturing panel occurrence", exact: true });
const groups = editor.getByRole("group", { name: "Manufacturing component groups", exact: true });
const pass = text => { checks.push(text); console.log(`PASS: ${text}`); };
async function capture(name) { await page.evaluate(() => scrollTo(0, 0)); await page.screenshot({ path: path.join(artifacts, `${name}.png`) }); }
try {
  await page.goto("http://draftelm-all-groups.local/furniture", { waitUntil: "networkidle" }); await ws("Manufacturing").click();
  if (process.env.DRAFTELM_CAPTURE_BEFORE) {
    for (const [name, group, id] of [["carcass", "Carcass", "chest/carcass/base"], ["back", "Carcass", "chest/carcass/back"], ["drawer-boxes", "Drawer boxes", "chest/drawer-1/bottom"]]) { await groups.getByRole("button", { name: new RegExp(group) }).click(); await select.selectOption(id); await capture(`before-${name}`); }
    await fs.writeFile(path.join(artifacts, "before.json"), JSON.stringify({ source: "Prior Phase 5UX.4 production build", viewport: { width: 1500, height: 1100 }, errors }, null, 2));
    assert.deepEqual(errors, []); console.log("Before captures complete.");
  } else {
    const files = page.getByRole("region", { name: "Project files", exact: true });
    const review = guided.getByRole("region", { name: "Guided proposal review", exact: true });
    const dialog = page.getByRole("dialog");
    async function group(name) { await groups.getByRole("button", { name: new RegExp(`^${name}`) }).click(); }
    async function role(name) { await editor.getByRole("group", { name: "Component roles", exact: true }).getByRole("button", { name, exact: true }).click(); }
    async function details(text, scope = page) { const s = scope.getByText(text, { exact: true }).filter({ visible: true }); if (await s.locator("..").getAttribute("open") === null) await s.click(); }
    async function mode(value) { await editor.getByRole("button", { name: value, exact: true }).click(); }
    async function prepare(n) { await guided.getByRole("button", { name: `Review proposal for ${n} ${n === 1 ? "panel" : "panels"}`, exact: true }).click(); await expect(review).toBeVisible(); }
    async function apply(n) { await prepare(n); await expect(review.getByRole("button", { name: "Apply reviewed proposal", exact: true })).toBeDisabled(); await review.getByRole("checkbox", { name: "Confirm guided proposal scope and fields", exact: true }).check(); await review.getByRole("button", { name: "Apply reviewed proposal", exact: true }).click(); }
    async function board(name, version = 1) { await guided.getByRole("button", { name: /^Board material/ }).click(); await guided.getByRole("button", { name: /^Browse board products/ }).click(); await guided.getByRole("button", { name: `Propose ${name} version ${version}`, exact: true }).click(); }
    async function save(name) { const event = page.waitForEvent("download"); await files.getByRole("button", { name: "Save project", exact: true }).click(); const download = await event; assert(download.suggestedFilename().endsWith(".draftelm.json")); const file = path.join(artifacts, name); await download.saveAs(file); return JSON.parse(await fs.readFile(file, "utf8")); }
    async function open(value) { await page.getByLabel("Open DRAFTELM project file", { exact: true }).setInputFiles({ name: "SYNTHETIC-all-groups.draftelm.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(value)) }); await expect(dialog).toBeVisible(); await dialog.getByRole("button", { name: "Replace current project", exact: true }).click(); }
    async function pdf(name) { const event = page.waitForEvent("download"); await page.getByRole("button", { name: "Generate draft PDF", exact: true }).click(); const download = await event; const file = path.join(artifacts, name); await download.saveAs(file); return PDFDocument.load(await fs.readFile(file)); }
    const streams = d => d.getPages().map(p => { const c = p.node.Contents(); return (c?.asArray ? c.asArray() : [c]).filter(Boolean).map(ref => { const stream = d.context.lookup(ref); return stream instanceof PDFRawStream ? createHash("sha256").update(decodePDFRawStream(stream).decode()).digest("hex") : ""; }); });
    const canonical = value => JSON.stringify((function visit(v) { return Array.isArray(v) ? v.map(visit) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([k, x]) => [k, visit(x)])) : v; })(value));
    await expect(groups.getByRole("button")).toHaveCount(4);
    for (const [name, n] of [["Drawer fronts", 4], ["Carcass panels", 4], ["Back panel", 1], ["Drawer boxes", 20]]) await expect(groups.getByRole("button", { name: new RegExp(`^${name}`) })).toContainText(`${n} ${n === 1 ? "panel" : "panels"}`);
    const reference = await save("reference.draftelm.json");
    await tab("Drawings & PDF").click(); const referencePdf = await pdf("reference.pdf"); assert.equal(referencePdf.getPageCount(), 16);
    assert.deepEqual(streams(referencePdf), streams(await PDFDocument.load(await fs.readFile(process.env.DRAFTELM_UX_BASELINE_PDF || "/private/tmp/draftelm-project-workspaces/reference-package.pdf"))));
    await tab("Panel setup").click();
    for (const size of [{ width: 1500, height: 1100 }, { width: 1280, height: 900 }]) {
      await page.setViewportSize(size);
      for (const [name, panelRole, id] of [["Carcass panels", "Top & base · 2", "chest/carcass/base"], ["Back panel", null, "chest/carcass/back"], ["Drawer boxes", "Bottoms · 4", "chest/drawer-1/bottom"]]) {
        await group(name); if (panelRole) await role(panelRole); await select.selectOption(id); await page.evaluate(() => scrollTo(0, 0));
        const rect = await guided.getByRole("group", { name: "Interactive panel face A", exact: true }).locator("rect").first().boundingBox(); assert(rect && rect.y >= 0 && rect.y + rect.height < size.height - 20, `${name} diagram outside ${size.width}: ${JSON.stringify(rect)}`);
        if (size.width === 1500) await capture(`after-${name === "Carcass panels" ? "carcass" : name === "Back panel" ? "back" : "drawer-boxes"}`);
      }
    }
    await page.setViewportSize({ width: 1500, height: 1100 });
    pass("four-group counts, 1500/1280 desktop preview beside controls, before/after captures and unchanged 16-page reference PDF");
    // Default role scopes cannot silently include other construction roles.
    await group("Carcass panels"); await role("Sides · 2"); await expect(select.locator("option")).toHaveCount(3); await expect(guided.getByRole("button", { name: "All 2 carcass sides", exact: true })).toHaveAttribute("aria-pressed", "true");
    await group("Drawer boxes"); for (const [label, n] of [["Sides · 8", 8], ["Fronts & rears · 8", 8], ["Bottoms · 4", 4]]) { await role(label); await expect(select.locator("option")).toHaveCount(n + 1); await expect(guided.getByRole("button", { name: /^All / })).toHaveAttribute("aria-pressed", "true"); }
    await group("Back panel"); await guided.getByRole("button", { name: "Add provisional board", exact: true }).click(); await guided.getByRole("textbox", { name: "Custom board name", exact: true }).fill("SYNTHETIC back board"); await guided.getByRole("textbox", { name: "Custom board manufacturer", exact: true }).fill("SYNTHETIC workshop source"); await guided.getByRole("textbox", { name: "Custom board sku", exact: true }).fill("SYNTH-BACK-6"); await guided.getByRole("button", { name: "Use custom board in proposal", exact: true }).click(); await apply(1);
    const entry = (id, stockMaterialId, nominalThicknessMm, version = 1) => ({ id, name: `SYNTHETIC ${id}`, kind: "material", version, owner: { kind: "company", id: "SYNTHETIC-workshop" }, syntheticExample: true, specification: { status: "provisional", reason: "SYNTHETIC TEST ONLY; no source approval", value: { kind: "material", stockMaterialId, nominalThicknessMm, manufacturerCodes: [{ manufacturerId: "SYNTHETIC-maker", code: `${id}-${version}` }], supplierCodes: [], product: { schemaVersion: 1, manufacturer: "SYNTHETIC-maker", product: "SYNTHETIC workshop board", decor: "SYNTHETIC decor", sku: `${id}-${version}` } } } });
    const lib = { schemaVersion: 1, id: "local-manufacturing", entries: [entry("board-18", "demo-sheet", 18), entry("board-18", "demo-sheet", 18, 2), entry("board-12", "demo-plywood", 12), entry("board-6", "demo-plywood", 6)] };
    await page.evaluate(v => localStorage.setItem("draftelm.manufacturing-catalogue.v1", JSON.stringify(v)), lib); await details("Manufacturing libraries · 1 versions"); await editor.getByRole("button", { name: "Load libraries", exact: true }).click();
    await group("Carcass panels"); await role("Top & base · 2"); await board("SYNTHETIC board-18");
    await guided.getByRole("button", { name: "Face B", exact: true }).click(); await guided.getByRole("button", { name: "Rotate visual panel 90 degrees", exact: true }).click();
    const left = guided.getByRole("button", { name: "Left edge", exact: true }); await left.click(); const physical = await left.getAttribute("data-physical-edge"); await guided.getByRole("button", { name: "No treatment", exact: true }).click(); await expect(left).toHaveAttribute("data-treatment-state", "none"); await apply(2);
    await group("Back panel"); await group("Carcass panels"); await expect(select).toHaveValue("chest/carcass/base"); await expect(left).toHaveAttribute("data-physical-edge", physical); await expect(left).toHaveAttribute("data-treatment-state", "none");
    await role("Sides · 2"); await board("SYNTHETIC board-18"); await apply(2);
    await group("Drawer boxes"); await role("Sides · 8"); await board("SYNTHETIC board-12"); await details("Choose occurrences · 8 selected", guided); await guided.getByRole("checkbox", { name: "Propose to chest/drawer-4/right", exact: true }).uncheck(); await apply(7);
    await role("Fronts & rears · 8"); await board("SYNTHETIC board-12"); await apply(8);
    await role("Bottoms · 4"); await board("SYNTHETIC board-6"); await apply(4);
    await guided.getByRole("button", { name: /^Board material/ }).click(); await guided.getByRole("button", { name: /^Browse board products/ }).click(); await expect(guided.getByRole("button", { name: "Propose SYNTHETIC board-18 version 1", exact: true })).toBeDisabled(); await guided.getByRole("textbox", { name: "Search board products", exact: true }).fill("board-6-1"); await expect(guided.locator('[aria-label="board product results"]').getByRole("button", { name: /^Propose/ })).toHaveCount(1);
    await page.getByRole("dialog", { name: "Select board product", exact: true }).getByRole("button", { name: "Cancel", exact: true }).click();
    pass("all structural roles use shared Basic, exact stock/thickness products, provisional custom back, excluded occurrence and persistent horizontal physical edge");
    await group("Carcass panels"); await role("Sides · 2"); await select.selectOption("chest/carcass/left"); await mode("Advanced"); await editor.getByRole("combobox", { name: "Face A surface finish", exact: true }).selectOption("specified"); await editor.getByRole("textbox", { name: "Face A finish code", exact: true }).fill("SYNTHETIC left-only finish"); await editor.getByRole("button", { name: "Apply to current project", exact: true }).click();
    await mode("Basic"); await guided.getByRole("button", { name: /^Good face, grain/ }).click(); await guided.getByRole("button", { name: "Grain", exact: true }).click(); await guided.getByRole("button", { name: "Non-directional", exact: true }).click(); await prepare(2); await expect(review).toContainText("Existing individual specifications preserved"); await apply(2);
    await mode("Advanced"); await select.selectOption("chest/carcass/right"); await editor.getByRole("textbox", { name: "Panel material description", exact: true }).fill("SYNTHETIC right-only material"); await editor.getByRole("button", { name: "Apply to current project", exact: true }).click(); await select.selectOption("chest/carcass/left"); await mode("Basic"); await board("SYNTHETIC board-18", 2); await prepare(2); await expect(review).toContainText("Different existing specifications"); await review.getByRole("checkbox", { name: "Confirm guided proposal scope and fields", exact: true }).check();
    await group("Drawer boxes"); await role("Bottoms · 4"); await mode("Advanced"); await editor.getByRole("textbox", { name: "Panel material description", exact: true }).fill("SYNTHETIC pending bottom"); await mode("Basic");
    await group("Back panel"); await guided.getByRole("button", { name: /^Good face, grain/ }).click(); await guided.getByRole("button", { name: "Grain", exact: true }).click(); await guided.getByRole("button", { name: /Along displayed width/ }).click();
    await group("Carcass panels"); await expect(select).toHaveValue("chest/carcass/left"); await expect(review).toBeVisible();
    await tab("Drawings & PDF").click(); await details("Drawing settings & local preferences"); await page.getByRole("combobox", { name: "Drawing profile", exact: true }).selectOption("engineering"); await page.getByRole("combobox", { name: "Projection convention", exact: true }).selectOption("first-angle"); const appliedPdf = await pdf("multi-role-before.pdf"); await tab("Panel setup").click();
    await files.getByRole("textbox", { name: "Project name", exact: true }).fill("SYNTHETIC all-group recovery"); await details("Save options & recovery", files); await files.getByRole("checkbox", { name: "Include pending panel drafts (uncommitted)", exact: true }).check(); const saved = await save("multi-role.draftelm.json");
    assert.equal(saved.schemaVersion, 1); assert.equal(saved.recovery.panels.length, 3); assert(saved.cataloguePins.some(p => p.entry.version === 1) && saved.cataloguePins.some(p => p.entry.version === 2));
    await ws("Design").click(); await page.getByLabel("Carcass width (mm)", { exact: true }).fill("1000"); await open(saved); const roundTrip = await save("multi-role-roundtrip.draftelm.json");
    assert.deepEqual(roundTrip.specification, saved.specification); assert.deepEqual(roundTrip.manufacturing, saved.manufacturing); assert.deepEqual(roundTrip.recovery, saved.recovery); assert.deepEqual(roundTrip.cataloguePins, saved.cataloguePins);
    await prepare(2); await expect(review.getByRole("checkbox", { name: "Confirm guided proposal scope and fields", exact: true })).not.toBeChecked();
    await group("Drawer boxes"); await role("Bottoms · 4"); await mode("Advanced"); await expect(editor.getByRole("textbox", { name: "Panel material description", exact: true })).toHaveValue("SYNTHETIC pending bottom"); await mode("Basic"); await group("Carcass panels");
    await tab("Drawings & PDF").click(); assert.deepEqual(streams(await pdf("multi-role-after.pdf")), streams(appliedPdf));
    await tab("Schedule").click(); const rows = page.locator('[data-manufacturing-row]'); await expect(rows).toHaveCount(29); await expect(rows.filter({ hasText: "chest/carcass/left" }).first()).toContainText("SYNTHETIC left-only finish"); await expect(rows.filter({ hasText: "chest/drawer-4/right" }).first()).not.toContainText("SYNTHETIC board-12"); await expect(rows.filter({ hasText: "chest/carcass/back" }).first()).toContainText("SYNTH-BACK-6");
    pass("role exceptions, compact destructive comparison, three retained drafts, exact version-1 Save/Open and identical regenerated multi-role PDF");
    // v1 older broad scopes remain data, not implicit consent or a silent migration.
    const legacy = structuredClone(reference), back = legacy.manufacturing.properties.panels.find(p => p.componentId === "chest/carcass/back"), draft = structuredClone(saved.recovery.panels.find(p => p.componentId === back.componentId));
    draft.baseRecordFingerprint = canonical(back); draft.guided.scope = legacy.manufacturing.properties.panels.filter(p => p.assemblyId === "chest/carcass").map(p => p.componentId); legacy.cataloguePins = saved.cataloguePins;
    legacy.presentation = { workspace: "manufacturing", selectedIds: [back.componentId], activeId: back.componentId }; legacy.manufacturing.mode = "basic"; legacy.manufacturing.area = "panels"; legacy.recovery = { schemaVersion: 1, projectId: legacy.identity.id, engineeringRevision: legacy.provenance.engineeringRevision, appliedFingerprint: canonical(legacy.manufacturing.properties), panels: [draft] };
    await open(legacy); await expect(guided.getByRole("alert").first()).toContainText("Recovered scope crosses"); await expect(guided.getByRole("button", { name: "Review proposal for 5 panels", exact: true })).toBeEnabled(); await guided.getByRole("button", { name: "Review proposal for 5 panels", exact: true }).click(); await expect(review).toHaveCount(0);
    const retainedLegacy = await save("legacy-retained.draftelm.json"); assert.deepEqual(retainedLegacy.recovery.panels[0].guided.scope, draft.guided.scope); assert.deepEqual(retainedLegacy.manufacturing.properties, legacy.manufacturing.properties);
    await guided.getByRole("button", { name: "Selected panel only", exact: true }).click(); await prepare(1); await expect(review.getByRole("checkbox", { name: "Confirm guided proposal scope and fields", exact: true })).toBeEnabled();
    pass("older five-panel carcass draft remains intact in schema v1; explicit narrowing required before Basic review");
    const mirrored = structuredClone(reference); mirrored.manufacturing.properties.panels.find(p => p.componentId === "chest/carcass/right").orientation.u.sign = -1; mirrored.presentation = { workspace: "manufacturing", selectedIds: ["chest/carcass/left"], activeId: "chest/carcass/left" }; mirrored.manufacturing.mode = "basic"; mirrored.manufacturing.area = "panels";
    await open(mirrored); await guided.getByRole("button", { name: /^Good face, grain/ }).click(); await guided.getByRole("button", { name: "Grain", exact: true }).click(); await guided.getByRole("button", { name: /Along displayed width/ }).click(); await prepare(2); await expect(review.getByRole("alert").first()).toContainText("orientation differs"); await expect(review.getByRole("checkbox", { name: "Confirm guided proposal scope and fields", exact: true })).toBeDisabled(); await guided.getByRole("button", { name: "Selected panel only", exact: true }).click(); await apply(1);
    pass("same-role mirrored frames still block atomic group Apply; explicitly selected occurrence remains usable");
    await open(reference); await ws("Design").click(); await page.getByLabel("Carcass height (mm)", { exact: true }).fill("1050"); await page.getByLabel("Drawer count (drawers)", { exact: true }).fill("5"); await ws("Manufacturing").click(); await expect(groups.getByRole("button", { name: /^Drawer fronts/ })).toContainText("5 panels"); await expect(groups.getByRole("button", { name: /^Drawer boxes/ })).toContainText("25 panels"); await expect(groups.getByRole("button", { name: /^Drawer boxes/ })).toBeDisabled(); await editor.getByRole("checkbox", { name: "Reviewed surviving panel identities and orientation", exact: true }).check(); await editor.getByRole("button", { name: "Carry reviewed edits as provisional", exact: true }).click(); await dialog.getByRole("button", { name: "Confirm replacement", exact: true }).click(); await group("Drawer boxes"); await role("Bottoms · 5"); await expect(select.locator("option")).toHaveCount(6);
    for (const [name, id] of [["Carcass panels", "chest/carcass/left"], ["Back panel", "chest/carcass/back"], ["Drawer boxes", "chest/drawer-1/bottom"]]) {
      await group(name); if (name === "Carcass panels") await role("Sides · 2"); if (name === "Drawer boxes") await role("Bottoms · 5"); await select.selectOption(id);
      await guided.getByRole("button", { name: "Face B", exact: true }).click(); await guided.getByRole("button", { name: "Rotate visual panel 90 degrees", exact: true }).click();
      const key = await guided.getByRole("button", { name: "Left edge", exact: true }).getAttribute("data-physical-edge"); await guided.getByRole("combobox", { name: "Visual edge selection", exact: true }).focus(); await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter");
      await mode("Advanced"); await mode("Basic"); await ws("Design").click(); await ws("Manufacturing").click(); await expect(select).toHaveValue(id); await expect(guided.getByRole("button", { name: "Left edge", exact: true })).toHaveAttribute("data-physical-edge", key);
      await page.setViewportSize({ width: 390, height: 844 }); assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await guided.getByRole("button", { name: "Left edge", exact: true }).focus(); await page.keyboard.press("Enter"); await expect(guided.getByRole("button", { name: "No treatment", exact: true })).toBeVisible(); await capture(`mobile-${name.replaceAll(" ", "-").toLowerCase()}`); await page.setViewportSize({ width: 1500, height: 1100 });
    }
    pass("dynamic five-drawer counts, side/back/bottom B/90 mapping, accessible edge selection, retained mode/workspace selection and 390px keyboard containment");
    assert.deepEqual(errors, []);
    await fs.writeFile(path.join(artifacts, "verification.json"), JSON.stringify({ result: "PASS", source: "Final Webpack production artifacts", browser: browser.version(), checks, reference: { groups: [4, 4, 1, 20], panels: 29, pdfPages: referencePdf.getPageCount(), referencePdfStreamsMatched: true }, projectSchema: saved.schemaVersion, recoveredDrafts: saved.recovery.panels.length, recoveredPins: saved.cataloguePins.length, multiRolePdfPages: appliedPdf.getPageCount(), errors }, null, 2));

  }
} catch (e) { await page.screenshot({ path: path.join(artifacts, "failure.png"), fullPage: true }).catch(() => {}); throw e; }
finally { await browser.close(); }
