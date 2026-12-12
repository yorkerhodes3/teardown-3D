import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const page = await readFile(new URL('./index.html', import.meta.url), 'utf8');

test('client placeholder is a clear, static no-JavaScript page', () => {
  assert.match(page, /<html lang="en">/);
  assert.match(page, /<title>Client AI devices - AMD Ryzen AI Halo<\/title>/);
  assert.match(page, /M0 deployment placeholder/);
  assert.match(page, /not implemented yet/);
  assert.match(page, /Not affiliated with AMD\./);
  assert.doesNotMatch(page, /<script\b/i);
});

test('client placeholder does not expose rack controls or navigation', () => {
  assert.doesNotMatch(page, /rack dashboard|BOM editor|risk signals|lenovo-live\.html/i);
  assert.doesNotMatch(page, /<a\b/i);
});
