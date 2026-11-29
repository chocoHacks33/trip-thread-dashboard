const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createTripRow,
  escapeHtml,
  formatCurrency,
  formatDate,
  getBookingProgress,
  getNextTrip,
  getTripSummary,
  parseLocalDate,
  sortTripsByDate,
  trips
} = require("../app.js");

test("booking progress is rounded and safely constrained", () => {
  assert.equal(getBookingProgress({ budget: 3200, booked: 2140 }), 67);
  assert.equal(getBookingProgress({ budget: 0, booked: 20 }), 0);
  assert.equal(getBookingProgress({ budget: 100, booked: -10 }), 0);
  assert.equal(getBookingProgress({ budget: 100, booked: 150 }), 100);
});

test("trip rows expose accessible booking progress", () => {
  const row = createTripRow(trips[0]);

  assert.match(row, /role="progressbar"/);
  assert.match(row, /aria-label="Kyoto booking progress"/);
  assert.match(row, /aria-valuenow="67"/);
  assert.match(row, /67% of budget/);
});

test("starter data contains varied, complete travel plans", () => {
  assert.equal(trips.length, 6);
  assert.ok(new Set(trips.map((trip) => trip.status)).size >= 3);
  assert.ok(trips.every((trip) => trip.destination && trip.startDate && trip.budget > 0));
});

test("trip summary totals budgets, bookings, and travellers", () => {
  assert.deepEqual(getTripSummary(trips.slice(0, 2)), {
    count: 2,
    budget: 5600,
    booked: 2760,
    travellers: 5
  });
});

test("trips are sorted without mutating their input", () => {
  const sample = [trips[2], trips[0], trips[1]];
  const sorted = sortTripsByDate(sample);

  assert.deepEqual(sorted.map((trip) => trip.id), [1, 2, 3]);
  assert.deepEqual(sample.map((trip) => trip.id), [3, 1, 2]);
});

test("next trip returns the earliest departure and handles empty data", () => {
  assert.equal(getNextTrip([trips[3], trips[1]]).destination, "Da Nang");
  assert.equal(getNextTrip([]), null);
});

test("dates use local calendar components instead of UTC parsing", () => {
  const date = parseLocalDate("2027-02-14");

  assert.equal(date.getFullYear(), 2027);
  assert.equal(date.getMonth(), 1);
  assert.equal(date.getDate(), 14);
  assert.match(formatDate("2027-02-14"), /14 Feb 2027/);
});

test("currency and table rows produce readable, escaped output", () => {
  assert.equal(formatCurrency(3200), "$3,200");
  assert.equal(escapeHtml("<Kyoto & beyond>"), "&lt;Kyoto &amp; beyond&gt;");
  assert.match(createTripRow(trips[0]), /Kyoto/);
  assert.match(createTripRow({ ...trips[0], destination: "<b>Trip</b>" }), /&lt;b&gt;Trip&lt;\/b&gt;/);
});
