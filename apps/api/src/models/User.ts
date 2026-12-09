import mongoose, { Schema, Document } from "mongoose";

export type UserRole = "admin" | "manager" | "salesman";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export type RequestedRole = "manager" | "salesman";

export interface IUser extends Document {
  name: string;
  username: string;
  passwordHash: string;
  role: UserRole;
  requestedRole: RequestedRole;
  approvalStatus: ApprovalStatus;
  approvedBy: mongoose.Types.ObjectId | null;
  approvedAt: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    // Actual role. The admin assigns this during approval.
    role: {
      type: String,
      required: true,
      enum: ["admin", "manager", "salesman"],
      default: "salesman",
    },
    // Employee's requested role. This does not grant permissions.
    requestedRole: {
      type: String,
      enum: ["manager", "salesman"],
      default: "salesman",
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      required: true,
    },
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model<IUser>("User", UserSchema);
