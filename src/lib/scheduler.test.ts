import assert from 'node:assert/strict';
import test from 'node:test';
import { scheduleTasks, supportsResource, type ScheduleSlot, type ScheduleTask } from './scheduler.ts';

const at = (hours: number, minutes = 0) => new Date(Date.UTC(2026, 10, 29, hours, minutes)).toISOString();
const slot = (id: string, from: number, to: number, light = true, internet = light): ScheduleSlot => ({ id, start: at(from), end: at(to), light, internet });
const task = (id: string, durationMinutes: number, tag: ScheduleTask['tag'] = 'none', extra: Partial<ScheduleTask> = {}): ScheduleTask => ({ id, title: id, durationMinutes, priority: 1, tag, ...extra });

test('filters slots according to light, internet, and no-resource tags', () => {
  const darkWithInternet = slot('night', 22, 24, false, true);
  assert.equal(supportsResource(darkWithInternet, 'light'), false);
  assert.equal(supportsResource(darkWithInternet, 'internet'), true);
  assert.equal(supportsResource(darkWithInternet, 'none'), true);
});

test('finds an overnight slot and skips expired slots', () => {
  const result = scheduleTasks([slot('night', 0, 3, true)], [task('book', 45, 'light')], Date.parse(at(1)));
  assert.equal(result.placements[0].status, 'scheduled');
  assert.equal(result.placements[0].segments[0].start, at(1));
});

test('schedules whole tasks into short windows when they fit', () => {
  const result = scheduleTasks([slot('short', 8, 9, true)], [task('quick', 30)], Date.parse(at(7)));
  assert.equal(result.placements[0].status, 'scheduled');
});

test('continues searching later windows for a contiguous non-splittable task', () => {
  const slots = [
    { ...slot('too-short', 8, 9, true), end: at(8, 15) },
    slot('long-enough', 9, 10, true),
  ];
  const result = scheduleTasks(slots, [task('quick', 30)], Date.parse(at(7)));
  assert.equal(result.placements[0].status, 'scheduled');
  assert.equal(result.placements[0].segments[0].slotId, 'long-enough');
});

test('splits a task over short windows when allowed', () => {
  const slots = [slot('first', 8, 9), slot('second', 10, 11)];
  const result = scheduleTasks(slots, [task('long', 90, 'none', { allowSplit: true })], Date.parse(at(7)));
  assert.equal(result.placements[0].status, 'scheduled');
  assert.equal(result.placements[0].segments.length, 2);
});

test('marks insufficient time for attention and reports overlapping slots', () => {
  const result = scheduleTasks([slot('a', 8, 9), slot('b', 8, 9)], [task('long', 120)], Date.parse(at(7)));
  assert.equal(result.placements[0].status, 'unscheduled');
  assert.equal(result.placements[0].reason, 'insufficient-time');
  assert.ok(result.conflicts.length > 0);
});

test('marks overdue work as expired', () => {
  const result = scheduleTasks([slot('later', 9, 10)], [task('late', 20, 'none', { dueAt: at(8, 30) })], Date.parse(at(9)));
  assert.equal(result.placements[0].status, 'unscheduled');
  assert.equal(result.placements[0].reason, 'expired');
});
