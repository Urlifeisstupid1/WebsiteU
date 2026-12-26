// Checks what the 404 page suggests (src/lib/nearest.ts): `pnpm test:nearest`. Needs no build.
import assert from 'node:assert/strict';
import { nearest } from '../src/lib/nearest.ts';

const items = [
  { title: 'Gallery', href: '/gallery/' },
  { title: 'Projects', href: '/projects/' },
  { title: 'My home server: 15+ self-hosted services on one mini PC', href: '/projects/home-server/' },
  { title: 'Blog', href: '/blogs/' },
  { title: "The story behind my brother's Xbox 360", href: '/blogs/xbox-360-christmas/' },
  { title: 'CV', href: '/cv/' },
];
const first = (path) => nearest(path, items)[0]?.href;
assert.equal(first('/galery/'), '/gallery/');
assert.equal(first('/project'), '/projects/');
assert.equal(first('/blog/'), '/blogs/');
assert.equal(first('/projects/home-sever'), '/projects/home-server/');
assert.equal(first('/xbox360-christmas/'), '/blogs/xbox-360-christmas/');
assert.equal(first('/cv.html'), '/cv/');
for (const nothing of ['/wp-login.php', '/', '/zzzzzz/', '/%E2%9C%93/']) assert.deepEqual(nearest(nothing, items), [], nothing);
const from = performance.now();
nearest(`/${'galler'.repeat(20000)}/`, items);
assert.ok(performance.now() - from < 200, 'a very long address is still quick');
console.log('ok   404 suggestions');
