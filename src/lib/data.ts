import fs from "fs";
import path from "path";

const root = process.cwd();

export const dataDir = path.join(root, "data");
export const usersPath = path.join(dataDir, "users.json");
export const ordersPath = path.join(dataDir, "orders.json");
export const artworkDir = path.join(root, "public", "artwork");

export function ensureDataFiles() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(artworkDir)) fs.mkdirSync(artworkDir, { recursive: true });
  if (!fs.existsSync(usersPath)) fs.writeFileSync(usersPath, "[]", "utf-8");
  if (!fs.existsSync(ordersPath)) fs.writeFileSync(ordersPath, "[]", "utf-8");
}

export function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, "utf-8");
    if (!raw.trim()) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJsonFile<T>(filePath: string, value: T) {
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2), "utf-8");
}
