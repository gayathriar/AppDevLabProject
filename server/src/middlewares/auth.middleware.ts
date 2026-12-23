import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppDataSource } from "../config/data-source";
import { User } from "../entities/Users"
import { UserRole, VerificationStatus } from "../utils/Enums";
import { ErrorHandler } from "../errors/ErrorHandler";
import { AuthUser } from "../types/auth";

// For Typescript - incidate the express requests may carry logged-in user.
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/**
 * Authentication - Expects "Authorization: Bearer <token>". Verifies the JWT, then loads the
 * user from the database so role/approval changes take effect immediately.
  */
export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new ErrorHandler(401, "Authentication required");
  }

  let payload: jwt.JwtPayload;
  try {
    payload = jwt.verify(header.slice(7), env.jwtSecret) as jwt.JwtPayload;
  } catch {
    throw new ErrorHandler(401, "Invalid or expired token");
  }

  const user = await AppDataSource.getRepository(User).findOneBy({ id: Number(payload.sub) });
  if (!user) throw new ErrorHandler(401, "User no longer exists");

  req.user = {
    id: user.id,
    name: user.name,
    role: user.role,
    verificationStatus: user.verification_status,
  };
  next();
}

/**
 * Authorization - Role based permission to routes
 */

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) throw new ErrorHandler(401, "Authentication required");
    if (!roles.includes(req.user.role)) {
      throw new ErrorHandler(403, "You do not have permission to perform this action");
    }
    next();
  };
}

/**
 * Middleware to ensure donors/recipients must be approved by an admin before they can post or claim food.
 */
export function requireVerified(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) throw new ErrorHandler(401, "Authentication required");
  if (req.user.role !== UserRole.ADMIN && req.user.verificationStatus !== VerificationStatus.APPROVED) {
    throw new ErrorHandler(403, "Your account must be approved by an admin before you can do this");
  }
  next();
}
