const test = require("node:test");
const assert = require("node:assert/strict");
const { countryNote } = require("../app.js");

test("Count distinct countries across travel plans", () => {
  const visits = [{ country: "Japan" }, { country: " japan " }, {}, { country: " " }];
  assert.equal(countryNote(visits), "1 country");
  assert.equal(countryNote([...visits, { country: "Australia" }]), "2 countries");
  assert.equal(countryNote([]), "0 countries");
});
