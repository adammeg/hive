import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IMenuCategory extends Document {
  restaurantId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const menuCategorySchema = new Schema<IMenuCategory>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

menuCategorySchema.index({ restaurantId: 1, slug: 1 }, { unique: true });

export const MenuCategory =
  models.MenuCategory || model<IMenuCategory>("MenuCategory", menuCategorySchema);
