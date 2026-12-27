// The console row's loop always lands on a real button, the same distance into the list. Run: node scripts/test-loop-row.mjs
import assert from 'node:assert/strict';
import { homeward } from '../src/scripts/loop-row.ts';

for (const [middle, lands] of [[0, 0], [999, 999], [1000, 0], [1500, 500], [-1, 999], [-1000, 0]]) assert.equal(middle + homeward(middle, 1000), lands, `${middle}`);
assert.equal(homeward(300, 0), 0, 'a wide screen, with no copies showing, stays put');
console.log('ok   the console row loops');
