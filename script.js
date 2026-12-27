import { generatePassword, getPasswordStrength } from "./password-generator.js";

const form = document.querySelector("#generator-form");
const lengthInput = document.querySelector("#length");
const lengthValue = document.querySelector("#length-value");
const passwordInput = document.querySelector("#password");
const copyButton = document.querySelector("#copy-button");
const copyFeedback = document.querySelector("#copy-feedback");
const copyStatus = document.querySelector("#copy-status");
const copyError = document.querySelector("#copy-error");
const strength = document.querySelector("#strength");
const strengthLabel = document.querySelector("#strength-label");
const formError = document.querySelector("#form-error");
let copyFeedbackTimeout;
let copyRequest = 0;

function resetCopyFeedback() {
  clearTimeout(copyFeedbackTimeout);
  copyFeedback.textContent = "";
  copyStatus.textContent = "";
  copyError.hidden = true;
  copyError.textContent = "";
}

function clearError() {
  formError.hidden = true;
  formError.textContent = "";
  lengthInput.removeAttribute("aria-invalid");
}

function updateLength() {
  lengthValue.value = lengthInput.value;
  const progress = (Number(lengthInput.value) - Number(lengthInput.min)) /
    (Number(lengthInput.max) - Number(lengthInput.min)) * 100;
  lengthInput.style.setProperty("--range-progress", `${progress}%`);
}

lengthInput.addEventListener("input", () => {
  updateLength();
  clearError();
});

form.addEventListener("change", clearError);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();

  const selectedTypes = [...form.querySelectorAll('input[name="characters"]:checked')]
    .map((input) => input.value);
  let password;

  try {
    password = generatePassword(Number(lengthInput.value), selectedTypes);
  } catch (error) {
    formError.textContent = error instanceof RangeError || error instanceof TypeError
      ? error.message
      : "Password generation is unavailable. Try opening the app on localhost or HTTPS.";
    formError.hidden = false;

    if (error instanceof RangeError) {
      lengthInput.setAttribute("aria-invalid", "true");
      lengthInput.focus();
    } else if (selectedTypes.length === 0) {
      form.querySelector('input[name="characters"]').focus();
    }

    return;
  }

  passwordInput.value = password;
  copyRequest += 1;
  copyButton.disabled = false;
  resetCopyFeedback();

  const rating = getPasswordStrength(password);
  strength.dataset.level = String(rating.level);
  strengthLabel.textContent = rating.label;
  strength.setAttribute("aria-label", `Password strength: ${rating.label}`);
  copyStatus.textContent = "New password generated.";
});

copyButton.addEventListener("click", async () => {
  const password = passwordInput.value;
  if (!password) return;
  const request = ++copyRequest;

  resetCopyFeedback();
  copyButton.disabled = true;

  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(password);

    if (request !== copyRequest) return;
    copyFeedback.textContent = "Copied";
    copyStatus.textContent = "Password copied to clipboard.";
    copyFeedbackTimeout = setTimeout(resetCopyFeedback, 2000);
  } catch {
    if (request !== copyRequest) return;
    // Keep the password selectable when clipboard permissions are unavailable.
    passwordInput.focus();
    passwordInput.select();
    copyError.textContent = "Password selected. Use your device's Copy command.";
    copyError.hidden = false;
    copyStatus.textContent = "Automatic copying is unavailable. Your password is selected; use your device's Copy command.";
  } finally {
    if (request === copyRequest) copyButton.disabled = !passwordInput.value;
  }
});

updateLength();
