const test = require("node:test");
const assert = require("node:assert/strict");
const { partyNote } = require("../app.js");

test("Surface the largest travel party for reservations", () => {
  const early = { startDate: "2027-01-01", destination: "Kyoto", travellers: 4 };
  const later = { ...early, startDate: "2027-02-01", destination: "Seoul" };
  assert.equal(partyNote([later, early]), "Largest group: Kyoto (4)");
  assert.equal(partyNote([early, { ...later, travellers: 5 }]), "Largest group: Seoul (5)");
  assert.equal(partyNote([]), "No party sizes available");
});
