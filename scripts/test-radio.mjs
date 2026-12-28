// Checks the radio (src/scripts/music/) against a made-up YouTube, with Music open whether or not
// the site has it shut: `pnpm test:radio`. Needs no build and no browser.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mock } from 'node:test';
import { pathToFileURL } from 'node:url';

// Vite is Astro's own, to read the site's TypeScript as the build does.
const { createServer } = await import(pathToFileURL(createRequire(createRequire(import.meta.url).resolve('astro')).resolve('vite')));
const vite = await createServer({
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
  plugins: [
    {
      name: 'music-open',
      enforce: 'pre',
      load(id) {
        if (id.endsWith('/src/site.ts')) return 'export const isOpen = () => true;';
        if (id.endsWith('/music.json')) return JSON.stringify({ title: 'Mix', tracks: ['a', 'b', 'c', 'd'].map((id) => ({ id, videoId: id, title: id, artist: id, durationSec: 60, thumb: '/x.jpg' })) });
      },
    },
  ],
});

// Just enough of a browser: the page's one element that matters is the player's frame.
const frames = new Set();
const html = { append: (el) => frames.add(el), toggleAttribute() {} };
const element = () => {
  const el = { setAttribute() {}, append() {}, dataset: {}, style: {}, remove: () => frames.delete(el) };
  return el;
};
const keys = [];
const pressM = () => keys.forEach((fn) => fn({ key: 'm', target: null }));
globalThis.window = globalThis;
Object.assign(globalThis, {
  location: { origin: 'https://site.test', href: 'https://site.test/', pathname: '/' },
  devicePixelRatio: 1,
  addEventListener: (type, fn) => type === 'keydown' && keys.push(fn),
  dispatchEvent() {},
  document: Object.assign(new EventTarget(), { documentElement: html, createElement: element }),
  MediaMetadata: class {},
  HTMLElement: class {},
  HTMLMediaElement: class {},
});
delete globalThis.BroadcastChannel;

/** YouTube's player: `ready` false is a slow connection, and videos in `broken` can't be played. */
let ready = true;
const broken = new Set();
const players = [];
class Player {
  constructor(...[, { events }]) {
    Object.assign(this, { events, asked: [], at: 0 });
    players.push(this);
    if (ready) queueMicrotask(() => events.onReady());
  }
  loadVideoById(id) {
    this.asked.push(id);
    this.id = id;
  }
  /** What YouTube says about the video once it has loaded. */
  settle() {
    if (broken.has(this.id)) this.events.onError({ data: 150 });
    else this.say(1);
  }
  say = (data) => this.events.onStateChange({ data });
  playVideo = () => this.say(1);
  pauseVideo = () => this.say(2);
  getCurrentTime = () => this.at;
  getDuration = () => 60;
  seekTo() {}
  setVolume() {}
  mute() {}
  unMute() {}
  cueVideoById() {}
}
Object.assign(globalThis, { YT: { Player } });

mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
const settled = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};
// M pressed on a page without the radio, before it loads: it arrives muted.
const sounds = await vite.ssrLoadModule('/src/scripts/sfx.ts');
pressM();
const radio = await vite.ssrLoadModule('/src/scripts/music/engine.ts');
const state = radio.snapshot();
assert.equal(state.muted, true, 'M from the page before still holds');
pressM();
assert.equal(state.muted, false, 'M again lets the music back');
// Muted with its own button, then M: the music and the little sounds never end up opposite.
radio.setMuted(true);
pressM();
assert.deepEqual([state.muted, sounds.isMuted()], [true, true], 'M mutes both');
pressM();

// A player that takes too long is taken away before the next try makes another.
ready = false;
radio.play();
await settled();
mock.timers.tick(15000);
await settled();
assert.equal(state.error, 'Could not reach YouTube');
ready = true;
radio.choose(0);
await settled();
assert.equal(frames.size, 1, 'one player on the page after a retry');
const player = players.at(-1);

// Paused while a broken track loads: nothing else starts, and the next play skips it.
broken.add('b');
player.settle();
radio.choose(1);
await settled();
radio.pause();
const before = player.asked.length;
player.settle();
await settled();
assert.equal(state.playing, false, 'still paused');
assert.equal(player.asked.length, before, 'no other track asked for');
radio.play();
await settled();
player.settle();
await settled();
player.settle();
assert.ok(state.playing && player.id !== 'b', 'the broken one is skipped');
broken.clear();

// Shuffle with repeat off: every track once, then it stops. Pressed again, it goes round again.
assert.equal(state.shuffle, true);
while (state.repeat !== 'off') radio.cycleRepeat();
for (let round = 0; round < 2; round++) {
  const heard = [state.index];
  for (let i = 0; i < 10 && state.playing; i++) {
    player.say(0);
    await settled();
    if (!state.playing) break;
    player.settle();
    heard.push(state.index);
  }
  assert.deepEqual(heard.sort(), [0, 1, 2, 3], 'each track once');
  assert.equal(state.playing, false, 'then it stops');
  radio.play();
  await settled();
}

await vite.close();
console.log('ok   the radio pauses, stops at the end and retries as it should');
process.exit();
