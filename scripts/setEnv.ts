import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const NODE_ENV: string = process.env.NODE_ENV || "development";

try {
  if (NODE_ENV === "development") {
    const envJsonPath: string = path.resolve(__dirname, "../HOST.env.json");
    const envFilePath: string = path.resolve(__dirname, "../.env");

    if (!fs.existsSync(envJsonPath)) {
      console.error("❗ HOST.env.json not found. Skipping environment load.");
      process.exit(1);
    } else {
      const envConfig: Record<string, string> = JSON.parse(
        fs.readFileSync(envJsonPath, "utf-8")
      );

      const invalidKeys: string[] = Object.keys(envConfig).filter(
        (key: string) => !key.startsWith("NEXT_") && key !== "PORT" && key !== "ENV"
      );

      if (invalidKeys.length > 0) {
        console.error(
          `❗ Validation Error: The following keys do not start with 'NEXT_':`,
          invalidKeys
        );
        process.exit(1);
      }

      const envData: string = Object.entries(envConfig)
        .map(([key, value]) => `${key}=${value}`)
        .join("\n");

      fs.writeFileSync(envFilePath, envData);
      console.log("✅ Loaded environment variables from HOST.env.json");
    }
  }
} catch (error) {
  console.log("❗ Error loading environment variables:", error);
  process.exit(1);
}
