'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SOURCE = fs.readFileSync(path.join(__dirname, '../js/render/pilot.js'), 'utf8');

// Load pilot.js in a bare window and ask which asset tier it would pick.
function tier({ search = '', connection, coarse = false, width = 1440, height = 900 } = {}) {
  const window = {
    BeastBrawl: { ReleaseArt: { fighterIds: [] }, Arenas: {}, Intros: {} },
    location: { search },
    navigator: connection === undefined ? {} : { connection },
    innerWidth: width,
    innerHeight: height,
    matchMedia: query => ({ matches: coarse && query === '(pointer: coarse)' }),
  };
  vm.runInNewContext(SOURCE, { window, URLSearchParams });
  return window.BeastBrawl.PilotArt.mediaTier();
}

test('without the Network Information API, touch takes lite and desktop takes hi', () => {
  assert.equal(tier({ coarse: true }), 'lite');
  assert.equal(tier({ coarse: true, width: 1366, height: 1024 }), 'lite');
  assert.equal(tier({ coarse: false }), 'hi');
});

test('with a connection report, a coarse pointer alone does not demote', () => {
  const fast = { effectiveType: '4g', downlink: 10 };
  assert.equal(tier({ coarse: true, connection: fast }), 'hi');
  assert.equal(tier({ connection: fast }), 'hi');
  assert.equal(tier({ connection: { effectiveType: '3g', downlink: 1.5 } }), 'lite');
  assert.equal(tier({ connection: { effectiveType: '4g', saveData: true } }), 'lite');
  assert.equal(tier({ connection: { effectiveType: '4g', downlink: 0.6 } }), 'lite');
});

test('small viewports take lite; ?media= overrides every rule', () => {
  assert.equal(tier({ width: 390, height: 844 }), 'lite');
  assert.equal(tier({ width: 844, height: 390 }), 'lite');
  assert.equal(tier({ search: '?media=hi', coarse: true }), 'hi');
  assert.equal(tier({ search: '?media=lite' }), 'lite');
});
