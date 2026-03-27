import { loadEnv } from "./env";
import { selectHello } from "./provider";

async function main() {
  loadEnv();

  try {
    const result = await selectHello();
    process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.log(message);
    process.exit(1);
  }
}

main();
