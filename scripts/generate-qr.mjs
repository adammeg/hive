import { writeFileSync } from "node:fs";
import QRCode from "qrcode";

const SITE_URL = "https://casino-lagoulette.vercel.app/";

const colors = {
  dark: "#1B3A6B",
  light: "#FFFFFF",
};

const options = {
  errorCorrectionLevel: "H",
  margin: 2,
  color: colors,
};

await QRCode.toFile("public/qr-casino.png", SITE_URL, {
  ...options,
  width: 512,
});

await QRCode.toFile("public/qr-casino-print.png", SITE_URL, {
  ...options,
  margin: 4,
  width: 1200,
});

const svg = await QRCode.toString(SITE_URL, {
  type: "svg",
  ...options,
});

writeFileSync("public/qr-casino.svg", svg);

console.log("QR codes generated:");
console.log("  public/qr-casino.png       (écran / web)");
console.log("  public/qr-casino-print.png (impression tables)");
console.log("  public/qr-casino.svg       (vectoriel)");
console.log(`  → ${SITE_URL}`);
