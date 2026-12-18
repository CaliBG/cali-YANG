import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createFolderTrigger } from '../site/lib/credential-motion.ts';
import { credentials } from '../site/lib/credentials.ts';

// Scroll down, stop just inside the new opening zone, then scroll back up.
for (const [height, rise] of [[720, 96.5], [769, 118], [844, 118], [960, 112], [640, 124]]) {
  const trigger = createFolderTrigger();
  const move = bottom => trigger(bottom, height, rise);
  const start = Math.min(.83 * height + rise, height - 16);
  const end = .86 * height;
  assert(start > height * .85);
  assert.equal(move(start + 20), undefined);
  assert.equal(move(start), true);
  for (const step of [0, -2, 3, 1, 0, -8, 2]) assert.equal(move(start + step), undefined);
  assert.equal(move(end - 50), undefined);
  assert.equal(move(end), undefined);
  assert.equal(move(end + 1), false);
  assert.equal(move(end - 2), undefined);
  assert.equal(move(end - 20), true);
  assert.equal(move(height + 50), false);
  assert.equal(move(height * .5), true);
  assert.equal(createFolderTrigger()(height * .85, height, rise), true);
}

// Never publish the input documents alongside the web previews.
const expected = credentials.flatMap(({id}) => [id + '.webp', id + '-thumb.webp']).sort();
assert.deepEqual(readdirSync(new URL('../site/public/credentials/', import.meta.url)).sort(), expected);
assert.doesNotMatch(JSON.stringify(credentials), /https?:\/\//i);
const details = readFileSync(new URL('../site/components/home/Credentials.tsx', import.meta.url), 'utf8');
assert.doesNotMatch(details, /<a\s|\bhref=|查看原件|官方验证|官方网址|官方课程|\.pdf\b/i);
console.log('Credential scroll, reversal, deep link and preview-only asset checks passed.');
