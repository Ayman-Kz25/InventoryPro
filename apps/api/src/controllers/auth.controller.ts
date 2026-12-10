import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { createHash, randomBytes, randomUUID } from "crypto";

import User from "../models/User";
import Session from "../models/Session";
import { createAccessToken } from "../config/auth";
import Notification from "../models/Notification";

const REFRESH_TOKEN_DAYS = 7;

function createRefreshToken(): string {
  return randomBytes(48).toString("base64url");
}

function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function getRefreshExpiry(): Date {
  return new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);
}

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const { name, username, password, requestedRole } = req.body ?? {};

  if (
    typeof name !== "string" ||
    typeof username !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !username.trim() ||
    !password
  ) {
    res.status(400).json({
      success: false,
      message: "Name, username, and password are required.",
    });
    return;
  }

  const normalizedName = name.trim();
  const normalizedUsername = username.trim().toLowerCase();

  if (normalizedName.length < 2 || normalizedName.length > 80) {
    res.status(400).json({
      success: false,
      message: "Name must be between 2 and 80 characters.",
    });
    return;
  }

  if (!/^[a-z0-9._-]{3,30}$/.test(normalizedUsername)) {
    res.status(400).json({
      success: false,
      message:
        "Username must be 3-30 characters and contain only letters, numbers, dots, underscores, or hyphens.",
    });
    return;
  }

  if (password.length < 8 || password.length > 128) {
    res.status(400).json({
      success: false,
      message: "Password must be between 8 and 128 characters.",
    });
    return;
  }

  const selectedRole = requestedRole === undefined ? "salesman" : requestedRole;

  if (!["manager", "salesman"].includes(selectedRole)) {
    res.status(400).json({
      success: false,
      message: "Requested role must be Manager or Salesman.",
    });
    return;
  }

  try {
    const existingUser = await User.findOne({
      username: normalizedUsername,
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "This username is already registered.",
      });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      name: normalizedName,
      username: normalizedUsername,
      passwordHash,

      // The admin assigns the actual role after reviewing the request.
      role: "salesman",
      requestedRole: selectedRole,

      approvalStatus: "pending",
      approvedBy: null,
      approvedAt: null,
      isActive: true,
    });

    const admins = await User.find({
      role: "admin",
      isActive: true,
    }).select("_id");

    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((admin) => ({
          recipientUserId: admin._id,
          type: "employee_registration",
          title: "New employee registration",
          message: `${normalizedName} (@${normalizedUsername}) requested ${selectedRole} access.`,
          relatedUserId: newUser._id,
        })),
      );
    }

    res.status(201).json({
      success: true,
      message:
        "Registration submitted. You can log in and wait for admin approval.",
      data: {
        user: {
          id: newUser._id.toString(),
          name: newUser.name,
          username: newUser.username,
          role: newUser.role,
          requestedRole: newUser.requestedRole,
          approvalStatus: newUser.approvalStatus,
        },
      },
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      res.status(409).json({
        success: false,
        message: "This username is already registered.",
      });
      return;
    }

    next(error);
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  const { username, password } = req.body ?? {};

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username.trim() ||
    !password
  ) {
    res.status(400).json({
      success: false,
      message: "Username and password are required.",
    });
    return;
  }

  const normalizedUsername = username.trim().toLowerCase();

  if (normalizedUsername.length > 100 || password.length > 128) {
    res.status(401).json({
      success: false,
      message: "Invalid username or password.",
    });
    return;
  }

  const user = await User.findOne({
    username: normalizedUsername,
  }).select("+passwordHash");

  if (!user || !user.isActive) {
    res.status(401).json({
      success: false,
      message: "Invalid username or password.",
    });
    return;
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    res.status(401).json({
      success: false,
      message: "Invalid username or password.",
    });
    return;
  }

  const refreshToken = createRefreshToken();

  await Session.create({
    userId: user._id,
    refreshTokenHash: hashRefreshToken(refreshToken),
    tokenFamily: randomUUID(),
    expiresAt: getRefreshExpiry(),
  });

  const accessToken = createAccessToken(user._id.toString());

  res.status(200).json({
    success: true,
    message: "Login successful.",
    data: {
      accessToken,
      refreshToken,
      expiresIn: 900,
      refreshExpiresIn: REFRESH_TOKEN_DAYS * 24 * 60 * 60,
      user: {
        id: user._id.toString(),
        name: user.name,
        username: user.username,
        role: user.role,
        requestedRole: user.requestedRole,
        approvalStatus: user.approvalStatus,
      },
    },
  });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body ?? {};

  if (
    typeof refreshToken !== "string" ||
    refreshToken.length < 20 ||
    refreshToken.length > 512
  ) {
    res.status(401).json({
      success: false,
      message: "Invalid refresh token.",
    });
    return;
  }

  const tokenHash = hashRefreshToken(refreshToken);

  const existingSession = await Session.findOne({
    refreshTokenHash: tokenHash,
  });

  if (!existingSession) {
    res.status(401).json({
      success: false,
      message: "Invalid refresh token.",
    });
    return;
  }

  const now = new Date();

  // Reuse of an already-revoked token invalidates its entire token family.
  if (existingSession.revokedAt) {
    await Session.updateMany(
      { tokenFamily: existingSession.tokenFamily },
      { $set: { revokedAt: now } },
    );

    res.status(401).json({
      success: false,
      message: "Session expired. Please log in again.",
    });
    return;
  }

  if (existingSession.expiresAt <= now) {
    res.status(401).json({
      success: false,
      message: "Session expired. Please log in again.",
    });
    return;
  }

  const user = await User.findById(existingSession.userId).select(
    "name username role requestedRole approvalStatus isActive",
  );

  if (!user || !user.isActive) {
    await Session.updateMany(
      { tokenFamily: existingSession.tokenFamily },
      { $set: { revokedAt: now } },
    );

    res.status(401).json({
      success: false,
      message: "Your account is unavailable.",
    });
    return;
  }

  // Atomically claim the old session so the same token cannot be
  // successfully refreshed twice.
  const claimedSession = await Session.findOneAndUpdate(
    {
      _id: existingSession._id,
      revokedAt: null,
      expiresAt: { $gt: now },
    },
    {
      $set: {
        revokedAt: now,
        lastUsedAt: now,
      },
    },
    { new: true },
  );

  if (!claimedSession) {
    const latestSession = await Session.findById(existingSession._id);

    if (latestSession?.revokedAt) {
      await Session.updateMany(
        { tokenFamily: existingSession.tokenFamily },
        { $set: { revokedAt: now } },
      );
    }

    res.status(401).json({
      success: false,
      message: "Session expired. Please log in again.",
    });
    return;
  }

  const newRefreshToken = createRefreshToken();

  const newSession = await Session.create({
    userId: user._id,
    refreshTokenHash: hashRefreshToken(newRefreshToken),
    tokenFamily: existingSession.tokenFamily,
    expiresAt: getRefreshExpiry(),
  });

  await Session.updateOne(
    { _id: claimedSession._id },
    { $set: { replacedBySessionId: newSession._id } },
  );

  const accessToken = createAccessToken(user._id.toString());

  res.status(200).json({
    success: true,
    message: "Session refreshed.",
    data: {
      accessToken,
      refreshToken: newRefreshToken,
      expiresIn: 900,
      refreshExpiresIn: REFRESH_TOKEN_DAYS * 24 * 60 * 60,
      user: {
        id: user._id.toString(),
        name: user.name,
        username: user.username,
        role: user.role,
        requestedRole: user.requestedRole,
        approvalStatus: user.approvalStatus,
      },
    },
  });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body ?? {};

  if (
    typeof refreshToken === "string" &&
    refreshToken.length >= 20 &&
    refreshToken.length <= 512
  ) {
    await Session.updateOne(
      {
        refreshTokenHash: hashRefreshToken(refreshToken),
        revokedAt: null,
      },
      {
        $set: { revokedAt: new Date() },
      },
    );
  }

  // Return the same response even if the token is already invalid.
  res.status(200).json({
    success: true,
    message: "Logged out.",
  });
}

export async function getCurrentUser(
  req: Request,
  res: Response,
): Promise<void> {
  res.status(200).json({
    success: true,
    data: {
      user: req.authUser,
    },
  });
}

export async function updateMyProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { name, username } = req.body ?? {};

    if (
      typeof name !== "string" ||
      typeof username !== "string" ||
      !name.trim() ||
      !username.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Name and username are required.",
      });
      return;
    }

    const normalizedName = name.trim();
    const normalizedUsername = username.trim().toLowerCase();

    if (normalizedName.length < 2 || normalizedName.length > 80) {
      res.status(400).json({
        success: false,
        message: "Name must be between 2 and 80 characters.",
      });
      return;
    }

    if (!/^[a-z0-9._-]{3,30}$/.test(normalizedUsername)) {
      res.status(400).json({
        success: false,
        message:
          "Username must be 3-30 characters and contain only letters, numbers, dots, underscores, or hyphens.",
      });
      return;
    }

    if (!req.authUser) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const existingUser = await User.findOne({
      username: normalizedUsername,
      _id: { $ne: req.authUser.id },
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "This username is already in use.",
      });
      return;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.authUser.id,
      {
        $set: {
          name: normalizedName,
          username: normalizedUsername,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("name username role requestedRole approvalStatus");

    if (!updatedUser) {
      res.status(404).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: {
        user: {
          id: updatedUser._id.toString(),
          name: updatedUser.name,
          username: updatedUser.username,
          role: updatedUser.role,
          requestedRole: updatedUser.requestedRole,
          approvalStatus: updatedUser.approvalStatus,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}
