import { CHARACTER_SETS } from "/password-generator.js";

const results = [];
const form = document.querySelector("#generator-form");
const length = document.querySelector("#length");
const output = document.querySelector("#length-value");
const password = document.querySelector("#password");
const copy = document.querySelector("#copy-button");
const feedback = document.querySelector("#copy-feedback");
const copyError = document.querySelector("#copy-error");
const error = document.querySelector("#form-error");
const strength = document.querySelector("#strength");
const checkboxes = [...form.querySelectorAll('[name="characters"]')];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function check(name, run) {
  try {
    await run();
    results.push({ name, passed: true });
  } catch (failure) {
    results.push({ name, passed: false, error: failure.message });
  }
}

function configure(value, types) {
  length.value = String(value);
  length.dispatchEvent(new Event("input", { bubbles: true }));
  for (const checkbox of checkboxes) {
    if (checkbox.checked !== types.includes(checkbox.value)) checkbox.click();
  }
}

function submit() {
  form.requestSubmit();
}

function clipboard(writeText) {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: writeText ? { writeText } : undefined,
  });
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

await document.fonts.ready;

await check("Initial state and local font", () => {
  assert(password.value === "", "No password should be generated implicitly");
  assert(copy.disabled, "Copy should be disabled before generation");
  assert(length.value === "10" && output.value === "10", "Default length should be 10");
  assert(strength.dataset.level === "0", "Strength should start empty");
  assert(document.fonts.check('700 18px "JetBrains Mono"'), "Local font should be loaded");
});

await check("Slider value, progress, and zero-length validation", () => {
  configure(20, ["uppercase"]);
  assert(output.value === "20", "Length label should follow the slider");
  assert(length.style.getPropertyValue("--range-progress") === "100%", "Track should fill to 100%");
  configure(0, ["uppercase"]);
  submit();
  assert(!error.hidden && error.textContent.includes("between 1 and 20"), "Zero should show a useful error");
  assert(length.getAttribute("aria-invalid") === "true", "Invalid length should be announced");
  assert(document.activeElement === length, "Invalid length should receive focus");
});

await check("Empty selection validation and recovery", () => {
  configure(10, []);
  submit();
  assert(!error.hidden && error.textContent.includes("at least one"), "Empty selection should show an error");
  assert(document.activeElement === checkboxes[0], "First checkbox should receive focus");
  checkboxes[0].click();
  assert(error.hidden && !length.hasAttribute("aria-invalid"), "Changing options should clear stale errors");
});

await check("Every inclusion combination works through the form", () => {
  const types = Object.keys(CHARACTER_SETS);
  for (let mask = 1; mask < 16; mask += 1) {
    const selected = types.filter((_, index) => mask & (1 << index));
    configure(20, selected);
    submit();
    assert(password.value.length === 20 && !copy.disabled && error.hidden, "Generation should update the result");
    const allowed = selected.map((type) => CHARACTER_SETS[type]).join("");
    assert([...password.value].every((character) => allowed.includes(character)), "Unselected types should be excluded");
    for (const type of selected) {
      assert([...password.value].some((character) => CHARACTER_SETS[type].includes(character)), "Selected types should be included");
    }
  }
});

await check("Short length preserves the previous valid result", () => {
  const previous = password.value;
  configure(1, Object.keys(CHARACTER_SETS));
  submit();
  assert(!error.hidden && error.textContent.includes("at least 4"), "A short length should explain the minimum");
  assert(password.value === previous && !copy.disabled, "Validation should preserve the last valid password");
});

await check("All strength levels fit the viewport", () => {
  const types = Object.keys(CHARACTER_SETS);
  for (const [value, level] of [[4, "1"], [8, "2"], [10, "3"], [16, "4"]]) {
    configure(value, types);
    submit();
    assert(strength.dataset.level === level, `Expected strength level ${level}`);
    assert(strength.scrollWidth <= strength.clientWidth + 1, "Strength should not overflow its panel");
    assert(document.documentElement.scrollWidth <= window.innerWidth, "Page should not scroll horizontally");
  }
});

await check("Copy succeeds and displays confirmation", async () => {
  let copied;
  clipboard(async (value) => { copied = value; });
  const expected = password.value;
  copy.click();
  await tick();
  assert(copied === expected, "Clipboard should receive the complete generated password");
  assert(feedback.textContent === "Copied" && !copy.disabled, "Successful copying should be confirmed");
});

await check("Copy rejection gives visible manual-copy instructions", async () => {
  clipboard(async () => { throw new Error("Permission denied"); });
  copy.click();
  await tick();
  assert(!copyError.hidden && copyError.textContent.includes("Copy command"), "Manual-copy instructions should be visible");
  assert(document.activeElement === password, "Password should receive focus");
  assert(password.selectionStart === 0 && password.selectionEnd === password.value.length, "The entire password should be selected");
  assert(feedback.textContent === "" && !copy.disabled, "Failure should not claim success or disable retry");
});

await check("Missing Clipboard API also allows manual copying", async () => {
  clipboard();
  copy.click();
  await tick();
  assert(!copyError.hidden && !copy.disabled, "Missing API should offer a usable fallback");
});

await check("An old copy completion cannot affect a newer copy", async () => {
  let finishOld;
  let finishNew;
  clipboard(() => new Promise((resolve) => { finishOld = resolve; }));
  copy.click();
  configure(10, ["uppercase", "lowercase", "numbers"]);
  submit();
  clipboard(() => new Promise((resolve) => { finishNew = resolve; }));
  copy.click();
  finishOld();
  await tick();
  assert(feedback.textContent === "" && copy.disabled, "Old completion should not confirm or re-enable a pending copy");
  finishNew();
  await tick();
  assert(feedback.textContent === "Copied" && !copy.disabled, "Current copy should complete normally");
});

await check("An old copy rejection cannot select a new password", async () => {
  let rejectOld;
  clipboard(() => new Promise((_, reject) => { rejectOld = reject; }));
  copy.click();
  configure(14, ["uppercase", "lowercase", "numbers"]);
  submit();
  rejectOld(new Error("Permission denied"));
  await tick();
  assert(copyError.hidden && feedback.textContent === "", "An old rejection should not change the new result");
  assert(!copy.disabled, "The new result should remain copyable");
});

await check("Generated password and focus controls remain accessible", () => {
  assert(password.readOnly && password.labels.length > 0, "Result should be labeled and readonly");
  for (const checkbox of checkboxes) assert(checkbox.labels.length > 0, "All checkboxes need labels");
  assert(length.labels.length > 0, "Slider needs a label");
  assert(copy.getAttribute("aria-label"), "Icon-only copy control needs an accessible name");
  copy.focus();
  const style = getComputedStyle(copy);
  assert(style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0, "Keyboard focus should be visible");
});

configure(10, ["uppercase", "lowercase", "numbers"]);
submit();
document.activeElement?.blur();
window.scrollTo(0, 0);

await check("Application scripts report no uncaught errors", () => {
  assert(window.browserErrors.length === 0, window.browserErrors.join("; "));
});

window.parent.document.documentElement.dataset.browserReport = btoa(JSON.stringify({
  width: window.innerWidth,
  height: window.innerHeight,
  passed: results.every((result) => result.passed),
  results,
}));
