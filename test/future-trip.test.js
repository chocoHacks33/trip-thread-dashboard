const test = require("node:test");
const assert = require("node:assert/strict");
const { getNextTrip } = require("../app.js");

test("Skip past departures in the next trip card", () => {
  const old = { startDate: "2027-02-13" };
  const current = { startDate: "2027-02-14" };
  const now = new Date(2027, 1, 14, 23);
  assert.equal(getNextTrip([current, old], now), current);
  assert.equal(getNextTrip([old], now), null);
});
