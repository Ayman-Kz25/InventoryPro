import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { connectDB } from "../config/db";
import User from "../models/User";

async function createAdmin(): Promise<void> {
  const name = process.env.ADMIN_NAME?.trim();
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !username || !password) {
    throw new Error(
      "ADMIN_NAME, ADMIN_USERNAME and ADMIN_PASSWORD are required.",
    );
  }

  if (name.length < 2 || name.length > 80) {
    throw new Error("Admin name must be between 2 and 80 characters.");
  }

  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    throw new Error(
      "Username must be 3-32 characters and contain only letters, numbers, dots, underscores or hyphens.",
    );
  }

  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error(
      "Password must be at least 12 characters and no more than 72 bytes.",
    );
  }

  await connectDB();

  const existingUsers = await User.countDocuments();

  if (existingUsers > 0) {
    throw new Error(
      "Employee accounts already exist. Initial admin setup is disabled.",
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await User.create({
    name,
    username,
    passwordHash,
    role: "admin",
    isActive: true,
  });

  console.log("Initial admin account created successfully.");
  console.log(`Username: ${admin.username}`);
  console.log(`Role: ${admin.role}`);
}

createAdmin()
  .catch((error: unknown) => {
    console.error(
      "Admin setup failed:",
      error instanceof Error ? error.message : "Unknown error",
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
