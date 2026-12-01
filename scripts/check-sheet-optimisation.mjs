/** Reproduce engine evidence/benchmarks after compiling tests/tsconfig.json.
 * All formats/processes are explicitly invented, never supplier/machine data. */
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';
import { getHeapStatistics } from 'node:v8';
const require = createRequire(import.meta.url);
const compiled = process.env.DRAFTELM_COMPILED_ROOT || '/private/tmp/draftelm-5n1a/compiled';
const out = process.env.DRAFTELM_NESTING_EVIDENCE || '/private/tmp/draftelm-5n1a/engine-evidence';
const scope = process.env.DRAFTELM_NESTING_SCOPE || 'all';
const caseCount = process.env.DRAFTELM_NESTING_CASE ? Number(process.env.DRAFTELM_NESTING_CASE) : null;
const { planningFixture, refreshFixture, referencePlanningFixture } = require(path.join(compiled, 'tests/sheetOptimisationFixtures.js'));
const { createPlanningJob, solvePlanningJob, validateCurrentPlanningResult, renderPlanningEvidence } = require(path.join(compiled, 'src/manufacturing/nesting/index.js'));
const { provisionalProperty } = require(path.join(compiled, 'src/manufacturing/properties.js'));
const { createDemoChestSpecification, generateFurniture } = require(path.join(compiled, 'src/furniture/index.js'));
const { createPanelManufacturingDocument } = require(path.join(compiled, 'src/manufacturing/properties.js'));
await fs.mkdir(out, { recursive: true });
const report = { environment: { node: process.version, platform: process.platform, arch: process.arch, cpu: os.cpus()[0].model, logicalCpus: os.cpus().length, memoryBytes: os.totalmem() }, planningOnly: true, manufacturingReady: false, benchmarks: [], examples: [] };
if (scope === 'benchmarks' || scope === 'examples') {
  try { const previous = JSON.parse(await fs.readFile(path.join(out, 'validation.json'), 'utf8')); if (scope === 'benchmarks') report.examples = previous.examples; report.benchmarks = previous.benchmarks; } catch { /* First isolated case. */ }
}
const checkpoint = () => fs.writeFile(path.join(out, 'validation.json'), JSON.stringify(report, null, 2));
async function example(name, f) {
  const job = createPlanningJob(f), result = solvePlanningJob(job, f);
  const validation = validateCurrentPlanningResult(job, result, f);
  if (!validation.valid) throw Error(JSON.stringify(validation));
  for (const s of result.sheets) await fs.writeFile(path.join(out, `${name}-${s.id}.svg`), renderPlanningEvidence(job, result, f, s.id));
  await fs.writeFile(path.join(out, `${name}-result.json`), JSON.stringify(result, null, 2));
  const summary = { name, scope: result.scope, reconciliation: result.reconciliation, groups: new Set(job.included.map(c => c.groupId)).size, metrics: result.metrics, search: result.search, validation: 'PASS', blockedCodes: [...new Set(job.blocked.flatMap(b => b.diagnostics.map(d => d.code)))], stock: job.stocks.map(s => ({ identity: s.identity.id, u: s.sheetU, v: s.sheetV, thickness: s.thickness, grain: s.grainAxis })) };
  report.examples.push(summary); console.log(JSON.stringify(summary)); await checkpoint();
}
if (scope !== 'benchmarks') {
const grid = planningFixture(Array.from({ length: 4 }, () => ({ u: 600, v: 400 })), 1203, 803);
await example('analytical-grid', grid);
const grain = planningFixture([{ u: 600.25, v: 400.5 }, { u: 420.5, v: 310.25 }, { u: 1600, v: 1400 }], 1000, 1400);
grain.settings.trim = { left: 7.5, right: 12.5, top: 10, bottom: 20 }; grain.settings.kerf = 3.25;
grain.document.panels.forEach(p => { p.grain = provisionalProperty({ direction: 'longitudinal', sense: 'positive' }, 'Invented directional grain'); });
grain.stocks[0].grainAxis = 'v'; grain.stocks[0].grainSense = 'positive'; refreshFixture(grain);
await example('grain-and-oversize', grain);
await example('configured-reference', referencePlanningFixture());
const partial = referencePlanningFixture(); partial.config.assignments = partial.config.assignments.filter(a => /drawer-\d+\/front$/.test(a.scope.key)); refreshFixture(partial);
await example('partial-reference', partial);
const unresolved = referencePlanningFixture(); unresolved.source = generateFurniture(createDemoChestSpecification()); unresolved.document = createPanelManufacturingDocument(unresolved.source); unresolved.config.assignments = []; unresolved.reviews = []; refreshFixture(unresolved);
await example('unresolved-reference', unresolved);
}
if (scope !== 'examples') for (const count of caseCount === null ? [11, 29, 100, 500] : [caseCount]) {
  console.log(`BENCHMARK START ${count}`);
  const start = performance.now();
  const f = count === 11 ? planningFixture([], 1800, 2400, (() => { const s = createDemoChestSpecification(); s.drawerCount = 1; return generateFurniture(s); })()) : count === 29 ? referencePlanningFixture() : planningFixture(Array.from({ length: count }, (_, i) => ({ u: 180 + (i * 73 % 660) + .25, v: 140 + (i * 47 % 460) + .5 })), 1800, 2400, undefined, true);
  const captured = performance.now(); console.log(`BENCHMARK CAPTURE ${count}: ${(captured - start).toFixed(1)} ms`);
  const job = createPlanningJob(f), prepared = performance.now(); console.log(`BENCHMARK JOB ${count}: ${(prepared - captured).toFixed(1)} ms`);
  const result = solvePlanningJob(job, f), solved = performance.now(); console.log(`BENCHMARK SOLVE ${count}: ${(solved - prepared).toFixed(1)} ms`);
  const validation = validateCurrentPlanningResult(job, result, f), checked = performance.now();
  if (!validation.valid) throw Error(JSON.stringify(validation));
  const bench = { targetComponents: count, actualComponents: job.demand.length, assignmentMode: count >= 100 ? 'explicit-shared-project-profile' : 'exact-individual-assignments', nodeExecArgv: process.execArgv, heapLimitBytes: getHeapStatistics().heap_size_limit, captureMs: captured - start, jobPreparationMs: prepared - captured, solveWithCurrentRevalidationMs: solved - prepared, independentCurrentValidationMs: checked - solved, totalMs: checked - start, metrics: result.metrics, search: result.search, rssBytes: process.memoryUsage().rss, validation: 'PASS', trials: 1 };
  report.benchmarks = report.benchmarks.filter(b => b.targetComponents !== count); report.benchmarks.push(bench); report.benchmarks.sort((a, b) => a.targetComponents - b.targetComponents); console.log(JSON.stringify(bench)); await checkpoint();
}
await fs.writeFile(path.join(out, 'validation.json'), JSON.stringify(report, null, 2));
await fs.writeFile(path.join(out, 'index.html'), `<!doctype html><title>DRAFTELM 5N.1A illustrative engine evidence</title><h1>Planning only — no production authority</h1>${report.examples.map(e => `<h2>${e.name}</h2><pre>${JSON.stringify(e, null, 2)}</pre>${Array.from({ length: e.metrics.sheets }, (_, i) => `<p><a href="${e.name}-sheet-${i + 1}.svg">Sheet ${i + 1}: stock, blanks, kerf, residuals and cut tree</a></p>`).join('')}`).join('')}`);
