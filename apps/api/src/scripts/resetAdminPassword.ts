import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { connectDB } from "../config/db";
import User from "../models/User";

async function resetAdminPassword() {
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error("Username and password are required.");
  }

  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error(
      "Password must be at least 12 characters and no more than 72 bytes.",
    );
  }

  await connectDB();

  const user = await User.findOne({ username });

  if (!user) {
    throw new Error("Admin account was not found.");
  }

  if (user.role !== "admin") {
    throw new Error("The specified account is not an admin.");
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  await user.save();

  // Revoke all existing sessions for this account.
  const Session = (await import("../models/Session.js")).default;

  await Session.default.updateMany(
    { userId: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );

  console.log("Admin password updated successfully.");
  console.log("All previous sessions have been revoked.");
}

resetAdminPassword()
  .catch((error) => {
    console.error(
      "Password reset failed:",
      error instanceof Error ? error.message : "Unknown error",
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
