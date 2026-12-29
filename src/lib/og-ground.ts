import { readFile } from "node:fs/promises";
import { join } from "node:path";

let cached: Promise<string> | null = null;

/** Pre-rendered Night ground with a Forest wash bleeding off the right and bottom. */
export function ogGroundDataUrl(): Promise<string> {
  if (!cached) {
    cached = readFile(join(process.cwd(), "src/lib/og-ground.png")).then(
      (png) => `data:image/png;base64,${png.toString("base64")}`,
    );
  }
  return cached;
}
