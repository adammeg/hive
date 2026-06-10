import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IPlatformAdmin extends Document {
  name: string;
  email: string;
  passwordHash: string;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const platformAdminSchema = new Schema<IPlatformAdmin>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

export const PlatformAdmin =
  models.PlatformAdmin || model<IPlatformAdmin>("PlatformAdmin", platformAdminSchema);
