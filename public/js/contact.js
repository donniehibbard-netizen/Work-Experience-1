const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");
const loadedAtInput = document.getElementById("form-loaded-at");
const MIN_SUBMIT_TIME_MS = 3000;

function stampFormLoadTime() {
  if (loadedAtInput) {
    loadedAtInput.value = String(Date.now());
  }
}

stampFormLoadTime();

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  statusEl.textContent = "";
  statusEl.className = "form-status";

  const data = Object.fromEntries(new FormData(form));

  const website = typeof data.website === "string" ? data.website.trim() : "";
  const loadedAtMs = Number(data.loadedAt);
  const elapsedMs = Date.now() - loadedAtMs;

  if (
    website ||
    !Number.isFinite(loadedAtMs) ||
    loadedAtMs <= 0 ||
    elapsedMs < MIN_SUBMIT_TIME_MS
  ) {
    form.reset();
    stampFormLoadTime();
    statusEl.textContent = "Thanks, we'll be in touch within one business day.";
    statusEl.classList.add("form-status--success");
    button.disabled = false;
    return;
  }

  try {
    const response = await fetch("/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!result.ok) {
      throw new Error(result.error || "Something went wrong.");
    }

    form.reset();
    stampFormLoadTime();
    statusEl.textContent = "Thanks, we'll be in touch within one business day.";
    statusEl.classList.add("form-status--success");
  } catch (error) {
    statusEl.textContent =
      error.message ||
      "Something went wrong. Please email hello@calicomedia.co instead.";
    statusEl.classList.add("form-status--error");
  } finally {
    button.disabled = false;
  }
});
