/**
 * Contact page — submits the form to POST /api/contact and shows the result.
 */
import { submitContact } from "./api.js";

const form = document.getElementById("contact-form");
const submitButton = document.getElementById("contact-submit");
const successEl = document.getElementById("form-success");
const errorEl = document.getElementById("form-error");

function showAlert(element, message) {
  element.textContent = message;
  element.classList.add("show");
}

function hideAlert(element) {
  element.classList.remove("show");
  element.textContent = "";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideAlert(successEl);
  hideAlert(errorEl);

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const payload = Object.fromEntries(new FormData(form).entries());

  submitButton.disabled = true;
  submitButton.textContent = "Sending…";

  try {
    const result = await submitContact(payload);
    showAlert(
      successEl,
      result.message || "Thanks! Your message has been sent.",
    );
    form.reset();
  } catch (error) {
    showAlert(errorEl, error.message);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Send message";
  }
});
