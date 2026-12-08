import { COOKIE_NAME } from "../config/auth";
import { verifyToken } from "../utils/jwt";
import { findUserById, toPublicUser } from "../services/auth.service";
import asyncHandler from "../utils/asyncHandler";

// Like requireAuth, but never rejects: sets req.user for a valid session and
// lets guests (no cookie, expired or outdated token) through without it
const optionalAuth = asyncHandler(async (req, res, next) => {
  const session = verifyToken(req.cookies?.[COOKIE_NAME]);
  const user = session && (await findUserById(session.userId));
  if (session && user && user.tokenVersion === session.version) {
    req.user = toPublicUser(user);
  }
  next();
});

export default optionalAuth;
