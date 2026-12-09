import mongoose, { Schema, Document } from "mongoose";

export type NotificationType =
  | "employee_registration"
  | "employee_approved"
  | "employee_rejected";

export interface INotification extends Document {
  recipientUserId: mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  relatedUserId: mongoose.Types.ObjectId | null;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipientUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["employee_registration", "employee_approved", "employee_rejected"],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    relatedUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

NotificationSchema.index({
  recipientUserId: 1,
  isRead: 1,
  createdAt: -1,
});

export default mongoose.model<INotification>(
  "Notification",
  NotificationSchema,
);
