const assert = require("node:assert/strict");
const { test } = require("node:test");
const { check, rules: r } = require("../tiny-validate.js");

const one = (rule, value, all = {}) => check({ f: value, ...all }, { f: rule }).f;

test("required treats spaces, empty lists and missing values as blank", () => {
  for (const v of ["", "   ", undefined, null, [], false]) assert.equal(one(r.required(), v), "This is required");
  for (const v of ["a", "0", ["x"], true]) assert.equal(one(r.required(), v), undefined);
});

test("optional fields may be left empty", () => {
  assert.deepEqual(check({ email: "" }, { email: r.email(), other: r.min(5) }), {});
});

test("the first failing rule wins", () => {
  assert.equal(one([r.required("Need it"), r.min(8)], ""), "Need it");
  assert.equal(one([r.required(), r.min(8)], "abc"), "Use at least 8 characters. You have 3");
});

test("email and phone accept real-world input", () => {
  for (const v of ["ada@example.com", " ada@example.com ", "a+b@c.com.ng"]) assert.equal(one(r.email(), v), undefined, v);
  for (const v of ["ada@", "ada@site", "a b@c.com"]) assert.ok(one(r.email(), v), v);
  for (const v of ["08031234567", "0803 123 4567", "+234 803-123-4567"]) assert.equal(one(r.phoneNG(), v), undefined, v);
  for (const v of ["0803", "07111234567x", "+44 7911 123456"]) assert.ok(one(r.phoneNG(), v), v);
});

test("numbers allow commas and name the limit that was broken", () => {
  const rule = r.number({ min: 100, max: 50000 });
  assert.equal(one(rule, "12,500"), undefined);
  assert.equal(one(rule, "50"), "Enter 100 or more");
  assert.equal(one(rule, "60000"), "Enter 50,000 or less");
  assert.equal(one(rule, "lots"), "Enter a number");
});

test("same compares fields, even when the second is blank", () => {
  assert.equal(one(r.same("p"), "", { p: "secret" }), "These don't match");
  assert.equal(one(r.same("p"), "secret", { p: "secret" }), undefined);
});

test("a global regex gives the same answer twice", () => {
  const rule = r.pattern(/^\d+$/g);
  assert.equal(one(rule, "123"), undefined);
  assert.equal(one(rule, "123"), undefined);
});

test("your own rule is just a function", () => {
  const even = (v) => (Number(v) % 2 ? "Even numbers only" : null);
  assert.equal(one(even, "3"), "Even numbers only");
});
