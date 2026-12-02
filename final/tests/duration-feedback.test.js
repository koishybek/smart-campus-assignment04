// Issue #2: regression tests for the duration feedback from Issue #1 (Practice #13).
// Fictional data only; booking rules and data must stay unchanged.
import test from "node:test";
import assert from "node:assert/strict";
import { ROOMS, NOW } from "../src/data/rooms.js";
import { checkAvailability } from "../src/domain/availability.js";
import { validateSlot } from "../src/domain/time.js";

const room = id => ROOMS.find(r => r.id === id);
const req = (start, end, date = "2026-11-09") => ({ date, start, end });

test("#2: 121 minutes is rejected with the length, the limit and the latest end time", () => {
  const v = validateSlot(req("15:00", "17:01"), NOW);
  assert.equal(v.ok, false);
  assert.equal(v.code, "too-long");
  assert.equal(
    v.message,
    "Too long: 15:00–17:01 is 121 minutes. Bookings are limited to 120 minutes — choose an end time no later than 17:00."
  );
  const r = checkAvailability(room("R-520"), req("15:00", "17:01"), NOW);
  assert.equal(r.available, false);
  assert.equal(r.status, "invalid");
  assert.equal(r.message, v.message);
});

test("#2: exactly 120 minutes is still accepted", () => {
  assert.equal(validateSlot(req("15:00", "17:00"), NOW).ok, true);
  assert.equal(checkAvailability(room("R-520"), req("15:00", "17:00"), NOW).available, true);
});

test("#2: 0 minutes keeps the existing 'end after start' message", () => {
  const v = validateSlot(req("15:00", "15:00"), NOW);
  assert.equal(v.ok, false);
  assert.equal(v.code, "order");
  assert.equal(v.message, "End time must be after start time.");
  const r = checkAvailability(room("R-520"), req("15:00", "15:00"), NOW);
  assert.equal(r.available, false);
  assert.equal(r.status, "invalid");
});

test("#2: the latest end time is computed from the start, not hard-coded", () => {
  const v = validateSlot(req("09:30", "12:00"), NOW); // 150 minutes
  assert.match(v.message, /09:30–12:00 is 150 minutes/);
  assert.match(v.message, /no later than 11:30\.$/);
});

test("#2: overlap, blocked room and adjacent intervals are unchanged", () => {
  assert.equal(checkAvailability(room("R-204"), req("10:30", "11:30"), NOW).status, "conflict");
  assert.equal(checkAvailability(room("R-415"), req("15:00", "16:00"), NOW).status, "blocked");
  assert.equal(checkAvailability(room("R-204"), req("11:00", "13:00"), NOW).available, true); // touches end of 10:00 and start of 13:00
  assert.equal(checkAvailability(room("R-204"), req("09:00", "10:00"), NOW).available, true); // touches start of 10:00 booking
});

test("#2: booking data is frozen and unchanged after every kind of check", () => {
  // Review T2 (corrected): ROOMS is deep-frozen, so a mutation would throw. Assert the freeze
  // explicitly and run every result path, not only the 121-minute one, before comparing.
  assert.ok(Object.isFrozen(ROOMS) && ROOMS.every(r => Object.isFrozen(r) && Object.isFrozen(r.bookings)));
  const before = structuredClone(ROOMS);
  const results = [
    checkAvailability(room("R-520"), req("15:00", "17:01"), NOW).status, // too long
    checkAvailability(room("R-520"), req("15:00", "17:00"), NOW).status, // available
    checkAvailability(room("R-204"), req("10:30", "11:30"), NOW).status, // conflict
    checkAvailability(room("R-415"), req("15:00", "16:00"), NOW).status  // blocked
  ];
  assert.deepEqual(results, ["invalid", "available", "conflict", "blocked"]);
  assert.deepEqual(ROOMS, before);
});
