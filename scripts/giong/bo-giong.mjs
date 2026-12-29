// Đường dẫn chung cho các tập lệnh tiếng.
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const KHO = path.join(GOC, ".giong");
export const can = createRequire(path.join(KHO, "package.json"));
