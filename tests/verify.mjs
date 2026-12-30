import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const builds = ['PDForge (1).html', 'PDForge (2).html'];
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

for (const file of builds) {
  const html = read(file);

  assert.match(html, /<!DOCTYPE html>/i, `${file}: missing doctype`);
  assert.match(html, /pdfjsLib\.getDocument\(/, `${file}: missing PDF.js loader`);
  assert.match(
    html,
    /getDocument\(\{data:new Uint8Array\(buf\),isEvalSupported:false\}\)/,
    `${file}: PDF.js must disable eval for untrusted PDFs`
  );

  // Every inline script must at least parse; browser globals are not executed here.
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
    .map((m) => m[1])
    .filter((body) => body.trim());
  assert.ok(scripts.length > 0, `${file}: no inline script found`);
  for (const body of scripts) {
    assert.doesNotThrow(() => new vm.Script(body, { filename: file }), `${file}: inline script syntax error`);
  }

  assert.doesNotMatch(html, /[?&]key=['"\s]*\+/, `${file}: API key must not be placed in a URL query string`);
  assert.match(html, /'x-goog-api-key':geminiApiKey/, `${file}: API key must use the request header`);
  assert.match(html, /sessionStorage\.getItem\('pdforge_(?:gkey|gemini_key)'\)/, `${file}: API key must be session-scoped`);
  assert.doesNotMatch(html, /localStorage\.(getItem|setItem)\('pdforge_(?:gkey|gemini_key)'/, `${file}: API key must not persist in localStorage`);
  assert.doesNotMatch(
    html,
    /pr-docinfo'\)\.innerHTML\s*=\s*'File: '\s*\+\s*f\.name/,
    `${file}: filename must not be written with innerHTML`
  );
  assert.match(html, /pr-docinfo'\);di\.textContent=''/, `${file}: filename must be rendered with textContent`);
}

assert.ok(fs.existsSync(path.join(root, 'LICENSE')), 'missing LICENSE');
assert.ok(fs.existsSync(path.join(root, 'SECURITY.md')), 'missing SECURITY.md');
const workflow = read('.github/workflows/ci.yml');
assert.match(workflow, /node tests\/verify\.mjs/);

console.log('PDForge verification passed.');
