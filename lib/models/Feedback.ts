import mongoose, { Schema, model, models, Document } from "mongoose";

export type FeedbackType = "COMPLAINT" | "SUGGESTION" | "COMPLIMENT";
export type FeedbackStatus = "OPEN" | "REVIEWED" | "RESOLVED";

export interface IFeedback extends Document {
  restaurantId: mongoose.Types.ObjectId;
  tableId?: mongoose.Types.ObjectId;
  tableNumber?: string;
  orderId?: mongoose.Types.ObjectId;
  type: FeedbackType;
  message: string;
  rating?: number;
  status: FeedbackStatus;
  adminNote: string;
  createdAt: Date;
  updatedAt: Date;
}

const feedbackSchema = new Schema<IFeedback>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    tableId: { type: Schema.Types.ObjectId, ref: "Table" },
    tableNumber: { type: String, default: "" },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    type: { type: String, enum: ["COMPLAINT", "SUGGESTION", "COMPLIMENT"], required: true },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    rating: { type: Number, min: 1, max: 5 },
    status: { type: String, enum: ["OPEN", "REVIEWED", "RESOLVED"], default: "OPEN" },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true },
);

feedbackSchema.index({ restaurantId: 1, status: 1, createdAt: -1 });

export const Feedback = models.Feedback || model<IFeedback>("Feedback", feedbackSchema);
