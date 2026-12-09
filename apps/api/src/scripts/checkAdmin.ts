import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { connectDB } from "../config/db";
import User from "../models/User";

async function checkAdmin() {
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error("Username or password was not provided.");
  }

  await connectDB();

  const user = await User.findOne({ username }).select("+passwordHash");

  if (!user) {
    console.log("Account found: NO");
    return;
  }

  console.log("Account found: YES");
  console.log("Account active:", user.isActive);
  console.log("Account role:", user.role);

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  console.log("Password matches:", passwordMatches);
}

checkAdmin()
  .catch((error) => {
    console.error("Diagnostic failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
