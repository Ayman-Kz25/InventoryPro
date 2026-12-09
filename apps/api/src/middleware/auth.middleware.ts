import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

import User, { UserRole, ApprovalStatus } from "../models/User";
import { getJwtAudience, getJwtIssuer, getJwtSecret } from "../config/auth";

declare global {
  namespace Express {
    interface Request {
      authUser?: {
        id: string;
        name: string;
        username: string;
        role: UserRole;
        approvalStatus: ApprovalStatus;
      };
    }
  }
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
    return;
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    res.status(401).json({
      success: false,
      message: "Invalid access token.",
    });
    return;
  }

  let decoded: string | JwtPayload;

  try {
    decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
      issuer: getJwtIssuer(),
      audience: getJwtAudience(),
    });
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired access token.",
    });
    return;
  }

  if (typeof decoded === "string" || typeof decoded.sub !== "string") {
    res.status(401).json({
      success: false,
      message: "Invalid access token.",
    });
    return;
  }

  try {
    const user = await User.findById(decoded.sub).select(
      "name username role approvalStatus isActive",
    );

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "Your account is unavailable.",
      });
      return;
    }

    req.authUser = {
      id: user._id.toString(),
      name: user.name,
      username: user.username,
      role: user.role,
      approvalStatus: user.approvalStatus ?? "pending",
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function requireApproved(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.authUser) {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
    return;
  }

  if (req.authUser.approvalStatus !== "approved") {
    res.status(403).json({
      success: false,
      approvalStatus: req.authUser.approvalStatus,
      message:
        req.authUser.approvalStatus === "rejected"
          ? "Your registration was rejected. Please contact the admin."
          : "Your account is waiting for admin approval.",
    });
    return;
  }

  next();
}

export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    if (!allowedRoles.includes(req.authUser.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action.",
      });
      return;
    }

    next();
  };
}
