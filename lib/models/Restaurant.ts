import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IRestaurant extends Document {
  name: string;
  slug: string;
  description: string;
  logo?: string;
  tagline: string;
  currency: string;
  timezone: string;
  brand: { primaryColor: string; accentColor: string };
  settings: { aiEnabled: boolean };
  plan: "FREE" | "STARTER" | "PRO";
  planStartedAt?: Date;
  isActive: boolean;
  ownerId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const restaurantSchema = new Schema<IRestaurant>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "" },
    logo: { type: String, default: "" },
    tagline: { type: String, default: "" },
    currency: { type: String, default: "TND" },
    timezone: { type: String, default: "Africa/Tunis" },
    brand: {
      primaryColor: { type: String, default: "#1B3A6B" },
      accentColor: { type: String, default: "#C9A962" },
    },
    settings: {
      aiEnabled: { type: Boolean, default: true },
    },
    plan: { type: String, enum: ["FREE", "STARTER", "PRO"], default: "FREE" },
    planStartedAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

export const Restaurant = models.Restaurant || model<IRestaurant>("Restaurant", restaurantSchema);
