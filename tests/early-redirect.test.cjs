// The early redirect in index.html must send every game address to the same file as the site's own redirect pages.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const pairs = (text) => Object.fromEntries([...text.matchAll(/"(\/(?:play|simulation)[^"]*)":\s*"([^"]+)"/g)].map((m) => [m[1], m[2]]));

test('early redirect matches the play route table', () => {
  const early = pairs(read('index.html'));
  const routes = pairs(read('src/pages/PlayRedirect.tsx'));
  assert.ok(Object.keys(routes).length >= 7);
  for (const [address, file] of Object.entries(routes)) assert.strictEqual(early[address], file, address);
  assert.deepStrictEqual(Object.keys(early).sort(), [...Object.keys(routes), '/simulation'].sort());
});

test('Simulation opens the same screen as the site redirect page', () => {
  const entry = read('src/pages/SimulationRedirect.tsx').match(/WIRED_GAME_ENTRY = "\/wired-game\/([^"]+)"/)[1];
  assert.strictEqual(pairs(read('index.html'))['/simulation'], entry);
});
