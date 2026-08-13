import type { Response } from 'express';
import { Errors, asyncHandler } from 'ds-express-errors';
import { User, hashPassword, verifyPassword } from '../models/User.js';
import type { LoginInput, RegisterInput } from '../schemas/auth.js';
import { signAccessToken, type AuthenticatedRequest } from '../middleware/auth.js';

function publicUser(user: { _id: { toString(): string }; email: string; name: string }) {
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
  };
}

export const register = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const body = req.body as RegisterInput;

  const user = await User.create({
    email: body.email,
    name: body.name,
    passwordHash: hashPassword(body.password),
  });

  const token = signAccessToken({ sub: user._id.toString(), email: user.email });
  res.status(201).json({ user: publicUser(user), token });
});

export const login = asyncHandler(async (req: AuthenticatedRequest, res: Response, next) => {
  const body = req.body as LoginInput;
  const user = await User.findOne({ email: body.email.toLowerCase() });

  if (!user || !verifyPassword(body.password, user.passwordHash)) {
    return next(Errors.Unauthorized('Invalid email or password'));
  }

  const token = signAccessToken({ sub: user._id.toString(), email: user.email });
  res.json({ user: publicUser(user), token });
});
