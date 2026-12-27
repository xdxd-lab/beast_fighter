'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../js/core/settings.js'), 'utf8');
const key = 'beast-brawl.settings.v1';

function load(storage) {
  const page = { localStorage: storage };
  vm.runInNewContext(source, page);
  return page.BeastBrawl.Settings;
}

function volumes(settings) {
  return ['masterVolume', 'musicVolume', 'sfxVolume', 'muted'].map(k => settings.get(k));
}

test('new, blocked and corrupt stores start at 50% with mute off', () => {
  for (const storage of [undefined, { getItem() { throw Error('blocked'); } }, { getItem: () => '{' }]) {
    assert.deepEqual(volumes(load(storage)), [0.5, 0.5, 0.5, false]);
  }
});

test('saved levels including zero and mute survive loading until an explicit reset', () => {
  for (const saved of [[0.8, 0.6, 0.85, false], [0, 0, 0, true], [1, 0, 0.35, true]]) {
    const [masterVolume, musicVolume, sfxVolume, muted] = saved;
    const data = new Map([[key, JSON.stringify({ masterVolume, musicVolume, sfxVolume, muted })]]);
    const storage = { getItem: k => data.get(k), setItem: (k, v) => data.set(k, v) };
    const settings = load(storage);
    assert.deepEqual(volumes(settings), saved);
    settings.set('tempo', 2);
    assert.deepEqual(volumes(load(storage)), saved);
    settings.reset();
    assert.deepEqual(volumes(load(storage)), [0.5, 0.5, 0.5, false]);
  }
});

test('only invalid or missing channels fall back, out-of-range changes are ignored', () => {
  const settings = load({ getItem: () => '{"masterVolume":0,"musicVolume":2,"muted":true}' });
  for (const value of [-1, 1.1, NaN, '0']) settings.set('sfxVolume', value);
  assert.deepEqual(volumes(settings), [0, 0.5, 0.5, true]);
});
