import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IZone extends Document {
  restaurantId: mongoose.Types.ObjectId;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const zoneSchema = new Schema<IZone>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

zoneSchema.index({ restaurantId: 1, name: 1 }, { unique: true });

export const Zone = models.Zone || model<IZone>("Zone", zoneSchema);
