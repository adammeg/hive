/**
 * Create the first platform super-admin.
 * Reads MONGODB_URI, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD from .env
 */
import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, "../.env");

if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

const MONGODB_URI = process.env.MONGODB_URI;
const EMAIL = process.env.SUPER_ADMIN_EMAIL;
const PASSWORD = process.env.SUPER_ADMIN_PASSWORD;
const NAME = process.env.SUPER_ADMIN_NAME ?? "Platform Admin";

if (!MONGODB_URI || !EMAIL || !PASSWORD) {
  console.error("Missing in .env: MONGODB_URI, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD");
  process.exit(1);
}

if (PASSWORD.length < 8) {
  console.error("SUPER_ADMIN_PASSWORD must be at least 8 characters (yours is", PASSWORD.length + ").");
  process.exit(1);
}

const platformAdminSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  passwordHash: String,
  isActive: { type: Boolean, default: true },
  lastLoginAt: Date,
}, { timestamps: true });

const PlatformAdmin = mongoose.models.PlatformAdmin || mongoose.model("PlatformAdmin", platformAdminSchema);

await mongoose.connect(MONGODB_URI);

const existing = await PlatformAdmin.findOne({ email: EMAIL.toLowerCase() });
if (existing) {
  console.log("Super-admin already exists:", EMAIL);
  await mongoose.disconnect();
  process.exit(0);
}

const passwordHash = await bcrypt.hash(PASSWORD, 12);
await PlatformAdmin.create({ name: NAME, email: EMAIL.toLowerCase(), passwordHash });

console.log("✓ Super-admin created:", EMAIL);
console.log("  Login at: /super-admin/login");
await mongoose.disconnect();
