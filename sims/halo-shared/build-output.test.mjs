import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';

const file = 'teardown-out/dist/halo-live.html';
const html = await readFile(file, 'utf8');

test('Halo build emits its title, description, and no-JavaScript fallback', async () => {
  assert.match(html, /<title>AMD Ryzen AI Halo - Client AI devices - teardown<\/title>/);
  assert.match(html, /<meta name="description" content="A source-labeled, interactive educational exploration/);
  assert.match(html, /<link rel="icon" href="data:image\/svg\+xml,/);
  assert.match(html, /<noscript><main class="noscript-fallback">/);
  assert.match(html, /This page needs JavaScript for the interactive view/);
  assert.match(html, /Not affiliated with AMD\./);
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.ok((await stat(file)).size <= 1024 * 1024, 'built HTML must be no larger than 1 MB');
});

test('Halo build includes the configured device and the text-view control', () => {
  assert.match(html, /Ryzen AI Max\+ PRO 495, 192 GB/);
  assert.match(html, /Text view/);
  assert.match(html, /Sources/);
  assert.match(html, /Not repair guidance/);
});
