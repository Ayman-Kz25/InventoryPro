import { Request, Response } from "express";
import bcrypt from "bcryptjs";

import User from "../models/User";
import { createAccessToken } from "../config/auth";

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

  const accessToken = createAccessToken(user._id.toString());

  res.status(200).json({
    success: true,
    message: "Login successful.",
    data: {
      accessToken,
      expiresIn: 900,
      user: {
        id: user._id.toString(),
        name: user.name,
        username: user.username,
        role: user.role,
      },
    },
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
