import mongoose, { Schema, model, models, Document } from "mongoose";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "SERVED"
  | "BILLED"
  | "CANCELLED";

export interface IOrderItem {
  menuItemId?: mongoose.Types.ObjectId;
  name: string;
  price: number;
  quantity: number;
  note?: string;
}

export interface IOrder extends Document {
  restaurantId: mongoose.Types.ObjectId;
  tableId: mongoose.Types.ObjectId;
  tableNumber: string;
  zoneId: mongoose.Types.ObjectId;
  items: IOrderItem[];
  status: OrderStatus;
  totalAmount: number;
  customerNote: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    menuItemId: { type: Schema.Types.ObjectId, ref: "MenuItem" },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    note: { type: String, default: "" },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    tableId:      { type: Schema.Types.ObjectId, ref: "Table",      required: true },
    tableNumber:  { type: String, required: true },
    zoneId:       { type: Schema.Types.ObjectId, ref: "Zone",       required: true },
    items:        { type: [orderItemSchema], required: true },
    status:       {
      type: String,
      enum: ["PENDING", "CONFIRMED", "PREPARING", "READY", "SERVED", "BILLED", "CANCELLED"],
      default: "PENDING",
    },
    totalAmount:  { type: Number, required: true },
    customerNote: { type: String, default: "" },
  },
  { timestamps: true },
);

orderSchema.index({ restaurantId: 1, status: 1, createdAt: -1 });

export const Order = models.Order || model<IOrder>("Order", orderSchema);
