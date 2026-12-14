app.post('/contact', async (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  try {
    await sendToSupport({ name, email, message });
    return res.json({ ok: true });
  } catch (err) {
    console.error('Contact submission error:', err);
    return res.status(500).json({ ok: false, error: 'Could not send message.' });
  }
});