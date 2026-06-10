import mongoose, { Schema, model, models, Document } from "mongoose";

export type TableStatus = "EMPTY" | "OCCUPIED" | "ORDERING" | "WAITING_FOOD" | "EATING" | "REQUESTING_BILL";

export interface ITable extends Document {
  restaurantId: mongoose.Types.ObjectId;
  zoneId: mongoose.Types.ObjectId;
  tableNumber: string;
  capacity: number;
  qrToken: string;
  qrCodeUrl: string;
  status: TableStatus;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const tableSchema = new Schema<ITable>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    zoneId: { type: Schema.Types.ObjectId, ref: "Zone", required: true },
    tableNumber: { type: String, required: true, trim: true },
    capacity: { type: Number, default: 4 },
    qrToken: { type: String, required: true, unique: true },
    qrCodeUrl: { type: String, default: "" },
    status: {
      type: String,
      enum: ["EMPTY", "OCCUPIED", "ORDERING", "WAITING_FOOD", "EATING", "REQUESTING_BILL"],
      default: "EMPTY",
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

tableSchema.index({ restaurantId: 1, zoneId: 1, tableNumber: 1 }, { unique: true });

export const Table = models.Table || model<ITable>("Table", tableSchema);
