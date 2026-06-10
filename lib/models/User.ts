import mongoose, { Schema, model, models, Document } from "mongoose";

export type UserRole = "OWNER" | "MANAGER" | "CASHIER" | "WAITER" | "KITCHEN";

export interface IUser extends Document {
  restaurantId: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  assignedZoneIds: mongoose.Types.ObjectId[];
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["OWNER", "MANAGER", "CASHIER", "WAITER", "KITCHEN"],
      required: true,
    },
    assignedZoneIds: [{ type: Schema.Types.ObjectId, ref: "Zone" }],
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

userSchema.index({ restaurantId: 1, email: 1 }, { unique: true });

export const User = models.User || model<IUser>("User", userSchema);
