const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");
const loadedAtInput = document.getElementById("form-loaded-at");

function stampFormLoadTime() {
  if (loadedAtInput) {
    loadedAtInput.value = String(Date.now());
    console.log(loadedAtInput);
  }
}

// function 3-10 finds the hidden timestamp input on form and writed the current time into it so server can check later how long fomr was open before submission

// document.querySelector('[name="website"]').value = "test"; honeypot did chkout with console return "test"



stampFormLoadTime() 


form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  statusEl.textContent = "";
  statusEl.className = "form-status";

  const data = Object.fromEntries(new FormData(form));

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

///http://localhost:3000/contact.html   to test page