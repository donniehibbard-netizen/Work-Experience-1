const path = require("path");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const MIN_SUBMIT_TIME_MS = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

app.post("/contact", async (req, res) => {
  const { website, loadedAt, name, email, message } = req.body;

  // 1. Honeypot check: silently drop if filled with non-whitespace text
  if (typeof website === "string" && website.trim()) {
    return res.status(200).json({
      ok: true,
      message: "Thanks, we'll be in touch within one business day.",
    });
  }

  // 2. Timing check: convert loadedAt to a number and reject if submitted under 3s
  const loadedAtMs = Number(loadedAt);
  const elapsedMs = Date.now() - loadedAtMs;

  if (
    !Number.isFinite(loadedAtMs) ||
    loadedAtMs <= 0 ||
    elapsedMs < MIN_SUBMIT_TIME_MS
  ) {
    return res.status(200).json({
      ok: true,
      message: "Thanks, we'll be in touch within one business day.",
    });
  }

  // 3. Real validation & email sending for legitimate submissions
  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({
      ok: false,
      error: "Please fill out your name, email, and message.",
    });
  }

  try {
    // await sendContactEmail({ name, email, message });

    return res.status(200).json({
      ok: true,
      message: "Thanks, we'll be in touch within one business day.",
    });
  } catch (err) {
    console.error("Contact form error:", err);
    return res.status(500).json({
      ok: false,
      error: "Something went wrong. Please email hello@calicomedia.co instead.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

///http://localhost:3000/contact.html   to test page
