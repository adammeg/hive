import QRCode from "qrcode";
import { tableCustomerUrl } from "@/lib/restaurant-urls";

export async function generateTableQrDataUrl(
  slug: string,
  qrToken: string,
  primaryColor = "#6366F1",
): Promise<string> {
  const qrUrl = tableCustomerUrl(slug, qrToken);
  return QRCode.toDataURL(qrUrl, {
    errorCorrectionLevel: "H",
    color: { dark: primaryColor, light: "#FFFFFF" },
    width: 300,
    margin: 2,
  });
}
