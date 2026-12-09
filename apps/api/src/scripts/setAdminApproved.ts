import "dotenv/config";
import mongoose from "mongoose";

import User from "../models/User";
import { connectDB } from "../config/db";

async function main(): Promise<void> {
  try {
    await connectDB();

    // Update only the existing admin account.
    const admin = await User.findOne({
      username: "zeezain786",
      role: "admin",
    });

    if (!admin) {
      throw new Error("Existing admin account was not found.");
    }

    if (!admin.isActive) {
      throw new Error("Admin account is inactive. No changes made.");
    }

    await User.updateOne(
      { _id: admin._id },
      {
        $set: {
          approvalStatus: "approved",
          approvedAt: admin.approvedAt ?? new Date(),
        },
      },
    );

    console.log("Existing admin account marked as approved.");
    console.log("Username:", admin.username);
    console.log("Role:", admin.role);
    console.log("Approval status: approved");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Admin approval migration failed:", error);
  process.exitCode = 1;
});
