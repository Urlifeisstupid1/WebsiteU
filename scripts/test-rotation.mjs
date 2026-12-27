// Checks that the plaza's bubbles say everything of a kind before any of it again, even when the kind's
// list is swapped (the doodles, every few minutes): `pnpm test:rotation`.
import assert from 'node:assert/strict';
import { Rotation } from '../src/components/plaza/rotation.ts';

const posts = [1, 2, 3, 4, 5, 6];
let said = [];
const queue = new Rotation(() => 'picture', posts, (post) => said.includes(post));
for (let i = 0; i < 600; i++) {
  queue.set('picture', posts);
  const post = queue.peek();
  queue.skip();
  assert(!said.includes(post), `${post} came again after only ${said}`);
  said.push(post);
  if (said.length === posts.length) said = [];
}
console.log('ok   each bubble shows once before any shows again');
