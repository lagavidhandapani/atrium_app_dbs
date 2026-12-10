/**
 * Session settings for Atrium.
 */

const suppliedSecret = process.env.ATRIUM_SESSION_SECRET;

if (!suppliedSecret || suppliedSecret.length < 32) {
  throw new Error(
    "ATRIUM_SESSION_SECRET must be set to a value of at least 32 characters."
  );
}

export const sessionSecret = suppliedSecret;

export const sessionOptions = {
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: false
  }
};
