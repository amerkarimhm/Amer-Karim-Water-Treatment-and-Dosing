import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import T from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('two milligrams per litre over a thousand cubic metres is two kilograms', () => {
  const d = T.dose(2, 1000);
  assert.equal(d.litres, 1e6);
  assert.equal(d.massG, 2000);
  assert.equal(d.massKg, 2);
});

test('the dose scales with the volume', () => {
  assert.equal(T.dose(2, 250).massKg, 0.5);
});

test('500 cubic metres an hour over 25 square metres is 20 metres an hour', () => {
  assert.equal(T.filtration(500, 25).rateMPerHour, 20);
});

test('the area needed for a wanted rate is the flow over that rate', () => {
  assert.equal(T.areaForRate(500, 10).areaM2, 50);
});

test('a 2000 cubic metre tank at 500 an hour holds the water four hours', () => {
  const s = T.settling(2000, 500);
  assert.equal(s.hours, 4);
  assert.equal(s.minutes, 240);
});

test('a reading of 8 diluted to 5 with clean water at 1 takes 750 litres per thousand', () => {
  const d = T.dilution(8, 1, 5, 1000);
  assert.equal(d.cleanVolumeL, 750);
  assert.equal(d.totalVolumeL, 1750);
});

test('the dilution lands exactly on the limit', () => {
  const d = T.dilution(8, 1, 5, 1000);
  const final = (8 * 1000 + 1 * d.cleanVolumeL) / d.totalVolumeL;
  assert.ok(near(final, 5, 1e-9));
});

test('diluting with water that is already at the limit is refused', () => {
  assert.throws(() => T.dilution(8, 5, 5, 1000), /الماء النظيف اللي بتضيفه مش أقل من الحد/);
});

test('a reading already under the limit needs no dilution', () => {
  assert.throws(() => T.dilution(3, 1, 5, 1000), /القراءة أصلاً أقل من الحد/);
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => T.dose(0, 1000), /الجرعة لازم تكون أكبر من صفر/);
  assert.throws(() => T.dose(2, 0), /الحجم لازم يكون أكبر من صفر/);
  assert.throws(() => T.filtration(0, 25), /التصرف لازم يكون أكبر من صفر/);
  assert.throws(() => T.filtration(500, 0), /مساحة المرشح لازم تكون أكبر من صفر/);
  assert.throws(() => T.settling(2000, 0), /التصرف لازم يكون أكبر من صفر/);
  assert.throws(() => T.dilution(8, -1, 5, 1000), /قراءة الماء النظيف مش ممكن تكون سالبة/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Treatment);
  assert.equal(sandbox.Treatment.dose(2, 1000).massKg, 2);
});

test('the page loads the same library and converts nothing itself', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['Treatment.dose', 'Treatment.filtration', 'Treatment.settling', 'Treatment.dilution'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/\* 1000|\/ 1000/.test(pageSource), 'the page must not convert litres itself');
});
