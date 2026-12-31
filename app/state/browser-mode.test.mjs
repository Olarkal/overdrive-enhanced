import assert from 'node:assert/strict';
import { register } from 'node:module';
import test from 'node:test';
register('data:text/javascript,' + encodeURIComponent(`const stubs = {
  '@ps5-react/core': 'export const FileSystem = globalThis.stub.fs; export const WebBrowser = { status: () => globalThis.stub.engine };',
  './saved-choice.js': 'export const savedChoice = (key, modes) => { const at = globalThis.stub; return { get: () => at.saved ?? modes[0], set: (next) => { at.saved = next; }, use: () => at.saved ?? modes[0] }; };',
  './state-dir.js': 'export const titleDir = () => "/t";' };
export async function resolve(specifier, context, next) {
  return stubs[specifier] ? { url: 'data:text/javascript,' + encodeURIComponent(stubs[specifier] + '//' + (context.parentURL.split('?')[1] ?? '')), shortCircuit: true } : next(specifier, context);
}`));

let count = 0;
async function load({ saved, files = [], engine = { state: 'ready' } } = {}) {
  const there = new Set(files);
  globalThis.stub = { saved, engine, fs: { exists: (path) => there.has(path), remove: (path) => there.delete(path), mkdir() {}, writeFile: (path) => there.add(path) } };
  return { ...await import(`./browser-mode.js?${++count}`), there };
}

test("the console browser is the Enhanced default; the embedded engine is opt-in", async () => {
  const fresh = await load();
  assert.equal(fresh.browserMode(), 'console');
  assert.equal(fresh.builtInBrowser(), false);
  assert.deepEqual([...fresh.there], ['/t/browser/console']);
  const chosen = await load({saved: 'builtin'});
  assert.equal(chosen.builtInBrowser(), true);
  assert.deepEqual([...chosen.there], ['/t/browser/enhanced-enabled']);
  assert.equal((await load({saved: 'builtin', engine: {state: 'failed', detail: 'loader'}})).builtInBrowser(), false);
});

test("changing mode synchronizes markers; explicit opt-in clears the crash guard", async () => {
  const app = await load({saved: 'builtin', files: ['/t/browser/failed']});
  assert.ok(app.there.has('/t/browser/failed'));
  app.setBrowserMode('console');
  assert.ok(app.there.has('/t/browser/console'));
  assert.ok(!app.there.has('/t/browser/enhanced-enabled'));
  app.setBrowserMode('builtin');
  assert.deepEqual([...app.there], ['/t/browser/enhanced-enabled']);
});

test('migration keeps the crash guard and clears inconsistent markers', async () => {
  const normal = await load({files: ['/t/browser/enhanced-enabled']});
  assert.deepEqual([...normal.there], ['/t/browser/console']);
  const optIn = await load({saved: 'builtin', files: ['/t/browser/console', '/t/browser/failed']});
  assert.deepEqual([...optIn.there].sort(), ['/t/browser/enhanced-enabled','/t/browser/failed']);
});
