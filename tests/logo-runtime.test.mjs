import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../public/ucfr-logo-runtime.js', import.meta.url), 'utf8');

test('social previews point to a static PNG with the advertised dimensions', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const tags = new Map(Array.from(
    html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)"/g),
    ([, key, value]) => [key, value]
  ));
  const url = new URL(tags.get('og:image'));
  assert.equal(url.origin, new URL(tags.get('og:url')).origin);
  assert.equal(url.protocol, 'https:');
  assert.equal(tags.get('og:image:secure_url'), url.href);
  assert.equal(tags.get('twitter:image'), url.href);
  assert.equal(tags.get('og:image:type'), 'image/png');
  const png = await readFile(new URL('../public' + url.pathname, import.meta.url));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), Number(tags.get('og:image:width')));
  assert.equal(png.readUInt32BE(20), Number(tags.get('og:image:height')));
});

function runLogoRuntime(engine) {
  const intervals = new Map();
  const observers = [];
  const window = {
    CAFRMemberCards: engine,
    fetch: async () => new Response(''),
    addEventListener() {},
    setInterval: (callback) => { intervals.set(1, callback); return 1; },
    clearInterval: (id) => intervals.delete(id),
    setTimeout() {},
  };
  const context = vm.createContext({
    window, Request,
    document: {
      readyState: 'complete', documentElement: {},
      querySelectorAll: () => [], addEventListener() {},
    },
    MutationObserver: class {
      constructor(callback) { observers.push(callback); }
      observe() {}
    },
  });
  vm.runInContext(source, context);
  return { window, intervals, observers };
}

test('the frozen card API can be adapted without modifying its existing methods', () => {
  const originalPrint = () => 'original';
  const download = () => 'download';
  const original = Object.freeze({ printSvg: originalPrint, download });
  const h = runLogoRuntime(original);
  assert.equal(original.printSvg, originalPrint);
  assert.equal(h.window.CAFRMemberCards.download, download);
  assert.equal(h.window.CAFRMemberCards.printSvg, h.window.UCFRPrintMemberCard);
  assert.equal(Object.isFrozen(h.window.CAFRMemberCards), true);
});

test('repeated DOM mutations keep the adapted API and stop the discovery timer', () => {
  const h = runLogoRuntime(Object.freeze({ printSvg() {} }));
  const adapted = h.window.CAFRMemberCards;
  for (let i = 0; i < 20; i += 1) h.observers[0]([]);
  h.intervals.get(1)();
  assert.equal(h.window.CAFRMemberCards, adapted);
  assert.equal(h.intervals.size, 0);
});

test('a card API loaded after the logo script is adapted once it becomes available', () => {
  const h = runLogoRuntime(undefined);
  h.intervals.get(1)();
  assert.equal(h.intervals.size, 1);
  h.window.CAFRMemberCards = Object.freeze({ printSvg() {} });
  h.intervals.get(1)();
  assert.equal(h.window.CAFRMemberCards.printSvg, h.window.UCFRPrintMemberCard);
  assert.equal(h.intervals.size, 0);
});
