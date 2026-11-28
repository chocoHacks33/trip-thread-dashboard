const test = require("node:test");
const assert = require("node:assert/strict");

const {
  buildTripsCsv,
  createTripRow,
  escapeCsvCell,
  escapeHtml,
  formatCurrency,
  formatDate,
  getNextTrip,
  getTripSummary,
  parseLocalDate,
  protectSpreadsheetValue,
  sortTripsByDate,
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

test("trip exports include every planning field in departure order", () => {
  const csv = buildTripsCsv([trips[1], trips[0]]);
  const lines = csv.split("\r\n");

  assert.equal(lines.length, 3);
  assert.match(lines[0], /"Destination".*"Booked USD".*"Transport"/);
  assert.match(lines[1], /"Kyoto","Japan","2027-02-14"/);
  assert.match(lines[2], /"Da Nang","Vietnam","2027-04-03"/);
});

test("CSV cells escape quotes and neutralize spreadsheet formulas", () => {
  assert.equal(escapeCsvCell('Osaka, "Japan"'), '"Osaka, ""Japan"""');
  assert.equal(protectSpreadsheetValue("=IMPORTXML(A1)"), "'=IMPORTXML(A1)");
  assert.equal(protectSpreadsheetValue("  +SUM(1,2)"), "'  +SUM(1,2)");

  const csv = buildTripsCsv([{ ...trips[0], destination: "=2+2" }]);
  assert.match(csv, /"'=2\+2"/);
});
