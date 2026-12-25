import test from "node:test";
import assert from "node:assert/strict";
import { CHARACTER_SETS, generatePassword, getPasswordStrength } from "../password-generator.js";

const types = Object.keys(CHARACTER_SETS);

test("every combination respects length, allowed characters, and required types", () => {
  for (let mask = 1; mask < 2 ** types.length; mask += 1) {
    const selected = types.filter((_, index) => mask & (1 << index));
    const allowed = selected.map((type) => CHARACTER_SETS[type]).join("");

    for (let length = selected.length; length <= 20; length += 1) {
      for (let sample = 0; sample < 10; sample += 1) {
        const password = generatePassword(length, selected);
        assert.equal(password.length, length);
        assert.ok([...password].every((character) => allowed.includes(character)));
        for (const type of selected) {
          assert.ok([...password].some((character) => CHARACTER_SETS[type].includes(character)));
        }
      }
    }
  }
});

test("invalid lengths fail before generating a password", () => {
  for (const length of [0, -1, 21, 100, 1.5, NaN, Infinity, "10", undefined]) {
    assert.throws(() => generatePassword(length, ["lowercase"]), RangeError);
  }
});

test("at least one known character type is required", () => {
  for (const selected of [[], null, undefined, "lowercase", ["unknown"], ["toString"], ["__proto__"]]) {
    assert.throws(() => generatePassword(10, selected), TypeError);
  }
});

test("length must accommodate every selected character type", () => {
  assert.throws(() => generatePassword(3, types), /at least 4/);
  assert.throws(() => generatePassword(1, ["uppercase", "lowercase"]), /at least 2/);
  assert.equal(generatePassword(4, types).length, 4);
});

test("duplicate types are treated as a single inclusion option", () => {
  const password = generatePassword(1, ["numbers", "numbers"]);
  assert.equal(password.length, 1);
  assert.ok(CHARACTER_SETS.numbers.includes(password));
});

test("strength rating covers the empty state and all four levels", () => {
  const cases = [
    ["", { level: 0, label: "" }],
    ["aB3!", { level: 1, label: "Too weak!" }],
    ["aB3!ef", { level: 2, label: "Weak" }],
    ["abcdefghijklmnopqrst", { level: 2, label: "Weak" }],
    ["aB3defGhiJ", { level: 3, label: "Medium" }],
    ["aBcDeFgHiJkLmNoPqRsT", { level: 3, label: "Medium" }],
    ["aB3!efGhIjKlMn", { level: 4, label: "Strong" }],
  ];

  for (const [password, expected] of cases) {
    assert.deepEqual(getPasswordStrength(password), expected);
  }
});
