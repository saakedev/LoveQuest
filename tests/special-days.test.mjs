import assert from 'node:assert/strict';
import test from 'node:test';
import {
  activeOccurrences,
  anniversaryNumber,
  currentSpecialDay,
  jakartaDate,
  upcomingAnniversary,
} from '../src/utils/specialDays.ts';

test('on 2026-12-13 the next event is Christmas 2026', () => {
  const { occurrence, isActive } = currentSpecialDay(new Date('2026-12-13T12:00:00+07:00'));
  assert.equal(isActive, false);
  assert.equal(occurrence.id, 'christmas-2026');
  assert.equal(occurrence.start.toISOString(), '2026-12-24T17:00:00.000Z');
});

test('on 2026-12-26 Christmas 2026 is still active unless completed', () => {
  const now = new Date('2026-12-26T09:00:00+07:00');
  const open = currentSpecialDay(now);
  assert.equal(open.isActive, true);
  assert.equal(open.occurrence.id, 'christmas-2026');

  const done = currentSpecialDay(now, ['christmas-2026']);
  assert.equal(done.isActive, false);
  assert.equal(done.occurrence.id, 'new-year-2027');
});

test('completing one year does not hide the next', () => {
  const now = new Date('2027-12-26T09:00:00+07:00');
  const { occurrence, isActive } = currentSpecialDay(now, ['christmas-2026', 'christmas-2025']);
  assert.equal(isActive, true);
  assert.equal(occurrence.id, 'christmas-2027');
});

test('on 2026-08-15 the birthday is active', () => {
  const { occurrence, isActive } = currentSpecialDay(new Date('2026-08-15T10:00:00+07:00'));
  assert.equal(isActive, true);
  assert.equal(occurrence.id, 'birthday-2026');
});

test('the active window covers the day plus the following seven days', () => {
  const birthday = (iso) => activeOccurrences(new Date(iso)).some((o) => o.id === 'birthday-2026');
  assert.equal(birthday('2026-08-11T23:59:59+07:00'), false);
  assert.equal(birthday('2026-08-12T00:00:00+07:00'), true);
  assert.equal(birthday('2026-08-19T23:59:59+07:00'), true);
  assert.equal(birthday('2026-08-20T00:00:00+07:00'), false);
});

test('anniversary number for 2027-10-16 is 4', () => {
  assert.equal(anniversaryNumber(2026), 3);
  assert.equal(anniversaryNumber(2027), 4);
  const upcoming = upcomingAnniversary(new Date('2026-12-13T00:00:00Z'));
  assert.equal(upcoming.year, 2027);
  assert.equal(upcoming.number, 4);
  assert.equal(upcoming.isToday, false);
  assert.equal(upcoming.start.toISOString(), '2027-10-15T17:00:00.000Z');
});

test('on Oct 16 in Jakarta the anniversary is today', () => {
  const day = upcomingAnniversary(new Date('2027-10-15T18:00:00Z'));
  assert.equal(day.isToday, true);
  assert.equal(day.number, 4);
  const after = upcomingAnniversary(new Date('2027-10-16T17:00:00Z'));
  assert.equal(after.isToday, false);
  assert.equal(after.year, 2028);
});

test('2026-12-24T17:00:00Z is Christmas day in Jakarta', () => {
  assert.deepEqual(jakartaDate(new Date('2026-12-24T17:00:00Z')), { year: 2026, month: 12, day: 25 });
  assert.deepEqual(jakartaDate(new Date('2026-12-24T16:59:59Z')), { year: 2026, month: 12, day: 24 });
  const { occurrence, isActive } = currentSpecialDay(new Date('2026-12-24T17:00:00Z'));
  assert.equal(isActive, true);
  assert.equal(occurrence.id, 'christmas-2026');
});
