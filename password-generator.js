export const CHARACTER_SETS = Object.freeze({
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+-=[]{};:,.<>/?|~",
});

function randomIndex(maximum) {
  // Discard the remainder so each index has the same probability.
  const limit = 2 ** 32 - (2 ** 32 % maximum);
  const random = new Uint32Array(1);

  do {
    globalThis.crypto.getRandomValues(random);
  } while (random[0] >= limit);

  return random[0] % maximum;
}

export function generatePassword(length, selectedTypes) {
  if (!Number.isInteger(length) || length < 1 || length > 20) {
    throw new RangeError("Choose a password length between 1 and 20.");
  }

  if (!Array.isArray(selectedTypes) || selectedTypes.length === 0) {
    throw new TypeError("Select at least one character type.");
  }

  const types = [...new Set(selectedTypes)];

  if (types.some((type) => !Object.hasOwn(CHARACTER_SETS, type))) {
    throw new TypeError("Select a valid character type.");
  }

  if (length < types.length) {
    throw new RangeError(`Use at least ${types.length} characters for your selected types.`);
  }

  if (!globalThis.crypto?.getRandomValues) {
    throw new Error("Secure random generation is unavailable in this browser.");
  }

  const sets = types.map((type) => CHARACTER_SETS[type]);
  const pool = sets.join("");
  let characters;

  // Resample complete candidates to keep all valid passwords equally likely,
  // while guaranteeing that every selected character type is represented.
  do {
    characters = Array.from({ length }, () => pool[randomIndex(pool.length)]);
  } while (!sets.every((set) => characters.some((character) => set.includes(character))));

  return characters.join("");
}

export function getPasswordStrength(password) {
  if (!password) return { level: 0, label: "" };

  const typeCount = Object.values(CHARACTER_SETS).filter((set) =>
    [...password].some((character) => set.includes(character)),
  ).length;

  // A simple UI rating based on length and variety, not a password audit.
  if (password.length < 6) return { level: 1, label: "Too weak!" };
  if (password.length < 10 || typeCount === 1) return { level: 2, label: "Weak" };
  if (password.length < 14 || typeCount === 2) return { level: 3, label: "Medium" };
  return { level: 4, label: "Strong" };
}
