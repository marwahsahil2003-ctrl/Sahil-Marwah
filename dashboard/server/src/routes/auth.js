const express = require("express");
const config = require("../config");
const { verifyGoogleCredential, issueSessionCookie, clearSessionCookie, currentUser } = require("../auth");

const router = express.Router();

router.post("/google", async (req, res) => {
  const { credential } = req.body || {};
  if (!credential) return res.status(400).json({ error: "Missing credential" });

  let payload;
  try {
    payload = await verifyGoogleCredential(credential);
  } catch (err) {
    return res.status(401).json({ error: "Could not verify Google credential" });
  }

  if (!payload.email_verified || payload.email.toLowerCase() !== config.allowedEmail) {
    return res.status(403).json({ error: "This dashboard is restricted to a single Google account." });
  }

  issueSessionCookie(res, payload);
  res.json({ email: payload.email, name: payload.name, picture: payload.picture });
});

router.get("/me", (req, res) => {
  const user = currentUser(req);
  if (!user || user.email.toLowerCase() !== config.allowedEmail) {
    return res.status(401).json({ error: "Not signed in" });
  }
  res.json(user);
});

router.post("/logout", (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

module.exports = router;
