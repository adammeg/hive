import { OrderStatus } from "@/lib/admin-roles";
import { Table } from "@/lib/models/Table";

export async function syncTableOnOrderStatus(
  tableId: string,
  orderStatus: OrderStatus,
): Promise<void> {
  const statusMap: Partial<Record<OrderStatus, string>> = {
    PENDING: "ORDERING",
    PREPARING: "WAITING_FOOD",
    READY: "WAITING_FOOD",
    SERVED: "EATING",
    BILLED: "EMPTY",
    CANCELLED: "OCCUPIED",
  };

  const tableStatus = statusMap[orderStatus];
  if (tableStatus) {
    await Table.updateOne({ _id: tableId }, { status: tableStatus });
  }
}
