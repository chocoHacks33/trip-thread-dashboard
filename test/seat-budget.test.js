const test = require("node:test");
const assert = require("node:assert/strict");
const { seatBudget } = require("../app.js");

test("Show each trip budget per traveller", () => {
  assert.equal(seatBudget({ budget: 100, travellers: 3 }), "$33 per traveller");
  for (const travellers of [undefined, 0, -1, 1.5]) {
    assert.equal(seatBudget({ budget: 100, travellers }), "Party size unknown");
  }
});
