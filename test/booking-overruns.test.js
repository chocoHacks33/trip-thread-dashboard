const test = require("node:test");
const assert = require("node:assert/strict");
const { overrunNote } = require("../app.js");

test("Flag booking overruns across individual trips", () => {
  const within = { budget: 500, booked: 100 };
  const over = { budget: 100, booked: 130 };
  assert.equal(overrunNote([within, over, over]), "$60 above individual limits");
  assert.equal(overrunNote([{ budget: 20, booked: 20 }]), "No budget overruns");
});
