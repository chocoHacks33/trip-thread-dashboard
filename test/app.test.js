const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createTripRow,
  escapeHtml,
  formatCurrency,
  formatDate,
  getBudgetSnapshot,
  getNextTrip,
  getTripSummary,
  loadBudgetTarget,
  normalizeBudgetTarget,
  parseLocalDate,
  sortTripsByDate,
  saveBudgetTarget,
  trips
} = require("../app.js");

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

test("budget target summary shows remaining room and overspend percentages", () => {
  assert.deepEqual(getBudgetSnapshot(trips.slice(0, 2), 6000), {
    target: 6000,
    planned: 5600,
    remaining: 400,
    percent: 93
  });
  assert.equal(getBudgetSnapshot(trips.slice(0, 2), 5000).remaining, -600);
});

test("budget targets persist through storage and recover from invalid values", () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };

  assert.equal(loadBudgetTarget(storage), 20000);
  assert.equal(saveBudgetTarget(storage, "24000"), 24000);
  assert.equal(loadBudgetTarget(storage), 24000);
  assert.equal(normalizeBudgetTarget("not-a-budget"), 20000);
});
