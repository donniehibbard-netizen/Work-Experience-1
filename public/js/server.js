const path = require("path");
const express = require("express");
const { sendToSupport } = require("./support");

const app = express();
const PORT = process.env.PORT || 3000;
const MIN_SUBMIT_TIME_MS = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..")));

app.post("/contact", async (req, res) => {
  const { website, loadedAt, name, email, message } = req.body ?? {};

  const trimmedName = typeof name === "string" ? name.trim() : "";
  const trimmedEmail = typeof email === "string" ? email.trim() : "";
  const trimmedMessage = typeof message === "string" ? message.trim() : "";

  // 1. Honeypot check: silently drop if filled with non-whitespace text
  if (typeof website === "string" && website.trim()) {
    return res.status(200).json({
      ok: true,
      message: "Thanks, we'll be in touch within one business day.",
    });
  }

  // 2. Timing check: reject if submitted under MIN_SUBMIT_TIME_MS (3000 ms)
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

  // 3. Real validation & support logging for legitimate submissions
  if (!trimmedName || !trimmedEmail || !trimmedMessage) {
    return res.status(400).json({
      ok: false,
      error: "Please fill in your name, email and message.",
    });
  }

  try {
    await sendToSupport({
      name: trimmedName,
      email: trimmedEmail,
      message: trimmedMessage,
    });

    return res.status(200).json({
      ok: true,
      message: "Thanks, we'll be in touch within one business day.",
    });
  } catch (err) {
    console.error("Contact submission error:", err);
    return res.status(500).json({
      ok: false,
      error: "Could not send message.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
