const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const config = require("./config");

const oauthClient = new OAuth2Client(config.googleClientId);
const COOKIE_NAME = "tdd_session";
const SESSION_TTL = "12h";

async function verifyGoogleCredential(credential) {
  const ticket = await oauthClient.verifyIdToken({
    idToken: credential,
    audience: config.googleClientId,
  });
  return ticket.getPayload(); // { email, email_verified, name, picture, ... }
}

function issueSessionCookie(res, user) {
  const token = jwt.sign(
    { email: user.email, name: user.name, picture: user.picture },
    config.sessionSecret,
    { expiresIn: SESSION_TTL }
  );
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSecure ? "none" : "lax",
    maxAge: 12 * 60 * 60 * 1000,
  });
}

function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSecure ? "none" : "lax",
  });
}

function currentUser(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  try {
    return jwt.verify(token, config.sessionSecret);
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const user = currentUser(req);
  if (!user || user.email.toLowerCase() !== config.allowedEmail) {
    return res.status(401).json({ error: "Not signed in" });
  }
  req.user = user;
  next();
}

module.exports = { verifyGoogleCredential, issueSessionCookie, clearSessionCookie, currentUser, requireAuth, COOKIE_NAME };
